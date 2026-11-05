import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.skills import SkillIn, SkillOut, SkillReorderRequest
from app.services.skills_service import (
    create_skill,
    delete_skill,
    get_skill,
    list_skills,
    reorder_skills,
    update_skill,
)

router = APIRouter(prefix="/skills", tags=["Admin Skills"])


@router.get("", response_model=list[SkillOut])
async def get_all_skills(
    _admin: CurrentAdmin,
    db: DBSession,
    category_id: Annotated[uuid.UUID | None, Query()] = None,
) -> list[SkillOut]:
    skills = await list_skills(db, category_id=category_id)
    return [SkillOut.model_validate(s) for s in skills]


@router.post(
    "",
    response_model=SkillOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_skill(
    payload: SkillIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SkillOut:
    skill = await create_skill(db, payload)
    return SkillOut.model_validate(skill)


@router.put(
    "/reorder",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reorder_skills_in_category(
    payload: SkillReorderRequest,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await reorder_skills(db, payload.category_id, payload.ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{skill_id}", response_model=SkillOut)
async def get_single_skill(
    skill_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SkillOut:
    skill = await get_skill(db, skill_id)
    return SkillOut.model_validate(skill)


@router.put(
    "/{skill_id}",
    response_model=SkillOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_skill(
    skill_id: uuid.UUID,
    payload: SkillIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SkillOut:
    skill = await update_skill(db, skill_id, payload)
    return SkillOut.model_validate(skill)


@router.delete(
    "/{skill_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_skill(
    skill_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_skill(db, skill_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
