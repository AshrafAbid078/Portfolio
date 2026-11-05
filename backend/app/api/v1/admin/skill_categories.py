import uuid

from fastapi import APIRouter, Depends, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.common import ReorderRequest
from app.schemas.skill_categories import SkillCategoryIn, SkillCategoryOut
from app.services.skill_categories_service import (
    create_skill_category,
    delete_skill_category,
    get_skill_category,
    list_skill_categories,
    reorder_skill_categories,
    update_skill_category,
)

router = APIRouter(prefix="/skill-categories", tags=["Admin Skill Categories"])


@router.get("", response_model=list[SkillCategoryOut])
async def get_all_categories(
    _admin: CurrentAdmin,
    db: DBSession,
) -> list[SkillCategoryOut]:
    cats = await list_skill_categories(db)
    return [SkillCategoryOut.model_validate(c) for c in cats]


@router.post(
    "",
    response_model=SkillCategoryOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_category(
    payload: SkillCategoryIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SkillCategoryOut:
    cat = await create_skill_category(db, payload)
    return SkillCategoryOut.model_validate(cat)


@router.put(
    "/reorder",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reorder_categories(
    payload: ReorderRequest,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await reorder_skill_categories(db, payload.ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{cat_id}", response_model=SkillCategoryOut)
async def get_single_category(
    cat_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SkillCategoryOut:
    cat = await get_skill_category(db, cat_id)
    return SkillCategoryOut.model_validate(cat)


@router.put(
    "/{cat_id}",
    response_model=SkillCategoryOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_category(
    cat_id: uuid.UUID,
    payload: SkillCategoryIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SkillCategoryOut:
    cat = await update_skill_category(db, cat_id, payload)
    return SkillCategoryOut.model_validate(cat)


@router.delete(
    "/{cat_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_category(
    cat_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_skill_category(db, cat_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
