import httpx
import pytest

from app.core.security import create_session_jwt
from app.models.admin_users import AdminUser


@pytest.fixture
def auth_client(client: httpx.AsyncClient, test_admin: AdminUser) -> httpx.AsyncClient:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)
    return client


@pytest.mark.asyncio
async def test_admin_profile_crud(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    # 1. Read profile
    get_res = await auth_client.get("/api/v1/admin/profile")
    assert get_res.status_code == 200

    # 2. Update profile
    update_res = await auth_client.put(
        "/api/v1/admin/profile",
        headers=csrf_headers,
        json={
            "full_name": "Alice Engineer",
            "headline": "Lead AI Architect",
            "tagline": "Crafting scalable models and apps",
            "about_title": "Engineering approach",
            "about_intro": "A short introduction",
            "about_md": "## Sample background\n\nExample profile text.",
            "started_career_on": "2020-06-15",
            "availability": "open_to_work",
            "quick_facts": [{"label": "Experience", "value": "7+ Years"}],
        },
    )
    assert update_res.status_code == 200
    data = update_res.json()
    assert data["full_name"] == "Alice Engineer"
    assert data["headline"] == "Lead AI Architect"
    assert len(data["quick_facts"]) == 1

    public_home = await auth_client.get("/api/v1/public/home")
    assert public_home.status_code == 200
    public_profile = public_home.json()["profile"]
    for key in ("about_title", "about_intro", "about_md", "started_career_on", "quick_facts"):
        assert public_profile[key] == data[key]
    assert public_profile["about_title"] == "Engineering approach"
    assert public_profile["about_intro"] == "A short introduction"


@pytest.mark.asyncio
async def test_admin_settings_crud(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    get_res = await auth_client.get("/api/v1/admin/settings")
    assert get_res.status_code == 200

    update_res = await auth_client.put(
        "/api/v1/admin/settings",
        headers=csrf_headers,
        json={
            "site_title": "Alice Portfolio",
            "site_description": "Full-stack & AI engineering portfolio",
            "default_theme": "dark",
            "section_flags": {
                "projects": True,
                "skills": True,
                "experience": True,
                "demos": True,
                "testimonials": True,
                "blog": False,
                "contact": True,
            },
            "contact_enabled": True,
            "allowed_embed_hosts": ["custom-embed.com"],
        },
    )
    assert update_res.status_code == 200
    data = update_res.json()
    assert data["default_theme"] == "dark"
    assert data["section_flags"]["blog"] is False


@pytest.mark.asyncio
async def test_admin_social_links_crud_and_reorder(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    # 1. Create two links
    r1 = await auth_client.post(
        "/api/v1/admin/social-links",
        headers=csrf_headers,
        json={
            "platform": "github",
            "label": "GitHub",
            "url": "https://github.com/test",
        },
    )
    assert r1.status_code == 201
    id1 = r1.json()["id"]

    r2 = await auth_client.post(
        "/api/v1/admin/social-links",
        headers=csrf_headers,
        json={
            "platform": "linkedin",
            "label": "LinkedIn",
            "url": "https://linkedin.com/in/test",
        },
    )
    assert r2.status_code == 201
    id2 = r2.json()["id"]

    # 2. Reorder
    reorder_res = await auth_client.put(
        "/api/v1/admin/social-links/reorder",
        headers=csrf_headers,
        json={"ids": [id2, id1]},
    )
    assert reorder_res.status_code == 204

    # 3. List
    list_res = await auth_client.get("/api/v1/admin/social-links")
    assert list_res.status_code == 200
    items = list_res.json()
    assert items[0]["id"] == id2
    assert items[1]["id"] == id1

    # 4. Delete
    del_res = await auth_client.delete(f"/api/v1/admin/social-links/{id1}", headers=csrf_headers)
    assert del_res.status_code == 204


@pytest.mark.asyncio
async def test_admin_projects_crud_and_slug_collision(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    # 1. Create project 1
    p1 = await auth_client.post(
        "/api/v1/admin/projects",
        headers=csrf_headers,
        json={
            "title": "Machine Learning Platform",
            "summary": "Distributed ML training platform.",
            "category": "ml",
            "status": "live",
            "tech_stack": ["Python", "PyTorch"],
            "highlights": ["Zero-downtime"],
            "is_published": True,
        },
    )
    assert p1.status_code == 201
    assert p1.json()["slug"] == "machine-learning-platform"

    # 2. Create project 2 with same title -> should auto-generate unique slug
    p2 = await auth_client.post(
        "/api/v1/admin/projects",
        headers=csrf_headers,
        json={
            "title": "Machine Learning Platform",
            "summary": "Second ML project.",
            "category": "ml",
            "status": "live",
            "tech_stack": ["Python"],
        },
    )
    assert p2.status_code == 201
    assert p2.json()["slug"] == "machine-learning-platform-2"

    # 3. Publish toggle
    toggle_res = await auth_client.patch(
        f"/api/v1/admin/projects/{p2.json()['id']}/publish",
        headers=csrf_headers,
        json={"is_published": True},
    )
    assert toggle_res.status_code == 200
    assert toggle_res.json()["is_published"] is True


@pytest.mark.asyncio
async def test_admin_blog_posts_reading_time_and_publish(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    # Content with ~400 words
    content = "word " * 400
    b_res = await auth_client.post(
        "/api/v1/admin/blog-posts",
        headers=csrf_headers,
        json={
            "title": "Understanding Transformers Deeply",
            "content_md": content,
            "status": "draft",
            "tags": ["ml", "nlp"],
        },
    )
    assert b_res.status_code == 201
    data = b_res.json()
    assert data["slug"] == "understanding-transformers-deeply"
    assert data["reading_minutes"] == 2
    assert data["published_at"] is None

    # Publish post
    pub_res = await auth_client.patch(
        f"/api/v1/admin/blog-posts/{data['id']}/publish",
        headers=csrf_headers,
        json={"is_published": True},
    )
    assert pub_res.status_code == 200
    assert pub_res.json()["status"] == "published"
    assert pub_res.json()["published_at"] is not None


@pytest.mark.asyncio
async def test_admin_demos_embed_url_allowlist_validation(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    # Valid embed host (huggingface.co)
    valid_res = await auth_client.post(
        "/api/v1/admin/demos",
        headers=csrf_headers,
        json={
            "title": "Object Detection Space",
            "provider": "huggingface_space",
            "embed_url": "https://huggingface.co/spaces/test/demo",
            "is_published": True,
        },
    )
    assert valid_res.status_code == 201

    # Disallowed embed host
    bad_res = await auth_client.post(
        "/api/v1/admin/demos",
        headers=csrf_headers,
        json={
            "title": "Malicious Iframe",
            "provider": "iframe",
            "embed_url": "https://unauthorized-domain.com/embed",
            "is_published": True,
        },
    )
    assert bad_res.status_code == 422
    assert "not in the allowed hosts" in bad_res.json()["error"]["message"]
