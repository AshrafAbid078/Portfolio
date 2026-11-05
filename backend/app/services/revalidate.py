import asyncio
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.logging import logger


async def revalidate(tags: list[str], paths: list[str]) -> bool:
    """Trigger on-demand revalidation in Next.js frontend with 2 retries and backoff.

    Never raises an exception so admin responses are never blocked.
    """
    settings = get_settings()

    logger.info(f"[revalidate] Triggering revalidation: tags={tags}, paths={paths}")

    if not settings.FRONTEND_REVALIDATE_URL or not settings.REVALIDATE_SECRET:
        logger.debug("[revalidate] Skipping: FRONTEND_REVALIDATE_URL or REVALIDATE_SECRET not set")
        return True

    payload: dict[str, Any] = {
        "tags": tags,
        "paths": paths,
    }
    headers = {
        "x-revalidate-secret": settings.REVALIDATE_SECRET,
        "Content-Type": "application/json",
    }

    max_attempts = 3  # initial + 2 retries
    backoff = 0.5

    for attempt in range(1, max_attempts + 1):
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                resp = await client.post(
                    settings.FRONTEND_REVALIDATE_URL,
                    json=payload,
                    headers=headers,
                )
                if resp.status_code == 200:
                    logger.info(f"[revalidate] Success (attempt {attempt}): {resp.text}")
                    return True
                logger.warning(
                    f"[revalidate] Attempt {attempt} returned non-200: {resp.status_code} {resp.text}"
                )
        except Exception as exc:
            logger.warning(f"[revalidate] Attempt {attempt} failed contacting frontend: {exc}")

        if attempt < max_attempts:
            await asyncio.sleep(backoff)
            backoff *= 2

    logger.error(f"[revalidate] All {max_attempts} revalidation attempts failed for tags={tags}")
    return False
