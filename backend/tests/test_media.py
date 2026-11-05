import io
from unittest.mock import patch

import httpx
import pytest
from PIL import Image
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_session_jwt
from app.models.admin_users import AdminUser
from app.models.profile import Profile


@pytest.fixture
def auth_client(client: httpx.AsyncClient, test_admin: AdminUser) -> httpx.AsyncClient:
    token = create_session_jwt(str(test_admin.id), test_admin.email)
    client.cookies.set("session", token)
    return client


def create_test_image_bytes(width: int = 200, height: int = 150, fmt: str = "JPEG") -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", (width, height), color="teal")
    img.save(buf, format=fmt)
    return buf.getvalue()


@pytest.mark.asyncio
async def test_upload_image_success(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    img_bytes = create_test_image_bytes(300, 200, "PNG")

    with patch("app.services.media.cloudinary.uploader.upload") as mock_upload:
        mock_upload.return_value = {
            "public_id": "portfolio/images/test123",
            "secure_url": "https://res.cloudinary.com/demo/image/upload/portfolio/images/test123.png",
        }
        with patch("app.services.media._configure_cloudinary", return_value=True):
            resp = await auth_client.post(
                "/api/v1/admin/media/image",
                headers=csrf_headers,
                files={"file": ("photo.png", img_bytes, "image/png")},
                data={"alt": "Project thumbnail"},
            )
            assert resp.status_code == 201
            data = resp.json()
            assert data["kind"] == "image"
            assert data["mime"] == "image/png"
            assert data["width"] == 300
            assert data["height"] == 200
            assert data["alt"] == "Project thumbnail"
            assert "portfolio/images/test123" in data["public_id"]


@pytest.mark.asyncio
async def test_upload_image_rejects_wrong_mime(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    fake_img = b"Definitely not a real image file content"
    resp = await auth_client.post(
        "/api/v1/admin/media/image",
        headers=csrf_headers,
        files={"file": ("fake.jpg", fake_img, "image/jpeg")},
    )
    assert resp.status_code == 415


@pytest.mark.asyncio
async def test_upload_image_dimension_cap(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    # 6001px exceeds 6000px dimension limit
    large_img = create_test_image_bytes(6001, 100, "JPEG")
    resp = await auth_client.post(
        "/api/v1/admin/media/image",
        headers=csrf_headers,
        files={"file": ("too_wide.jpg", large_img, "image/jpeg")},
    )
    assert resp.status_code == 400
    assert "exceed maximum allowed dimension" in resp.json()["error"]["message"]


@pytest.mark.asyncio
async def test_upload_image_oversize(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    # 5MB + 1 byte
    oversized = b"X" * (5 * 1024 * 1024 + 10)
    resp = await auth_client.post(
        "/api/v1/admin/media/image",
        headers=csrf_headers,
        files={"file": ("big.jpg", oversized, "image/jpeg")},
    )
    assert resp.status_code == 413


@pytest.mark.asyncio
async def test_upload_resume_success_and_replaces_old(
    auth_client: httpx.AsyncClient,
    csrf_headers: dict[str, str],
    db_session: AsyncSession,
) -> None:
    pdf_bytes = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"

    with (
        patch("app.services.media.cloudinary.uploader.upload") as mock_upload,
        patch("app.services.media.cloudinary.uploader.destroy") as mock_destroy,
        patch("app.services.media._configure_cloudinary", return_value=True),
        patch("app.services.media.revalidate") as mock_reval,
    ):
        mock_upload.return_value = {
            "public_id": "portfolio/resume/resume_v1",
            "secure_url": "https://res.cloudinary.com/demo/raw/upload/portfolio/resume/resume_v1.pdf",
        }
        resp = await auth_client.post(
            "/api/v1/admin/media/resume",
            headers=csrf_headers,
            files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["kind"] == "resume"
        assert data["mime"] == "application/pdf"
        mock_reval.assert_called_once()

        # Check profile updated
        profile = await db_session.get(Profile, 1)
        assert profile is not None
        assert profile.resume_url == data["url"]
        assert profile.resume_public_id == "portfolio/resume/resume_v1"

        # Second upload should delete old Cloudinary asset
        mock_upload.return_value = {
            "public_id": "portfolio/resume/resume_v2",
            "secure_url": "https://res.cloudinary.com/demo/raw/upload/portfolio/resume/resume_v2.pdf",
        }
        resp2 = await auth_client.post(
            "/api/v1/admin/media/resume",
            headers=csrf_headers,
            files={"file": ("resume_v2.pdf", pdf_bytes, "application/pdf")},
        )
        assert resp2.status_code == 201
        mock_destroy.assert_called_with("portfolio/resume/resume_v1", resource_type="raw")


@pytest.mark.asyncio
async def test_upload_resume_rejects_non_pdf(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    fake_pdf = b"NOT A PDF CONTENT"
    resp = await auth_client.post(
        "/api/v1/admin/media/resume",
        headers=csrf_headers,
        files={"file": ("resume.pdf", fake_pdf, "application/pdf")},
    )
    assert resp.status_code == 415


@pytest.mark.asyncio
async def test_media_list_and_delete(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    img_bytes = create_test_image_bytes(100, 100, "PNG")

    upload_resp = await auth_client.post(
        "/api/v1/admin/media/image",
        headers=csrf_headers,
        files={"file": ("item.png", img_bytes, "image/png")},
    )
    asset_id = upload_resp.json()["id"]

    # List
    list_resp = await auth_client.get("/api/v1/admin/media?kind=image")
    assert list_resp.status_code == 200
    items = list_resp.json()
    assert any(i["id"] == asset_id for i in items)

    # Delete
    del_resp = await auth_client.delete(f"/api/v1/admin/media/{asset_id}", headers=csrf_headers)
    assert del_resp.status_code == 204

    # Verify gone
    list_resp2 = await auth_client.get("/api/v1/admin/media")
    assert not any(i["id"] == asset_id for i in list_resp2.json())

