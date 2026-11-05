from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.profile import Profile
from app.schemas.profile import ProfileUpdate
from app.services.revalidate import revalidate


async def get_or_create_profile(db: AsyncSession) -> Profile:
    stmt = select(Profile).where(Profile.id == 1)
    res = await db.execute(stmt)
    profile = res.scalar_one_or_none()
    if not profile:
        profile = Profile(
            id=1,
            full_name="TODO: Your Name",
            headline="TODO: Full-Stack Developer",
        )
        db.add(profile)
        await db.commit()
        await db.refresh(profile)
    return profile


async def update_profile(db: AsyncSession, payload: ProfileUpdate) -> Profile:
    profile = await get_or_create_profile(db)

    update_dict = payload.model_dump(exclude_unset=True)
    if "quick_facts" in update_dict:
        update_dict["quick_facts"] = [
            q.model_dump() if hasattr(q, "model_dump") else q for q in payload.quick_facts
        ]

    for key, value in update_dict.items():
        setattr(profile, key, value)

    await db.commit()
    await db.refresh(profile)

    await revalidate(tags=["site", "home"], paths=["/", "/resume"])
    return profile
