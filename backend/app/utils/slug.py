import re
import unicodedata
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


def slugify(text: str) -> str:
    """Normalize and convert text into a URL-safe lowercase slug."""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^\w\s-]", "", text.lower())
    text = re.sub(r"[-\s]+", "-", text).strip("-")
    return text or "item"


async def generate_unique_slug(
    db: AsyncSession,
    model: Any,
    base_text: str,
    exclude_id: Any = None,
) -> str:
    """Generate a unique slug for a given SQLAlchemy model, appending -2, -3 on collision."""
    base_slug = slugify(base_text)
    candidate = base_slug
    counter = 1

    while True:
        stmt = select(model.id).where(model.slug == candidate)
        if exclude_id is not None:
            stmt = stmt.where(model.id != exclude_id)
        result = await db.execute(stmt)
        existing = result.scalar_one_or_none()
        if not existing:
            return candidate
        counter += 1
        candidate = f"{base_slug}-{counter}"
