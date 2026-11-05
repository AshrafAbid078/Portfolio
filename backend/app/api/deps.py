import uuid
from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Cookie, Depends, Header, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import decode_session_jwt
from app.db.session import get_db
from app.models.admin_users import AdminUser

settings = get_settings()


async def get_db_session() -> AsyncIterator[AsyncSession]:
    async for session in get_db():
        yield session


DBSession = Annotated[AsyncSession, Depends(get_db_session)]


async def get_current_admin(
    session_cookie: Annotated[str | None, Cookie(alias="session")] = None,
    db: DBSession = None,  # type: ignore[assignment]
) -> AdminUser:
    if not session_cookie:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )

    payload = decode_session_jwt(session_cookie)
    if not payload or "sub" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session",
        )

    user_id_str = payload["sub"]
    try:
        user_uuid = uuid.UUID(user_id_str)
    except ValueError as err:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user session",
        ) from err

    stmt = select(AdminUser).where(AdminUser.id == user_uuid)
    result = await db.execute(stmt)
    admin = result.scalar_one_or_none()

    if not admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    return admin


CurrentAdmin = Annotated[AdminUser, Depends(get_current_admin)]


async def verify_csrf(
    request: Request,
    x_requested_with: Annotated[str | None, Header(alias="X-Requested-With")] = None,
    origin: Annotated[str | None, Header(alias="Origin")] = None,
) -> None:
    # Safe methods do not require CSRF token
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return

    # Check X-Requested-With header
    if x_requested_with != "portfolio-admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Missing or invalid X-Requested-With header",
        )

    # Check Origin header
    expected_origin = settings.FRONTEND_ORIGIN.rstrip("/")
    request_origin = (origin or "").rstrip("/")

    # If origin is provided, it must match FRONTEND_ORIGIN
    if request_origin and request_origin != expected_origin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Origin check failed",
        )
