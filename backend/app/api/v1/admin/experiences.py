import uuid

from fastapi import APIRouter, Depends, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.common import ReorderRequest
from app.schemas.experiences import ExperienceIn, ExperienceOut
from app.services.experiences_service import (
    create_experience,
    delete_experience,
    get_experience,
    list_experiences,
    reorder_experiences,
    update_experience,
)

router = APIRouter(prefix="/experiences", tags=["Admin Experiences"])


@router.get("", response_model=list[ExperienceOut])
async def get_all_experiences(
    _admin: CurrentAdmin,
    db: DBSession,
) -> list[ExperienceOut]:
    items = await list_experiences(db)
    return [ExperienceOut.model_validate(e) for e in items]


@router.post(
    "",
    response_model=ExperienceOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_experience(
    payload: ExperienceIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ExperienceOut:
    exp = await create_experience(db, payload)
    return ExperienceOut.model_validate(exp)


@router.put(
    "/reorder",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reorder_all_experiences(
    payload: ReorderRequest,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await reorder_experiences(db, payload.ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{exp_id}", response_model=ExperienceOut)
async def get_single_experience(
    exp_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ExperienceOut:
    exp = await get_experience(db, exp_id)
    return ExperienceOut.model_validate(exp)


@router.put(
    "/{exp_id}",
    response_model=ExperienceOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_experience(
    exp_id: uuid.UUID,
    payload: ExperienceIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ExperienceOut:
    exp = await update_experience(db, exp_id, payload)
    return ExperienceOut.model_validate(exp)


@router.delete(
    "/{exp_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_experience(
    exp_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_experience(db, exp_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
