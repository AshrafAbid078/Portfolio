import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.social_links import SocialLink
from app.schemas.social_links import SocialLinkCreate, SocialLinkUpdate
from app.services.revalidate import revalidate


async def list_social_links(db: AsyncSession, only_visible: bool = False) -> list[SocialLink]:
    stmt = select(SocialLink).order_by(SocialLink.sort_order.asc())
    if only_visible:
        stmt = stmt.where(SocialLink.is_visible.is_(True))
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_social_link(db: AsyncSession, link_id: uuid.UUID) -> SocialLink:
    stmt = select(SocialLink).where(SocialLink.id == link_id)
    res = await db.execute(stmt)
    link = res.scalar_one_or_none()
    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Social link not found",
        )
    return link


async def create_social_link(db: AsyncSession, payload: SocialLinkCreate) -> SocialLink:
    data = payload.model_dump()
    if data.get("sort_order") is None:
        max_sort = await db.scalar(select(func.coalesce(func.max(SocialLink.sort_order), -1)))
        data["sort_order"] = (max_sort or -1) + 1
    link = SocialLink(**data)
    db.add(link)
    await db.commit()
    await db.refresh(link)
    await revalidate(tags=["site", "home"], paths=["/", "/resume"])
    return link


async def update_social_link(
    db: AsyncSession, link_id: uuid.UUID, payload: SocialLinkUpdate
) -> SocialLink:
    link = await get_social_link(db, link_id)
    for key, value in payload.model_dump().items():
        setattr(link, key, value)
    await db.commit()
    await db.refresh(link)
    await revalidate(tags=["site", "home"], paths=["/", "/resume"])
    return link


async def delete_social_link(db: AsyncSession, link_id: uuid.UUID) -> None:
    link = await get_social_link(db, link_id)
    await db.delete(link)
    await db.commit()
    await revalidate(tags=["site", "home"], paths=["/", "/resume"])


async def reorder_social_links(db: AsyncSession, ids: list[uuid.UUID]) -> None:
    for idx, link_id in enumerate(ids):
        stmt = select(SocialLink).where(SocialLink.id == link_id)
        res = await db.execute(stmt)
        item = res.scalar_one_or_none()
        if item:
            item.sort_order = idx
    await db.commit()
    await revalidate(tags=["site", "home"], paths=["/", "/resume"])
