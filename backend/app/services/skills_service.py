import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.skills import Skill
from app.schemas.skills import SkillIn
from app.services.revalidate import revalidate


async def list_skills(db: AsyncSession, category_id: uuid.UUID | None = None) -> list[Skill]:
    stmt = select(Skill).order_by(Skill.sort_order.asc())
    if category_id:
        stmt = stmt.where(Skill.category_id == category_id)
    res = await db.execute(stmt)
    return list(res.scalars().all())


async def get_skill(db: AsyncSession, skill_id: uuid.UUID) -> Skill:
    stmt = select(Skill).where(Skill.id == skill_id)
    res = await db.execute(stmt)
    skill = res.scalar_one_or_none()
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found",
        )
    return skill


async def create_skill(db: AsyncSession, payload: SkillIn) -> Skill:
    name_clean = payload.name.strip()
    conflict = await db.scalar(
        select(Skill.id).where(
            Skill.category_id == payload.category_id,
            Skill.name == name_clean,
        )
    )
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Skill with this name already exists in this category",
        )

    max_sort = await db.scalar(
        select(func.coalesce(func.max(Skill.sort_order), -1)).where(
            Skill.category_id == payload.category_id
        )
    )
    skill = Skill(
        category_id=payload.category_id,
        name=name_clean,
        icon_key=payload.icon_key,
        level=payload.level,
        is_visible=payload.is_visible,
        sort_order=(max_sort or -1) + 1,
    )
    db.add(skill)
    await db.commit()
    await db.refresh(skill)
    await revalidate(tags=["home"], paths=["/"])
    return skill


async def update_skill(db: AsyncSession, skill_id: uuid.UUID, payload: SkillIn) -> Skill:
    skill = await get_skill(db, skill_id)
    name_clean = payload.name.strip()

    conflict = await db.scalar(
        select(Skill.id).where(
            Skill.category_id == payload.category_id,
            Skill.name == name_clean,
            Skill.id != skill_id,
        )
    )
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Another skill with this name already exists in this category",
        )

    skill.category_id = payload.category_id
    skill.name = name_clean
    skill.icon_key = payload.icon_key
    skill.level = payload.level
    skill.is_visible = payload.is_visible

    await db.commit()
    await db.refresh(skill)
    await revalidate(tags=["home"], paths=["/"])
    return skill


async def delete_skill(db: AsyncSession, skill_id: uuid.UUID) -> None:
    skill = await get_skill(db, skill_id)
    await db.delete(skill)
    await db.commit()
    await revalidate(tags=["home"], paths=["/"])


async def reorder_skills(db: AsyncSession, category_id: uuid.UUID, ids: list[uuid.UUID]) -> None:
    for idx, sid in enumerate(ids):
        stmt = select(Skill).where(Skill.id == sid, Skill.category_id == category_id)
        res = await db.execute(stmt)
        item = res.scalar_one_or_none()
        if item:
            item.sort_order = idx
    await db.commit()
    await revalidate(tags=["home"], paths=["/"])
