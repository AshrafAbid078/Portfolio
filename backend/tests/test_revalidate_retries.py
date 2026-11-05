from unittest.mock import AsyncMock, patch

import httpx
import pytest

from app.core.config import get_settings
from app.services.revalidate import revalidate


@pytest.mark.asyncio
async def test_revalidate_retries_and_succeeds_on_second_attempt() -> None:
    settings = get_settings()

    mock_resp_fail = httpx.Response(500, request=httpx.Request("POST", "http://test"))
    mock_resp_ok = httpx.Response(200, text="OK", request=httpx.Request("POST", "http://test"))

    with (
        patch.object(settings, "FRONTEND_REVALIDATE_URL", "http://frontend:3000/api/revalidate"),
        patch.object(settings, "REVALIDATE_SECRET", "super-secret"),
        patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post,
        patch("asyncio.sleep", new_callable=AsyncMock) as mock_sleep,
    ):
        mock_post.side_effect = [mock_resp_fail, mock_resp_ok]

        result = await revalidate(tags=["site"], paths=["/"])
        assert result is True
        assert mock_post.call_count == 2
        mock_sleep.assert_called_once_with(0.5)


@pytest.mark.asyncio
async def test_revalidate_all_retries_fail_returns_false() -> None:
    settings = get_settings()

    with (
        patch.object(settings, "FRONTEND_REVALIDATE_URL", "http://frontend:3000/api/revalidate"),
        patch.object(settings, "REVALIDATE_SECRET", "super-secret"),
        patch("httpx.AsyncClient.post", side_effect=httpx.ConnectError("Connection refused")),
        patch("asyncio.sleep", new_callable=AsyncMock) as mock_sleep,
    ):
        result = await revalidate(tags=["home"], paths=["/"])
        assert result is False
        assert mock_sleep.call_count == 2  # slept between attempt 1->2 and 2->3

