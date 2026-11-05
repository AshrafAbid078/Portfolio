import secrets
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response, status
from sqlalchemy import select

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.core.config import get_settings
from app.core.rate_limit import limiter
from app.core.security import (
    create_session_jwt,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.admin_users import AdminUser
from app.models.password_reset_tokens import PasswordResetToken
from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    LoginResponse,
    ResetPasswordRequest,
    UserInfo,
)
from app.services.mail import send_password_reset_email

router = APIRouter(prefix="/auth", tags=["Auth"])
settings = get_settings()


@router.post("/login", response_model=LoginResponse)
@limiter.limit("10/minute")
async def login(
    request: Request,  # noqa: ARG001
    response: Response,
    payload: LoginRequest,
    db: DBSession,
) -> LoginResponse:
    email_clean = payload.email.lower().strip()
    now = datetime.now(UTC)

    stmt = select(AdminUser).where(AdminUser.email == email_clean)
    result = await db.execute(stmt)
    admin = result.scalar_one_or_none()

    if admin and admin.locked_until and admin.locked_until > now:
        remaining_seconds = int((admin.locked_until - now).total_seconds())
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Account is locked due to too many failed attempts. Try again later.",
            headers={"Retry-After": str(max(1, remaining_seconds))},
        )

    if not admin or not verify_password(payload.password, admin.password_hash):
        if admin:
            admin.failed_attempts += 1
            if admin.failed_attempts >= 5:
                admin.locked_until = now + timedelta(minutes=15)
            await db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # Login success: reset failed attempts
    admin.failed_attempts = 0
    admin.locked_until = None
    admin.last_login_at = now
    await db.commit()

    token = create_session_jwt(str(admin.id), admin.email)

    response.set_cookie(
        key="session",
        value=token,
        max_age=settings.SESSION_DAYS * 86400,
        httponly=True,
        secure=settings.is_production,
        samesite="lax",
        path="/",
    )

    return LoginResponse(
        user=UserInfo(
            id=str(admin.id),
            email=admin.email,
        )
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response) -> Response:
    response.delete_cookie(
        key="session",
        path="/",
        httponly=True,
        secure=settings.is_production,
        samesite="lax",
    )
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.get("/me", response_model=UserInfo)
async def get_me(current_admin: CurrentAdmin) -> UserInfo:
    return UserInfo(
        id=str(current_admin.id),
        email=current_admin.email,
    )


@router.post(
    "/change-password",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def change_password(
    payload: ChangePasswordRequest,
    current_admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    if not verify_password(payload.current_password, current_admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    current_admin.password_hash = hash_password(payload.new_password)
    await db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/forgot-password", status_code=status.HTTP_202_ACCEPTED)
@limiter.limit("5/hour")
async def forgot_password(
    request: Request,  # noqa: ARG001
    response: Response,  # noqa: ARG001
    payload: ForgotPasswordRequest,
    db: DBSession,
    background_tasks: BackgroundTasks,
) -> dict[str, str]:
    email_clean = payload.email.lower().strip()
    now = datetime.now(UTC)

    stmt = select(AdminUser).where(AdminUser.email == email_clean)
    result = await db.execute(stmt)
    admin = result.scalar_one_or_none()

    if admin:
        raw_token = secrets.token_hex(32)
        token_hashed = hash_token(raw_token)
        reset_entry = PasswordResetToken(
            user_id=admin.id,
            token_hash=token_hashed,
            expires_at=now + timedelta(minutes=30),
        )
        db.add(reset_entry)
        await db.commit()
        background_tasks.add_task(
            send_password_reset_email,
            to_email=admin.email,
            reset_token=raw_token,
        )

    # Always return 202 to prevent user enumeration
    return {"message": "If that email is registered, password reset instructions have been sent."}


@router.post(
    "/reset-password",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reset_password(
    payload: ResetPasswordRequest,
    db: DBSession,
) -> Response:
    now = datetime.now(UTC)
    token_hashed = hash_token(payload.token)

    stmt = select(PasswordResetToken).where(
        PasswordResetToken.token_hash == token_hashed,
        PasswordResetToken.used_at.is_(None),
        PasswordResetToken.expires_at > now,
    )
    result = await db.execute(stmt)
    token_record = result.scalar_one_or_none()

    if not token_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired password reset token",
        )

    admin_stmt = select(AdminUser).where(AdminUser.id == token_record.user_id)
    admin_result = await db.execute(admin_stmt)
    admin = admin_result.scalar_one_or_none()

    if not admin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Associated admin user no longer exists",
        )

    admin.password_hash = hash_password(payload.new_password)
    admin.failed_attempts = 0
    admin.locked_until = None
    token_record.used_at = now

    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
