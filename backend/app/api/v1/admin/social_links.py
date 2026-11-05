import uuid

from fastapi import APIRouter, Depends, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.common import ReorderRequest
from app.schemas.social_links import SocialLinkCreate, SocialLinkOut, SocialLinkUpdate
from app.services.social_links_service import (
    create_social_link,
    delete_social_link,
    get_social_link,
    list_social_links,
    reorder_social_links,
    update_social_link,
)

router = APIRouter(prefix="/social-links", tags=["Admin Social Links"])


@router.get("", response_model=list[SocialLinkOut])
async def get_all_social_links(
    _admin: CurrentAdmin,
    db: DBSession,
) -> list[SocialLinkOut]:
    links = await list_social_links(db)
    return [SocialLinkOut.model_validate(link) for link in links]


@router.post(
    "",
    response_model=SocialLinkOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_social_link(
    payload: SocialLinkCreate,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SocialLinkOut:
    link = await create_social_link(db, payload)
    return SocialLinkOut.model_validate(link)


@router.put(
    "/reorder",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reorder_links(
    payload: ReorderRequest,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await reorder_social_links(db, payload.ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{link_id}", response_model=SocialLinkOut)
async def get_single_social_link(
    link_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SocialLinkOut:
    link = await get_social_link(db, link_id)
    return SocialLinkOut.model_validate(link)


@router.put(
    "/{link_id}",
    response_model=SocialLinkOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_social_link(
    link_id: uuid.UUID,
    payload: SocialLinkUpdate,
    _admin: CurrentAdmin,
    db: DBSession,
) -> SocialLinkOut:
    link = await update_social_link(db, link_id, payload)
    return SocialLinkOut.model_validate(link)


@router.delete(
    "/{link_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_social_link(
    link_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_social_link(db, link_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
