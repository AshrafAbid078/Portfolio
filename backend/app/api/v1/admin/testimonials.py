import uuid

from fastapi import APIRouter, Depends, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.common import ReorderRequest
from app.schemas.testimonials import TestimonialIn, TestimonialOut
from app.services.testimonials_service import (
    create_testimonial,
    delete_testimonial,
    get_testimonial,
    list_testimonials,
    reorder_testimonials,
    update_testimonial,
)

router = APIRouter(prefix="/testimonials", tags=["Admin Testimonials"])


@router.get("", response_model=list[TestimonialOut])
async def get_all_testimonials(
    _admin: CurrentAdmin,
    db: DBSession,
) -> list[TestimonialOut]:
    items = await list_testimonials(db)
    return [TestimonialOut.model_validate(t) for t in items]


@router.post(
    "",
    response_model=TestimonialOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_testimonial(
    payload: TestimonialIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> TestimonialOut:
    item = await create_testimonial(db, payload)
    return TestimonialOut.model_validate(item)


@router.put(
    "/reorder",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reorder_all_testimonials(
    payload: ReorderRequest,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await reorder_testimonials(db, payload.ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{item_id}", response_model=TestimonialOut)
async def get_single_testimonial(
    item_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> TestimonialOut:
    item = await get_testimonial(db, item_id)
    return TestimonialOut.model_validate(item)


@router.put(
    "/{item_id}",
    response_model=TestimonialOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_testimonial(
    item_id: uuid.UUID,
    payload: TestimonialIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> TestimonialOut:
    item = await update_testimonial(db, item_id, payload)
    return TestimonialOut.model_validate(item)


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_testimonial(
    item_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_testimonial(db, item_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
