import uuid

from fastapi import APIRouter, Depends, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.common import ReorderRequest
from app.schemas.ml_demos import MLDemoIn, MLDemoOut
from app.services.demos_service import (
    create_demo,
    delete_demo,
    get_demo,
    list_demos,
    reorder_demos,
    update_demo,
)

router = APIRouter(prefix="/demos", tags=["Admin Demos"])


@router.get("", response_model=list[MLDemoOut])
async def get_all_demos(
    _admin: CurrentAdmin,
    db: DBSession,
) -> list[MLDemoOut]:
    items = await list_demos(db)
    return [MLDemoOut.model_validate(d) for d in items]


@router.post(
    "",
    response_model=MLDemoOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_demo(
    payload: MLDemoIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> MLDemoOut:
    demo = await create_demo(db, payload)
    return MLDemoOut.model_validate(demo)


@router.put(
    "/reorder",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reorder_all_demos(
    payload: ReorderRequest,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await reorder_demos(db, payload.ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{demo_id}", response_model=MLDemoOut)
async def get_single_demo(
    demo_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> MLDemoOut:
    demo = await get_demo(db, demo_id)
    return MLDemoOut.model_validate(demo)


@router.put(
    "/{demo_id}",
    response_model=MLDemoOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_demo(
    demo_id: uuid.UUID,
    payload: MLDemoIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> MLDemoOut:
    demo = await update_demo(db, demo_id, payload)
    return MLDemoOut.model_validate(demo)


@router.delete(
    "/{demo_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_demo(
    demo_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_demo(db, demo_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
