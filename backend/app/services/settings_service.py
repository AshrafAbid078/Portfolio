from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.site_settings import SiteSettings
from app.schemas.site_settings import SiteSettingsUpdate
from app.services.revalidate import revalidate


async def get_or_create_settings(db: AsyncSession) -> SiteSettings:
    stmt = select(SiteSettings).where(SiteSettings.id == 1)
    res = await db.execute(stmt)
    settings_obj = res.scalar_one_or_none()
    if not settings_obj:
        settings_obj = SiteSettings(
            id=1,
            site_title="TODO: Developer Portfolio",
            site_description="Personal portfolio and AI/ML showcase.",
        )
        db.add(settings_obj)
        await db.commit()
        await db.refresh(settings_obj)
    return settings_obj


async def update_settings(db: AsyncSession, payload: SiteSettingsUpdate) -> SiteSettings:
    settings_obj = await get_or_create_settings(db)

    old_flags = dict(settings_obj.section_flags or {})
    update_dict = payload.model_dump(exclude_unset=True)
    if "section_flags" in update_dict:
        update_dict["section_flags"] = payload.section_flags.model_dump()

    for key, value in update_dict.items():
        setattr(settings_obj, key, value)

    await db.commit()
    await db.refresh(settings_obj)

    # Check if section flags changed
    new_flags = dict(settings_obj.section_flags or {})
    if old_flags != new_flags:
        await revalidate(
            tags=["site", "home", "projects", "blog", "demos"],
            paths=["/", "/sitemap.xml"],
        )
    else:
        await revalidate(tags=["site", "home"], paths=["/", "/resume"])

    return settings_obj
