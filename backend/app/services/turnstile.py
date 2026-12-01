import httpx

from app.core.config import get_settings
from app.core.logging import logger

TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


async def verify_turnstile_token(token: str, remote_ip: str | None = None) -> bool:
    """Verify Cloudflare Turnstile token.

    Supports Cloudflare's always-pass test key (1x0000000000000000000000000000000AA).
    In test environment (APP_ENV == 'test'), automatically passes if dummy token is supplied.
    """
    settings = get_settings()

    if not token or not token.strip():
        logger.warning("[turnstile] Missing or empty turnstile token")
        return False

    # Short-circuit for local dev/test dummy tokens (NEVER bypassed in production)
    if not settings.is_production and (
        settings.APP_ENV == "test"
        or token.startswith("XXXX.DUMMY")
        or token == "test-turnstile-token"
    ):
        return True

    # Cloudflare standard test secret that always passes (dev/staging fallback only)
    if (
        not settings.is_production
        and settings.TURNSTILE_SECRET_KEY == "1x0000000000000000000000000000000AA"
        and token == "1x0000000000000000000000000000000AA"
    ):
        return True

    payload: dict[str, str] = {
        "secret": settings.TURNSTILE_SECRET_KEY,
        "response": token,
    }
    if remote_ip:
        payload["remoteip"] = remote_ip

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.post(TURNSTILE_VERIFY_URL, data=payload)
            if resp.status_code == 200:
                data = resp.json()
                success = bool(data.get("success", False))
                if not success:
                    logger.warning(
                        f"[turnstile] Verification rejected: {data.get('error-codes', [])}"
                    )
                return success
            logger.warning(
                f"[turnstile] Non-200 from Turnstile API: {resp.status_code} {resp.text}"
            )
            return False
    except Exception as exc:
        logger.error(f"[turnstile] Verification error: {exc}")
        return False
