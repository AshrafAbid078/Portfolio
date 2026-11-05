import uuid
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, File, Form, Response, UploadFile, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.media import MediaAssetOut
from app.services.media import (
    delete_media_asset,
    list_media_assets,
    upload_image_asset,
    upload_resume_asset,
)

router = APIRouter(
    prefix="/media",
    tags=["admin-media"],
    dependencies=[Depends(lambda: None)],
)


@router.post(
    "/image",
    response_model=MediaAssetOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def upload_image(
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
    file: Annotated[UploadFile, File()],
    alt: Annotated[str | None, Form()] = None,
) -> MediaAssetOut:
    asset = await upload_image_asset(db, file, alt=alt)
    return MediaAssetOut.model_validate(asset)


@router.post(
    "/resume",
    response_model=MediaAssetOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def upload_resume(
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
    file: Annotated[UploadFile, File()],
) -> MediaAssetOut:
    asset = await upload_resume_asset(db, file)
    return MediaAssetOut.model_validate(asset)


@router.get("", response_model=list[MediaAssetOut])
async def get_media_list(
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
    kind: Literal["image", "resume"] | None = None,
) -> list[MediaAssetOut]:
    assets = await list_media_assets(db, kind=kind)
    return [MediaAssetOut.model_validate(a) for a in assets]


@router.delete(
    "/{asset_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_media_asset(
    asset_id: uuid.UUID,
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> Response:
    await delete_media_asset(db, asset_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
