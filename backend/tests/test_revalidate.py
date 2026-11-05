from unittest.mock import AsyncMock, patch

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
async def test_revalidate_called_on_project_create(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    with patch("app.services.projects_service.revalidate", new_callable=AsyncMock) as mock_reval:
        resp = await auth_client.post(
            "/api/v1/admin/projects",
            headers=csrf_headers,
            json={
                "title": "Quantum ML Optimizer",
                "summary": "Quantum circuit optimization.",
                "category": "ml",
            },
        )
        assert resp.status_code == 201
        slug = resp.json()["slug"]

        mock_reval.assert_called_once()
        call_kwargs = mock_reval.call_args.kwargs
        tags = (
            call_kwargs.get("tags")
            or mock_reval.call_args[1].get("tags")
            or mock_reval.call_args[0][0]
        )
        assert "projects" in tags
        assert f"project:{slug}" in tags
        assert "home" in tags


@pytest.mark.asyncio
async def test_revalidate_called_on_profile_update(
    auth_client: httpx.AsyncClient, csrf_headers: dict[str, str]
) -> None:
    with patch("app.services.profile_service.revalidate", new_callable=AsyncMock) as mock_reval:
        resp = await auth_client.put(
            "/api/v1/admin/profile",
            headers=csrf_headers,
            json={
                "full_name": "New Name",
                "headline": "New Headline",
            },
        )
        assert resp.status_code == 200
        mock_reval.assert_called_once()
        tags = mock_reval.call_args.kwargs.get("tags") or mock_reval.call_args[0][0]
        assert "site" in tags
        assert "home" in tags
