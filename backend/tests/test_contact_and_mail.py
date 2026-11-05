from unittest.mock import AsyncMock, patch

import httpx
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_session_jwt
from app.models.admin_users import AdminUser
from app.models.contact_messages import ContactMessage


@pytest.fixture
def auth_client(client: httpx.AsyncClient, test_admin: AdminUser) -> httpx.AsyncClient:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)
    return client


@pytest.mark.asyncio
async def test_contact_submission_success(
    client: httpx.AsyncClient, db_session: AsyncSession
) -> None:
    with patch(
        "app.services.messages_service.send_contact_notification", new_callable=AsyncMock
    ) as mock_send:
        mock_send.return_value = True

        resp = await client.post(
            "/api/v1/public/contact",
            json={
                "name": "Jane Recruiter",
                "email": "jane@techcorp.com",
                "subject": "Staff Engineer Role",
                "message": "We loved your portfolio and would like to chat.",
                "turnstile_token": "XXXX.DUMMY.TOKEN.XXXX",
            },
        )
        assert resp.status_code == 201
        assert resp.json()["message"] == "Message sent successfully"

        # Check DB
        stmt = select(ContactMessage).where(ContactMessage.email == "jane@techcorp.com")
        res = await db_session.execute(stmt)
        msg = res.scalar_one_or_none()
        assert msg is not None
        assert msg.name == "Jane Recruiter"
        assert msg.status == "new"
        assert msg.ip_hash is not None  # IP hashed with daily salt


@pytest.mark.asyncio
async def test_contact_honeypot_stealth_drop(
    client: httpx.AsyncClient, db_session: AsyncSession
) -> None:
    with patch(
        "app.services.messages_service.send_contact_notification", new_callable=AsyncMock
    ) as mock_send:
        resp = await client.post(
            "/api/v1/public/contact",
            json={
                "name": "Spam Bot",
                "email": "spambot@spammer.com",
                "message": "Buy cheap SEO ranking now!",
                "turnstile_token": "XXXX.DUMMY.TOKEN.XXXX",
                "honeypot": "I am a bot filling hidden field",
            },
        )
        assert resp.status_code == 201  # stealth success
        mock_send.assert_not_called()

        # Ensure not saved in database
        stmt = select(ContactMessage).where(ContactMessage.email == "spambot@spammer.com")
        res = await db_session.execute(stmt)
        assert res.scalar_one_or_none() is None


@pytest.mark.asyncio
async def test_contact_turnstile_failure(client: httpx.AsyncClient) -> None:
    with patch(
        "app.services.messages_service.verify_turnstile_token", new_callable=AsyncMock
    ) as mock_verify:
        mock_verify.return_value = False

        resp = await client.post(
            "/api/v1/public/contact",
            json={
                "name": "Invalid User",
                "email": "invalid@example.com",
                "message": "Hello world.",
                "turnstile_token": "bad-token",
            },
        )
        assert resp.status_code == 400
        assert "Captcha verification failed" in resp.json()["error"]["message"]


@pytest.mark.asyncio
async def test_contact_email_failure_does_not_abort_message_save(
    client: httpx.AsyncClient, db_session: AsyncSession
) -> None:
    with patch(
        "app.services.messages_service.send_contact_notification", new_callable=AsyncMock
    ) as mock_send:
        mock_send.return_value = False  # simulated email failure

        resp = await client.post(
            "/api/v1/public/contact",
            json={
                "name": "Important Lead",
                "email": "lead@client.com",
                "message": "Need urgent consulting.",
                "turnstile_token": "XXXX.DUMMY.TOKEN.XXXX",
            },
        )
        assert resp.status_code == 201

        # Message is safely preserved in DB
        stmt = select(ContactMessage).where(ContactMessage.email == "lead@client.com")
        res = await db_session.execute(stmt)
        msg = res.scalar_one_or_none()
        assert msg is not None
        assert msg.status == "new"


@pytest.mark.asyncio
async def test_admin_messages_lifecycle_and_bulk(
    client: httpx.AsyncClient,
    auth_client: httpx.AsyncClient,
    csrf_headers: dict[str, str],
) -> None:
    # 1. Create two contact messages
    await client.post(
        "/api/v1/public/contact",
        json={
            "name": "User 1",
            "email": "user1@example.com",
            "message": "Message 1",
            "turnstile_token": "XXXX.DUMMY.TOKEN.XXXX",
        },
    )
    await client.post(
        "/api/v1/public/contact",
        json={
            "name": "User 2",
            "email": "user2@example.com",
            "message": "Message 2",
            "turnstile_token": "XXXX.DUMMY.TOKEN.XXXX",
        },
    )

    # 2. List admin messages
    list_resp = await auth_client.get("/api/v1/admin/messages?status=new")
    assert list_resp.status_code == 200
    data = list_resp.json()
    assert data["total"] >= 2
    msg1_id = data["items"][0]["id"]
    msg2_id = data["items"][1]["id"]

    # 3. Read single message -> status transitions from 'new' to 'read'
    get_resp = await auth_client.get(f"/api/v1/admin/messages/{msg1_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["status"] == "read"

    # 4. Patch status
    patch_resp = await auth_client.patch(
        f"/api/v1/admin/messages/{msg1_id}",
        headers=csrf_headers,
        json={"status": "archived"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["status"] == "archived"

    # 5. Bulk action: spam
    bulk_resp = await auth_client.post(
        "/api/v1/admin/messages/bulk",
        headers=csrf_headers,
        json={"ids": [msg2_id], "action": "spam"},
    )
    assert bulk_resp.status_code == 200
    assert bulk_resp.json()["count"] == 1

    # Verify msg2 is spam
    get_msg2 = await auth_client.get(f"/api/v1/admin/messages/{msg2_id}")
    assert get_msg2.json()["status"] == "spam"

    # 6. Delete
    del_resp = await auth_client.delete(f"/api/v1/admin/messages/{msg1_id}", headers=csrf_headers)
    assert del_resp.status_code == 204

