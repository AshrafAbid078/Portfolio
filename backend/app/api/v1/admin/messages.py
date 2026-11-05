import uuid

from fastapi import APIRouter, Depends, Query, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.common import PaginatedResponse
from app.schemas.contact import (
    BulkMessageAction,
    ContactMessageOut,
    MessageStatusUpdate,
)
from app.services.messages_service import (
    bulk_action_messages,
    delete_message,
    get_message,
    list_messages,
    update_message_status,
)

router = APIRouter(prefix="/messages", tags=["admin-messages"])


@router.get("", response_model=PaginatedResponse[ContactMessageOut])
async def list_admin_messages(
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
    status: str | None = None,
    q: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
) -> PaginatedResponse[ContactMessageOut]:
    items, total = await list_messages(
        db,
        status_filter=status,
        query=q,
        page=page,
        page_size=page_size,
    )
    return PaginatedResponse[ContactMessageOut](
        items=[ContactMessageOut.model_validate(m) for m in items],
        page=page,
        page_size=page_size,
        total=total,
    )


@router.get("/{message_id}", response_model=ContactMessageOut)
async def get_admin_message(
    message_id: uuid.UUID,
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> ContactMessageOut:
    msg = await get_message(db, message_id)
    return ContactMessageOut.model_validate(msg)


@router.patch(
    "/{message_id}",
    response_model=ContactMessageOut,
    dependencies=[Depends(verify_csrf)],
)
async def patch_admin_message_status(
    message_id: uuid.UUID,
    payload: MessageStatusUpdate,
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> ContactMessageOut:
    msg = await update_message_status(db, message_id, payload.status)
    return ContactMessageOut.model_validate(msg)


@router.delete(
    "/{message_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def delete_admin_message(
    message_id: uuid.UUID,
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> Response:
    await delete_message(db, message_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/bulk",
    dependencies=[Depends(verify_csrf)],
)
async def bulk_action_admin_messages(
    payload: BulkMessageAction,
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> dict[str, str | int]:
    count = await bulk_action_messages(db, payload.ids, payload.action)
    return {
        "message": f"Successfully performed '{payload.action}' on {count} messages",
        "count": count,
    }

