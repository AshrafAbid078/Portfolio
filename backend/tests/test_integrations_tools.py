import httpx
import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_session_jwt
from app.models.admin_users import AdminUser
from app.models.projects import Project
from app.services.linkcheck import is_ssrf_safe_url


@pytest.fixture
def auth_client(client: httpx.AsyncClient, test_admin: AdminUser) -> httpx.AsyncClient:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)
    return client


def test_ssrf_protection_rules() -> None:
    # Localhost & Loopback addresses
    safe, _ = is_ssrf_safe_url("http://localhost:8000")
    assert not safe
    safe, _ = is_ssrf_safe_url("http://127.0.0.1:8000")
    assert not safe
    safe, _ = is_ssrf_safe_url("http://[::1]:8000")
    assert not safe

    # Private IP ranges
    safe, _ = is_ssrf_safe_url("http://192.168.1.1/admin")
    assert not safe
    safe, _ = is_ssrf_safe_url("http://10.0.0.1/sensitive")
    assert not safe
    safe, _ = is_ssrf_safe_url("http://172.16.0.1/internal")
    assert not safe

    # Cloud metadata endpoint
    safe, _ = is_ssrf_safe_url("http://169.254.169.254/latest/meta-data/")
    assert not safe

    # Invalid schemes
    safe, _ = is_ssrf_safe_url("ftp://example.com/file")
    assert not safe
    safe, _ = is_ssrf_safe_url("file:///etc/passwd")
    assert not safe

    # Public valid URLs
    safe, _ = is_ssrf_safe_url("https://example.com")
    assert safe


@pytest.mark.asyncio
async def test_tools_check_links_flow(
    auth_client: httpx.AsyncClient,
    csrf_headers: dict[str, str],
    db_session: AsyncSession,
) -> None:
    # Create project with blocked local URL
    proj = Project(
        title="Project with internal link",
        slug="proj-internal",
        summary="A test project.",
        category="web",
        live_url="http://127.0.0.1:8000",
        repo_url="https://example.com/repo",
    )
    db_session.add(proj)
    await db_session.commit()

    # Trigger link check
    resp = await auth_client.post("/api/v1/admin/tools/check-links", headers=csrf_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_checked"] >= 2
    assert data["broken_count"] >= 1  # 127.0.0.1 was blocked by SSRF

    # Verify link_status was stored on the project
    await db_session.refresh(proj)
    assert proj.link_status is not None
    assert "live" in proj.link_status
    assert proj.link_status["live"]["ok"] is False
    assert "SSRF blocked" in proj.link_status["live"]["error"]


@pytest.mark.asyncio
async def test_tools_export_data_no_secrets_leaked(
    auth_client: httpx.AsyncClient,
) -> None:
    resp = await auth_client.get("/api/v1/admin/tools/export")
    assert resp.status_code == 200
    assert "attachment; filename=" in resp.headers.get("content-disposition", "")

    data = resp.json()
    assert "profile" in data
    assert "projects" in data
    assert "site_settings" in data
    assert "contact_messages" in data

    raw_text = resp.text
    # Security rule: absolutely no password hashes or reset tokens in export
    assert "password_hash" not in raw_text
    assert "token_hash" not in raw_text
    assert "SECRET_KEY" not in raw_text


@pytest.mark.asyncio
async def test_tools_revalidate_all(
    auth_client: httpx.AsyncClient,
    csrf_headers: dict[str, str],
) -> None:
    resp = await auth_client.post("/api/v1/admin/tools/revalidate-all", headers=csrf_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "tags" in data
    assert "paths" in data
    assert "site" in data["tags"]
    assert "home" in data["tags"]


@pytest.mark.asyncio
async def test_admin_dashboard_endpoint(
    auth_client: httpx.AsyncClient,
) -> None:
    resp = await auth_client.get("/api/v1/admin/dashboard")
    assert resp.status_code == 200
    data = resp.json()
    assert "counts" in data
    assert "projects" in data["counts"]
    assert "unread_messages" in data
    assert "broken_links" in data

