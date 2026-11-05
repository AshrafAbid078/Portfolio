import httpx
import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_session_jwt
from app.models.admin_users import AdminUser


@pytest.fixture
def auth_client(client: httpx.AsyncClient, test_admin: AdminUser) -> httpx.AsyncClient:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)
    return client


@pytest.mark.asyncio
async def test_public_site_and_cache_headers(client: httpx.AsyncClient) -> None:
    res = await client.get("/api/v1/public/site")
    assert res.status_code == 200
    assert "public, max-age=" in res.headers.get("Cache-Control", "")
    data = res.json()
    assert "settings" in data
    assert "profile" in data
    assert "sections" in data


@pytest.mark.asyncio
async def test_public_home_aggregates_and_hides_empty_sections(
    client: httpx.AsyncClient,
) -> None:
    res = await client.get("/api/v1/public/home")
    assert res.status_code == 200
    data = res.json()
    # Initially there are 0 published projects or blog posts, so they should be null
    assert data["featured_projects"] is None
    assert data["latest_posts"] is None


@pytest.mark.asyncio
async def test_public_projects_flow(
    client: httpx.AsyncClient,
    auth_client: httpx.AsyncClient,
    csrf_headers: dict[str, str],
) -> None:
    # 1. Initially 0 published projects -> section is hidden -> 404
    init_res = await client.get("/api/v1/public/projects")
    assert init_res.status_code == 404

    # 2. Admin creates an unpublished project
    p_draft = await auth_client.post(
        "/api/v1/admin/projects",
        headers=csrf_headers,
        json={
            "title": "Secret Internal Project",
            "summary": "Internal only.",
            "category": "fullstack",
            "is_published": False,
        },
    )
    assert p_draft.status_code == 201
    draft_slug = p_draft.json()["slug"]

    # Direct access to unpublished slug must 404
    draft_get = await client.get(f"/api/v1/public/projects/{draft_slug}")
    assert draft_get.status_code == 404

    # 3. Admin creates a published project
    p_pub = await auth_client.post(
        "/api/v1/admin/projects",
        headers=csrf_headers,
        json={
            "title": "Public Showcase Project",
            "summary": "Visible to everyone.",
            "category": "web",
            "featured": True,
            "is_published": True,
        },
    )
    assert p_pub.status_code == 201
    pub_slug = p_pub.json()["slug"]

    # Public list should now be 200
    pub_list = await client.get("/api/v1/public/projects")
    assert pub_list.status_code == 200
    items = pub_list.json()["items"]
    assert len(items) == 1
    assert items[0]["slug"] == pub_slug

    # Public detail should now be 200
    detail_res = await client.get(f"/api/v1/public/projects/{pub_slug}")
    assert detail_res.status_code == 200
    assert detail_res.json()["title"] == "Public Showcase Project"


@pytest.mark.asyncio
async def test_public_resume_redirect(
    client: httpx.AsyncClient,
    db_session: AsyncSession,
) -> None:
    # 1. No resume initially -> 404
    res_none = await client.get("/api/v1/public/resume", follow_redirects=False)
    assert res_none.status_code == 404

    # 2. Set resume URL in profile
    from app.services.profile_service import get_or_create_profile

    profile = await get_or_create_profile(db_session)
    profile.resume_url = "https://example.com/resume.pdf"
    await db_session.commit()

    # 3. Test redirect when resume_url is set
    res = await client.get("/api/v1/public/resume", follow_redirects=False)
    assert res.status_code == 302
    assert res.headers["location"] == "https://example.com/resume.pdf"


@pytest.mark.asyncio
async def test_public_sitemap_data(client: httpx.AsyncClient) -> None:
    res = await client.get("/api/v1/public/sitemap-data")
    assert res.status_code == 200
    data = res.json()
    assert "projects" in data
    assert "posts" in data
    assert "demos" in data
    assert "sections" in data
