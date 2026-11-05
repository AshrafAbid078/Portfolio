import fnmatch
from urllib.parse import urlparse

DEFAULT_ALLOWED_EMBED_HOSTS = [
    "huggingface.co",
    "*.hf.space",
    "*.streamlit.app",
    "streamlit.app",
]


def is_valid_url(url: str, allow_mailto: bool = False) -> bool:
    """Validate that URL uses http(s) or mailto scheme and is within 2048 chars."""
    if not url or len(url) > 2048:
        return False
    if allow_mailto and url.startswith("mailto:"):
        return len(url) > 7
    try:
        parsed = urlparse(url)
        return parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except Exception:
        return False


def is_allowed_embed_url(url: str, extra_allowed_hosts: list[str] | None = None) -> bool:
    """Check if embed_url host matches default or custom allowed hosts."""
    if not url:
        return False
    try:
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            return False
        host = parsed.netloc.lower()
        # Remove port if present
        if ":" in host:
            host = host.split(":")[0]

        patterns = list(DEFAULT_ALLOWED_EMBED_HOSTS)
        if extra_allowed_hosts:
            patterns.extend(extra_allowed_hosts)

        for pattern in patterns:
            pattern = pattern.lower().strip()
            if fnmatch.fnmatch(host, pattern):
                return True
        return False
    except Exception:
        return False
