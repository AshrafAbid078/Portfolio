from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends, Response
from fastapi.responses import JSONResponse
from sqlalchemy import func, select

from app.api.deps import CurrentAdmin, DBSession, verify_csrf
from app.models.blog_posts import BlogPost
from app.models.contact_messages import ContactMessage
from app.models.experiences import Experience
from app.models.ml_demos import MLDemo
from app.models.projects import Project
from app.models.skills import Skill
from app.models.testimonials import Testimonial
from app.services.export import export_all_data
from app.services.linkcheck import run_link_checker
from app.services.revalidate import revalidate

router = APIRouter(prefix="", tags=["admin-tools"])


@router.post(
    "/tools/check-links",
    dependencies=[Depends(verify_csrf)],
)
async def check_links(
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> dict[str, Any]:
    return await run_link_checker(db)


@router.get("/tools/export")
async def export_data(
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> Response:
    data = await export_all_data(db)
    today = datetime.now(UTC).strftime("%Y-%m-%d")
    filename = f"portfolio-export-{today}.json"

    return JSONResponse(
        content=data,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post(
    "/tools/revalidate-all",
    dependencies=[Depends(verify_csrf)],
)
async def trigger_revalidate_all(
    current_admin: CurrentAdmin,  # noqa: ARG001
) -> dict[str, Any]:
    all_tags = ["site", "home", "projects", "blog", "demos"]
    all_paths = ["/", "/projects", "/blog", "/demos", "/resume", "/sitemap.xml", "/rss.xml"]
    success = await revalidate(tags=all_tags, paths=all_paths)
    return {
        "success": success,
        "tags": all_tags,
        "paths": all_paths,
        "revalidated_at": datetime.now(UTC).isoformat(),
    }


@router.get("/dashboard")
async def get_dashboard_summary(
    current_admin: CurrentAdmin,  # noqa: ARG001
    db: DBSession,
) -> dict[str, Any]:
    # Counts
    total_projects = await db.scalar(select(func.count()).select_from(Project)) or 0
    published_projects = (
        await db.scalar(
            select(func.count()).select_from(Project).where(Project.is_published.is_(True))
        )
        or 0
    )

    total_posts = await db.scalar(select(func.count()).select_from(BlogPost)) or 0
    published_posts = (
        await db.scalar(
            select(func.count()).select_from(BlogPost).where(BlogPost.status == "published")
        )
        or 0
    )

    total_demos = await db.scalar(select(func.count()).select_from(MLDemo)) or 0
    published_demos = (
        await db.scalar(
            select(func.count()).select_from(MLDemo).where(MLDemo.is_published.is_(True))
        )
        or 0
    )

    total_testimonials = await db.scalar(select(func.count()).select_from(Testimonial)) or 0
    total_skills = await db.scalar(select(func.count()).select_from(Skill)) or 0
    total_experiences = await db.scalar(select(func.count()).select_from(Experience)) or 0

    # Unread messages
    unread_messages = (
        await db.scalar(
            select(func.count()).select_from(ContactMessage).where(ContactMessage.status == "new")
        )
        or 0
    )

    # Broken links calculation from link_status
    proj_res = await db.execute(select(Project.link_status))
    broken_links = 0
    for row in proj_res.all():
        status_map = row[0] or {}
        for link_info in status_map.values():
            if isinstance(link_info, dict) and not link_info.get("ok", True):
                broken_links += 1

    return {
        "counts": {
            "projects": {"total": total_projects, "published": published_projects},
            "blog_posts": {"total": total_posts, "published": published_posts},
            "demos": {"total": total_demos, "published": published_demos},
            "testimonials": total_testimonials,
            "skills": total_skills,
            "experiences": total_experiences,
        },
        "unread_messages": unread_messages,
        "broken_links": broken_links,
    }
