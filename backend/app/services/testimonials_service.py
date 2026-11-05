import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.testimonials import Testimonial
from app.schemas.testimonials import TestimonialIn
from app.services.revalidate import revalidate


async def list_testimonials(db: AsyncSession, only_published: bool = False) -> list[Testimonial]:
    stmt = select(Testimonial).order_by(Testimonial.sort_order.asc())
    if only_published:
        stmt = stmt.where(Testimonial.is_published.is_(True))
    res = await db.execute(stmt)
    return list(res.scalars().all())


async def get_testimonial(db: AsyncSession, item_id: uuid.UUID) -> Testimonial:
    stmt = select(Testimonial).where(Testimonial.id == item_id)
    res = await db.execute(stmt)
    item = res.scalar_one_or_none()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Testimonial not found",
        )
    return item


async def create_testimonial(db: AsyncSession, payload: TestimonialIn) -> Testimonial:
    max_sort = await db.scalar(select(func.coalesce(func.max(Testimonial.sort_order), -1)))
    item = Testimonial(
        **payload.model_dump(),
        sort_order=(max_sort or -1) + 1,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    await revalidate(tags=["home", "site"], paths=["/"])
    return item


async def update_testimonial(
    db: AsyncSession, item_id: uuid.UUID, payload: TestimonialIn
) -> Testimonial:
    item = await get_testimonial(db, item_id)
    for key, value in payload.model_dump().items():
        setattr(item, key, value)
    await db.commit()
    await db.refresh(item)
    await revalidate(tags=["home", "site"], paths=["/"])
    return item


async def delete_testimonial(db: AsyncSession, item_id: uuid.UUID) -> None:
    item = await get_testimonial(db, item_id)
    await db.delete(item)
    await db.commit()
    await revalidate(tags=["home", "site"], paths=["/"])


async def reorder_testimonials(db: AsyncSession, ids: list[uuid.UUID]) -> None:
    for idx, tid in enumerate(ids):
        stmt = select(Testimonial).where(Testimonial.id == tid)
        res = await db.execute(stmt)
        item = res.scalar_one_or_none()
        if item:
            item.sort_order = idx
    await db.commit()
    await revalidate(tags=["home", "site"], paths=["/"])
