import asyncio
import ipaddress
import socket
from datetime import UTC, datetime
from typing import Any
from urllib.parse import urlparse

import httpx
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.logging import logger
from app.models.projects import Project

TIMEOUT_SECONDS = 8.0
CONCURRENCY_LIMIT = 5


def is_ssrf_safe_url(url: str) -> tuple[bool, str | None]:
    """Validate that the URL is HTTP/HTTPS and does not resolve to private/local/reserved IPs."""
    try:
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https"):
            return False, f"Invalid scheme: '{parsed.scheme}'. Only http and https allowed."

        hostname = parsed.hostname
        if not hostname:
            return False, "Missing hostname in URL."

        # Check raw literal or resolve DNS
        try:
            addr_info = socket.getaddrinfo(hostname, None)
        except socket.gaierror:
            return False, f"Could not resolve host: '{hostname}'."

        for entry in addr_info:
            ip_str = entry[4][0]
            ip = ipaddress.ip_address(ip_str)
            if (
                ip.is_private
                or ip.is_loopback
                or ip.is_link_local
                or ip.is_multicast
                or ip.is_reserved
                or ip.is_unspecified
            ):
                return False, f"SSRF blocked: Host resolves to protected address {ip_str}"

        return True, None
    except Exception as exc:
        return False, f"SSRF validation error: {exc}"


async def check_single_url(
    client: httpx.AsyncClient,
    url: str,
    semaphore: asyncio.Semaphore,
) -> dict[str, Any]:
    """Check a single URL with SSRF protection, HEAD->GET fallback, and 8s timeout."""
    checked_at = datetime.now(UTC).isoformat()

    is_safe, reason = is_ssrf_safe_url(url)
    if not is_safe:
        return {
            "url": url,
            "status": 0,
            "ok": False,
            "error": reason,
            "checked_at": checked_at,
        }

    async with semaphore:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) PortfolioLinkChecker/1.0"
        }
        try:
            # 1. Attempt HEAD request first
            resp = await client.head(url, headers=headers, follow_redirects=True)
            if resp.status_code == 405:  # Method Not Allowed -> fallback to GET
                async with client.stream(
                    "GET", url, headers=headers, follow_redirects=True
                ) as get_resp:
                    return {
                        "url": url,
                        "status": get_resp.status_code,
                        "ok": get_resp.is_success,
                        "checked_at": checked_at,
                    }

            return {
                "url": url,
                "status": resp.status_code,
                "ok": resp.is_success,
                "checked_at": checked_at,
            }
        except httpx.TimeoutException:
            return {
                "url": url,
                "status": 0,
                "ok": False,
                "error": f"Request timed out after {TIMEOUT_SECONDS}s",
                "checked_at": checked_at,
            }
        except Exception as exc:
            return {
                "url": url,
                "status": 0,
                "ok": False,
                "error": str(exc),
                "checked_at": checked_at,
            }


async def run_link_checker(db: AsyncSession) -> dict[str, Any]:
    """Check live_url and repo_url on all projects and record link_status."""
    stmt = select(Project).where((Project.live_url.is_not(None)) | (Project.repo_url.is_not(None)))
    result = await db.execute(stmt)
    projects = list(result.scalars().all())

    semaphore = asyncio.Semaphore(CONCURRENCY_LIMIT)
    total_checked = 0
    broken_count = 0
    results: list[dict[str, Any]] = []

    async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
        for proj in projects:
            status_map: dict[str, Any] = dict(proj.link_status or {})

            if proj.live_url:
                total_checked += 1
                res = await check_single_url(client, proj.live_url, semaphore)
                status_map["live"] = res
                if not res["ok"]:
                    broken_count += 1
                results.append({"project_id": str(proj.id), "field": "live", **res})

            if proj.repo_url:
                total_checked += 1
                res = await check_single_url(client, proj.repo_url, semaphore)
                status_map["repo"] = res
                if not res["ok"]:
                    broken_count += 1
                results.append({"project_id": str(proj.id), "field": "repo", **res})

            proj.link_status = status_map

        await db.commit()

    logger.info(
        f"[linkcheck] Checked {total_checked} links across {len(projects)} projects. Broken: {broken_count}"
    )

    return {
        "total_checked": total_checked,
        "broken_count": broken_count,
        "results": results,
    }
