import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.projects import Project
from app.schemas.projects import ProjectIn
from app.services.revalidate import revalidate
from app.utils.slug import generate_unique_slug


async def list_admin_projects(
    db: AsyncSession,
    q: str | None = None,
    category: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[Project], int]:
    stmt = select(Project)
    count_stmt = select(func.count(Project.id))

    if q:
        search_filter = or_(
            Project.title.ilike(f"%{q}%"),
            Project.summary.ilike(f"%{q}%"),
        )
        stmt = stmt.where(search_filter)
        count_stmt = count_stmt.where(search_filter)

    if category:
        stmt = stmt.where(Project.category == category)
        count_stmt = count_stmt.where(Project.category == category)

    total = await db.scalar(count_stmt) or 0
    stmt = stmt.order_by(Project.sort_order.asc(), Project.created_at.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(stmt)
    return list(result.scalars().all()), total


async def get_project(db: AsyncSession, project_id: uuid.UUID) -> Project:
    stmt = select(Project).where(Project.id == project_id)
    res = await db.execute(stmt)
    project = res.scalar_one_or_none()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    return project


async def create_project(db: AsyncSession, payload: ProjectIn) -> Project:
    project_dict = payload.model_dump()
    raw_slug = project_dict.pop("slug", None) or payload.title
    unique_slug = await generate_unique_slug(db, Project, raw_slug)

    max_sort = await db.scalar(select(func.coalesce(func.max(Project.sort_order), -1)))
    project = Project(
        **project_dict,
        slug=unique_slug,
        sort_order=(max_sort or -1) + 1,
    )
    db.add(project)
    await db.commit()
    await db.refresh(project)

    await revalidate(
        tags=["projects", f"project:{project.slug}", "home"],
        paths=["/projects", f"/projects/{project.slug}", "/sitemap.xml"],
    )
    return project


async def update_project(db: AsyncSession, project_id: uuid.UUID, payload: ProjectIn) -> Project:
    project = await get_project(db, project_id)
    old_slug = project.slug

    project_dict = payload.model_dump(exclude_unset=True)
    if "slug" in project_dict and project_dict["slug"]:
        new_slug = await generate_unique_slug(
            db, Project, project_dict["slug"], exclude_id=project.id
        )
        project_dict["slug"] = new_slug

    for key, value in project_dict.items():
        setattr(project, key, value)

    await db.commit()
    await db.refresh(project)

    paths = ["/projects", f"/projects/{project.slug}", "/sitemap.xml"]
    tags = ["projects", f"project:{project.slug}", "home"]
    if old_slug != project.slug:
        tags.append(f"project:{old_slug}")
        paths.append(f"/projects/{old_slug}")

    await revalidate(tags=tags, paths=paths)
    return project


async def set_project_publish(
    db: AsyncSession, project_id: uuid.UUID, is_published: bool
) -> Project:
    project = await get_project(db, project_id)
    project.is_published = is_published
    await db.commit()
    await db.refresh(project)

    await revalidate(
        tags=["projects", f"project:{project.slug}", "home"],
        paths=["/projects", f"/projects/{project.slug}", "/sitemap.xml"],
    )
    return project


async def delete_project(db: AsyncSession, project_id: uuid.UUID) -> None:
    project = await get_project(db, project_id)
    slug = project.slug
    await db.delete(project)
    await db.commit()

    await revalidate(
        tags=["projects", f"project:{slug}", "home"],
        paths=["/projects", f"/projects/{slug}", "/sitemap.xml"],
    )


async def reorder_projects(db: AsyncSession, ids: list[uuid.UUID]) -> None:
    for idx, pid in enumerate(ids):
        stmt = select(Project).where(Project.id == pid)
        res = await db.execute(stmt)
        item = res.scalar_one_or_none()
        if item:
            item.sort_order = idx
    await db.commit()
    await revalidate(tags=["projects", "home"], paths=["/projects", "/"])
