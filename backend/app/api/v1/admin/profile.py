from fastapi import APIRouter, Depends

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.profile import ProfileOut, ProfileUpdate
from app.services.profile_service import get_or_create_profile, update_profile

router = APIRouter(prefix="/profile", tags=["Admin Profile"])


@router.get("", response_model=ProfileOut)
async def read_profile(
    _admin: CurrentAdmin,
    db: DBSession,
) -> ProfileOut:
    profile = await get_or_create_profile(db)
    return ProfileOut.model_validate(profile)


@router.put(
    "",
    response_model=ProfileOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_profile(
    payload: ProfileUpdate,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ProfileOut:
    updated = await update_profile(db, payload)
    return ProfileOut.model_validate(updated)
