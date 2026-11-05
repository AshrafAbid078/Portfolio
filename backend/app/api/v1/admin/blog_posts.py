import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.blog_posts import BlogPostIn, BlogPostOut, BlogPublishToggle
from app.schemas.common import PaginatedResponse
from app.services.blog_posts_service import (
    create_blog_post,
    delete_blog_post,
    get_blog_post,
    list_admin_blog_posts,
    set_blog_post_publish,
    update_blog_post,
)

router = APIRouter(prefix="/blog-posts", tags=["Admin Blog Posts"])


@router.get("", response_model=PaginatedResponse[BlogPostOut])
async def get_all_posts(
    _admin: CurrentAdmin,
    db: DBSession,
    q: Annotated[str | None, Query()] = None,
    tag: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedResponse[BlogPostOut]:
    items, total = await list_admin_blog_posts(db, q=q, tag=tag, page=page, page_size=page_size)
    return PaginatedResponse[BlogPostOut](
        items=[BlogPostOut.model_validate(p) for p in items],
        page=page,
        page_size=page_size,
        total=total,
    )


@router.post(
    "",
    response_model=BlogPostOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_post(
    payload: BlogPostIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> BlogPostOut:
    post = await create_blog_post(db, payload)
    return BlogPostOut.model_validate(post)


@router.get("/{post_id}", response_model=BlogPostOut)
async def get_single_post(
    post_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> BlogPostOut:
    post = await get_blog_post(db, post_id)
    return BlogPostOut.model_validate(post)


@router.put(
    "/{post_id}",
    response_model=BlogPostOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_post(
    post_id: uuid.UUID,
    payload: BlogPostIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> BlogPostOut:
    post = await update_blog_post(db, post_id, payload)
    return BlogPostOut.model_validate(post)


@router.patch(
    "/{post_id}/publish",
    response_model=BlogPostOut,
    dependencies=[Depends(verify_csrf)],
)
async def toggle_post_publish(
    post_id: uuid.UUID,
    payload: BlogPublishToggle,
    _admin: CurrentAdmin,
    db: DBSession,
) -> BlogPostOut:
    post = await set_blog_post_publish(db, post_id, payload.is_published)
    return BlogPostOut.model_validate(post)


@router.delete(
    "/{post_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_post(
    post_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_blog_post(db, post_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
