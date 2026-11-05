import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response, status

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.schemas.common import PaginatedResponse, PublishToggle, ReorderRequest
from app.schemas.projects import ProjectIn, ProjectOut
from app.services.projects_service import (
    create_project,
    delete_project,
    get_project,
    list_admin_projects,
    reorder_projects,
    set_project_publish,
    update_project,
)

router = APIRouter(prefix="/projects", tags=["Admin Projects"])


@router.get("", response_model=PaginatedResponse[ProjectOut])
async def get_all_projects(
    _admin: CurrentAdmin,
    db: DBSession,
    q: Annotated[str | None, Query()] = None,
    category: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedResponse[ProjectOut]:
    items, total = await list_admin_projects(
        db, q=q, category=category, page=page, page_size=page_size
    )
    return PaginatedResponse[ProjectOut](
        items=[ProjectOut.model_validate(p) for p in items],
        page=page,
        page_size=page_size,
        total=total,
    )


@router.post(
    "",
    response_model=ProjectOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def add_project(
    payload: ProjectIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ProjectOut:
    project = await create_project(db, payload)
    return ProjectOut.model_validate(project)


@router.put(
    "/reorder",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def reorder_all_projects(
    payload: ReorderRequest,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await reorder_projects(db, payload.ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{project_id}", response_model=ProjectOut)
async def get_single_project(
    project_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ProjectOut:
    project = await get_project(db, project_id)
    return ProjectOut.model_validate(project)


@router.put(
    "/{project_id}",
    response_model=ProjectOut,
    dependencies=[Depends(verify_csrf)],
)
async def edit_project(
    project_id: uuid.UUID,
    payload: ProjectIn,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ProjectOut:
    project = await update_project(db, project_id, payload)
    return ProjectOut.model_validate(project)


@router.patch(
    "/{project_id}/publish",
    response_model=ProjectOut,
    dependencies=[Depends(verify_csrf)],
)
async def toggle_project_publish(
    project_id: uuid.UUID,
    payload: PublishToggle,
    _admin: CurrentAdmin,
    db: DBSession,
) -> ProjectOut:
    project = await set_project_publish(db, project_id, payload.is_published)
    return ProjectOut.model_validate(project)


@router.delete(
    "/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(verify_csrf)],
)
async def remove_project(
    project_id: uuid.UUID,
    _admin: CurrentAdmin,
    db: DBSession,
) -> Response:
    await delete_project(db, project_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
