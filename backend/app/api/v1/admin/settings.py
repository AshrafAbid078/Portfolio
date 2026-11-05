from fastapi import APIRouter, Depends

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.site_settings import SiteSettingsOut, SiteSettingsUpdate
from app.services.settings_service import get_or_create_settings, update_settings

router = APIRouter(prefix="/settings", tags=["Admin Settings"])


@router.get("", response_model=SiteSettingsOut)
async def read_settings(
    _admin: CurrentAdmin,
    db: DBSession,
) -> SiteSettingsOut:
    settings_obj = await get_or_create_settings(db)
    return SiteSettingsOut.model_validate(settings_obj)


@router.put(
    "",
    response_model=SiteSettingsOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_settings(
    payload: SiteSettingsUpdate,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SiteSettingsOut:
    updated = await update_settings(db, payload)
    return SiteSettingsOut.model_validate(updated)
