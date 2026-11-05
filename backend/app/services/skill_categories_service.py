import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.skill_categories import SkillCategory
from app.schemas.skill_categories import SkillCategoryIn
from app.services.revalidate import revalidate


async def list_skill_categories(db: AsyncSession) -> list[SkillCategory]:
    stmt = (
        select(SkillCategory)
        .options(selectinload(SkillCategory.skills))
        .order_by(SkillCategory.sort_order.asc())
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_skill_category(db: AsyncSession, cat_id: uuid.UUID) -> SkillCategory:
    stmt = (
        select(SkillCategory)
        .options(selectinload(SkillCategory.skills))
        .where(SkillCategory.id == cat_id)
    )
    res = await db.execute(stmt)
    cat = res.scalar_one_or_none()
    if not cat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill category not found",
        )
    return cat


async def create_skill_category(db: AsyncSession, payload: SkillCategoryIn) -> SkillCategory:
    name_clean = payload.name.strip()
    existing = await db.scalar(select(SkillCategory.id).where(SkillCategory.name == name_clean))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Skill category with this name already exists",
        )

    max_sort = await db.scalar(select(func.coalesce(func.max(SkillCategory.sort_order), -1)))
    cat = SkillCategory(
        name=name_clean,
        sort_order=(max_sort or -1) + 1,
    )
    db.add(cat)
    await db.commit()
    await db.refresh(cat)
    await revalidate(tags=["home"], paths=["/"])
    return cat


async def update_skill_category(
    db: AsyncSession, cat_id: uuid.UUID, payload: SkillCategoryIn
) -> SkillCategory:
    cat = await get_skill_category(db, cat_id)
    name_clean = payload.name.strip()

    conflict = await db.scalar(
        select(SkillCategory.id).where(SkillCategory.name == name_clean, SkillCategory.id != cat_id)
    )
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Another skill category with this name already exists",
        )

    cat.name = name_clean
    await db.commit()
    await db.refresh(cat)
    await revalidate(tags=["home"], paths=["/"])
    return cat


async def delete_skill_category(db: AsyncSession, cat_id: uuid.UUID) -> None:
    cat = await get_skill_category(db, cat_id)
    await db.delete(cat)
    await db.commit()
    await revalidate(tags=["home"], paths=["/"])


async def reorder_skill_categories(db: AsyncSession, ids: list[uuid.UUID]) -> None:
    for idx, cid in enumerate(ids):
        stmt = select(SkillCategory).where(SkillCategory.id == cid)
        res = await db.execute(stmt)
        item = res.scalar_one_or_none()
        if item:
            item.sort_order = idx
    await db.commit()
    await revalidate(tags=["home"], paths=["/"])
