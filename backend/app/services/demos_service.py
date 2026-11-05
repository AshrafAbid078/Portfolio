import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.ml_demos import MLDemo
from app.models.site_settings import SiteSettings
from app.schemas.ml_demos import MLDemoIn
from app.services.revalidate import revalidate
from app.utils.slug import generate_unique_slug
from app.utils.urls import is_allowed_embed_url


async def list_demos(db: AsyncSession, only_published: bool = False) -> list[MLDemo]:
    stmt = select(MLDemo).order_by(MLDemo.sort_order.asc())
    if only_published:
        stmt = stmt.where(MLDemo.is_published.is_(True))
    res = await db.execute(stmt)
    return list(res.scalars().all())


async def get_demo(db: AsyncSession, demo_id: uuid.UUID) -> MLDemo:
    stmt = select(MLDemo).where(MLDemo.id == demo_id)
    res = await db.execute(stmt)
    demo = res.scalar_one_or_none()
    if not demo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ML demo not found",
        )
    return demo


async def validate_embed_url_host(db: AsyncSession, embed_url: str | None) -> None:
    if not embed_url:
        return
    settings_obj = await db.scalar(select(SiteSettings).where(SiteSettings.id == 1))
    extra_hosts = settings_obj.allowed_embed_hosts if settings_obj else []
    if not is_allowed_embed_url(embed_url, extra_hosts):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Embed URL host is not in the allowed hosts list",
        )


async def create_demo(db: AsyncSession, payload: MLDemoIn) -> MLDemo:
    if payload.provider != "external_link" and payload.embed_url:
        await validate_embed_url_host(db, payload.embed_url)

    demo_dict = payload.model_dump()
    raw_slug = demo_dict.pop("slug", None) or payload.title
    unique_slug = await generate_unique_slug(db, MLDemo, raw_slug)

    max_sort = await db.scalar(select(func.coalesce(func.max(MLDemo.sort_order), -1)))
    demo = MLDemo(
        **demo_dict,
        slug=unique_slug,
        sort_order=(max_sort or -1) + 1,
    )
    db.add(demo)
    await db.commit()
    await db.refresh(demo)

    await revalidate(tags=["demos", "home", "site"], paths=["/demos"])
    return demo


async def update_demo(db: AsyncSession, demo_id: uuid.UUID, payload: MLDemoIn) -> MLDemo:
    demo = await get_demo(db, demo_id)

    if payload.provider != "external_link" and payload.embed_url:
        await validate_embed_url_host(db, payload.embed_url)

    demo_dict = payload.model_dump(exclude_unset=True)
    if "slug" in demo_dict and demo_dict["slug"]:
        new_slug = await generate_unique_slug(db, MLDemo, demo_dict["slug"], exclude_id=demo.id)
        demo_dict["slug"] = new_slug

    for key, value in demo_dict.items():
        setattr(demo, key, value)

    await db.commit()
    await db.refresh(demo)

    await revalidate(tags=["demos", "home", "site"], paths=["/demos"])
    return demo


async def delete_demo(db: AsyncSession, demo_id: uuid.UUID) -> None:
    demo = await get_demo(db, demo_id)
    await db.delete(demo)
    await db.commit()
    await revalidate(tags=["demos", "home", "site"], paths=["/demos"])


async def reorder_demos(db: AsyncSession, ids: list[uuid.UUID]) -> None:
    for idx, did in enumerate(ids):
        stmt = select(MLDemo).where(MLDemo.id == did)
        res = await db.execute(stmt)
        item = res.scalar_one_or_none()
        if item:
            item.sort_order = idx
    await db.commit()
    await revalidate(tags=["demos", "home", "site"], paths=["/demos"])
