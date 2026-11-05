from datetime import UTC, datetime, timedelta

import httpx
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_session_jwt, hash_token
from app.models.admin_users import AdminUser
from app.models.password_reset_tokens import PasswordResetToken


@pytest.mark.asyncio
async def test_login_success(client: httpx.AsyncClient, test_admin: AdminUser) -> None:
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "SuperSecretPassword123!"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["email"] == test_admin.email
    assert data["user"]["id"] == str(test_admin.id)

    # Check cookies
    assert "session" in response.cookies
    session_cookie = response.cookies["session"]
    assert len(session_cookie) > 20


@pytest.mark.asyncio
async def test_login_failure(client: httpx.AsyncClient, test_admin: AdminUser) -> None:
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "WrongPassword!"},
    )
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "unauthorized"


@pytest.mark.asyncio
async def test_login_nonexistent_email(client: httpx.AsyncClient) -> None:
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "nonexistent@example.com", "password": "WrongPassword!"},
    )
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "unauthorized"


@pytest.mark.asyncio
async def test_account_lockout_after_five_failed_attempts(
    client: httpx.AsyncClient, test_admin: AdminUser
) -> None:
    # Attempt 5 consecutive failed logins
    for i in range(5):
        resp = await client.post(
            "/api/v1/auth/login",
            json={"email": test_admin.email, "password": f"BadPassword{i}"},
        )
        assert resp.status_code == 401

    # 6th attempt should return 429
    locked_resp = await client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "SuperSecretPassword123!"},
    )
    assert locked_resp.status_code == 429
    assert "locked" in locked_resp.json()["error"]["message"].lower()


@pytest.mark.asyncio
async def test_get_me_unauthorized(client: httpx.AsyncClient) -> None:
    response = await client.get("/api/v1/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_me_authorized(client: httpx.AsyncClient, test_admin: AdminUser) -> None:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)

    response = await client.get("/api/v1/auth/me")
    assert response.status_code == 200
    assert response.json()["email"] == test_admin.email
    assert response.json()["id"] == str(test_admin.id)


@pytest.mark.asyncio
async def test_logout(client: httpx.AsyncClient, test_admin: AdminUser) -> None:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)

    response = await client.post("/api/v1/auth/logout")
    assert response.status_code == 204


@pytest.mark.asyncio
async def test_change_password_requires_csrf(
    client: httpx.AsyncClient, test_admin: AdminUser
) -> None:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)

    # Missing X-Requested-With header
    response = await client.post(
        "/api/v1/auth/change-password",
        json={
            "current_password": "SuperSecretPassword123!",
            "new_password": "BrandNewSecurePassword2026!",
        },
    )
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "forbidden"


@pytest.mark.asyncio
async def test_change_password_success(
    client: httpx.AsyncClient,
    test_admin: AdminUser,
    csrf_headers: dict[str, str],
) -> None:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)

    response = await client.post(
        "/api/v1/auth/change-password",
        headers=csrf_headers,
        json={
            "current_password": "SuperSecretPassword123!",
            "new_password": "BrandNewSecurePassword2026!",
        },
    )
    assert response.status_code == 204

    # Verify old password no longer works, new password works
    client.cookies.clear()
    login_old = await client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "SuperSecretPassword123!"},
    )
    assert login_old.status_code == 401

    login_new = await client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "BrandNewSecurePassword2026!"},
    )
    assert login_new.status_code == 200


@pytest.mark.asyncio
async def test_forgot_and_reset_password_flow(
    client: httpx.AsyncClient,
    test_admin: AdminUser,
    db_session: AsyncSession,
    csrf_headers: dict[str, str],
) -> None:
    # 1. Forgot password request (always 202)
    forgot_resp = await client.post(
        "/api/v1/auth/forgot-password",
        json={"email": test_admin.email},
    )
    assert forgot_resp.status_code == 202

    # Query created token from DB
    stmt = (
        select(PasswordResetToken)
        .where(PasswordResetToken.user_id == test_admin.id)
        .order_by(PasswordResetToken.created_at.desc())
    )
    res = await db_session.execute(stmt)
    token_record = res.scalars().first()
    assert token_record is not None
    assert token_record.used_at is None

    # Try invalid reset token
    bad_reset = await client.post(
        "/api/v1/auth/reset-password",
        headers=csrf_headers,
        json={"token": "invalid-token", "new_password": "ResetPassword123456!"},
    )
    assert bad_reset.status_code == 400

    # Test token with direct hash simulation
    raw_token = "valid-test-reset-token-sample-value"
    token_record.token_hash = hash_token(raw_token)
    token_record.expires_at = datetime.now(UTC) + timedelta(minutes=15)
    await db_session.commit()

    # Valid reset request
    good_reset = await client.post(
        "/api/v1/auth/reset-password",
        headers=csrf_headers,
        json={"token": raw_token, "new_password": "ResetPassword123456!"},
    )
    assert good_reset.status_code == 204

    # Verify token is now marked used
    await db_session.refresh(token_record)
    assert token_record.used_at is not None

    # Verify login with new password
    login_reset = await client.post(
        "/api/v1/auth/login",
        json={"email": test_admin.email, "password": "ResetPassword123456!"},
    )
    assert login_reset.status_code == 200
