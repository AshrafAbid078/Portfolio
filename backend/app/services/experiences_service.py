import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.experiences import Experience
from app.schemas.experiences import ExperienceIn
from app.services.revalidate import revalidate


async def list_experiences(db: AsyncSession, only_visible: bool = False) -> list[Experience]:
    stmt = select(Experience).order_by(Experience.sort_order.asc())
    if only_visible:
        stmt = stmt.where(Experience.is_visible.is_(True))
    res = await db.execute(stmt)
    return list(res.scalars().all())


async def get_experience(db: AsyncSession, exp_id: uuid.UUID) -> Experience:
    stmt = select(Experience).where(Experience.id == exp_id)
    res = await db.execute(stmt)
    exp = res.scalar_one_or_none()
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Experience not found",
        )
    return exp


async def create_experience(db: AsyncSession, payload: ExperienceIn) -> Experience:
    max_sort = await db.scalar(select(func.coalesce(func.max(Experience.sort_order), -1)))
    exp = Experience(
        **payload.model_dump(),
        sort_order=(max_sort or -1) + 1,
    )
    db.add(exp)
    await db.commit()
    await db.refresh(exp)
    await revalidate(tags=["home"], paths=["/"])
    return exp


async def update_experience(
    db: AsyncSession, exp_id: uuid.UUID, payload: ExperienceIn
) -> Experience:
    exp = await get_experience(db, exp_id)
    for key, value in payload.model_dump().items():
        setattr(exp, key, value)
    await db.commit()
    await db.refresh(exp)
    await revalidate(tags=["home"], paths=["/"])
    return exp


async def delete_experience(db: AsyncSession, exp_id: uuid.UUID) -> None:
    exp = await get_experience(db, exp_id)
    await db.delete(exp)
    await db.commit()
    await revalidate(tags=["home"], paths=["/"])


async def reorder_experiences(db: AsyncSession, ids: list[uuid.UUID]) -> None:
    for idx, eid in enumerate(ids):
        stmt = select(Experience).where(Experience.id == eid)
        res = await db.execute(stmt)
        item = res.scalar_one_or_none()
        if item:
            item.sort_order = idx
    await db.commit()
    await revalidate(tags=["home"], paths=["/"])
