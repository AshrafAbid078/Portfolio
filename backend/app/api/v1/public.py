from typing import Annotated, Any

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, Request, Response, status
from fastapi.responses import RedirectResponse
from sqlalchemy import func, or_, select
from sqlalchemy.orm import selectinload

from app.api.deps import DBSession
from app.core.config import get_settings
from app.core.rate_limit import limiter
from app.models.blog_posts import BlogPost
from app.models.experiences import Experience
from app.models.ml_demos import MLDemo
from app.models.projects import Project
from app.models.skill_categories import SkillCategory
from app.models.social_links import SocialLink
from app.models.testimonials import Testimonial
from app.schemas.blog_posts import BlogPostCard, BlogPostOut
from app.schemas.common import PaginatedResponse
from app.schemas.contact import ContactIn, ContactOut
from app.schemas.experiences import ExperienceOut
from app.schemas.ml_demos import MLDemoOut
from app.schemas.profile import ProfileOut
from app.schemas.projects import ProjectCard, ProjectOut
from app.schemas.public import (
    PublicHomeResponse,
    PublicSitemapDataResponse,
    PublicSiteResponse,
    SitemapItem,
)
from app.schemas.site_settings import SiteSettingsOut
from app.schemas.skill_categories import SkillCategoryOut
from app.schemas.skills import SkillOut
from app.schemas.social_links import SocialLinkOut
from app.schemas.testimonials import TestimonialOut
from app.services.messages_service import handle_incoming_contact_message
from app.services.profile_service import get_or_create_profile
from app.services.settings_service import get_or_create_settings
from app.services.visibility import compute_sections, get_published_counts

router = APIRouter(prefix="/public", tags=["Public"])

CACHE_HEADER = "public, max-age=60, stale-while-revalidate=300"


def set_cache_headers(response: Response) -> None:
    response.headers["Cache-Control"] = CACHE_HEADER


@router.get("/site", response_model=PublicSiteResponse)
async def get_public_site(db: DBSession, response: Response) -> PublicSiteResponse:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    profile_obj = await get_or_create_profile(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)

    social_stmt = (
        select(SocialLink)
        .where(SocialLink.is_visible.is_(True))
        .order_by(SocialLink.sort_order.asc())
    )
    social_res = await db.execute(social_stmt)
    social_links = list(social_res.scalars().all())

    return PublicSiteResponse(
        settings=SiteSettingsOut.model_validate(settings_obj),
        profile=ProfileOut.model_validate(profile_obj),
        social_links=[SocialLinkOut.model_validate(link) for link in social_links],
        sections=sections,
    )


@router.get("/home", response_model=PublicHomeResponse)
async def get_public_home(db: DBSession, response: Response) -> PublicHomeResponse:
    set_cache_headers(response)

    site_data = await get_public_site(db, response)
    sections = site_data.sections

    # Featured projects (only queried if section is visible)
    featured_projects = None
    if sections.get("projects"):
        stmt = (
            select(Project)
            .where(Project.is_published.is_(True), Project.featured.is_(True))
            .order_by(Project.sort_order.asc(), Project.created_at.desc())
            .limit(6)
        )
        res = await db.execute(stmt)
        projects = list(res.scalars().all())
        featured_projects = [ProjectCard.model_validate(p) for p in projects]

    # Skills (only queried if visible)
    skill_groups = None
    if sections.get("skills"):
        stmt = (
            select(SkillCategory)
            .options(selectinload(SkillCategory.skills))
            .order_by(SkillCategory.sort_order.asc())
        )
        res = await db.execute(stmt)
        categories = list(res.scalars().all())
        skill_groups = []
        for cat in categories:
            visible_skills = [SkillOut.model_validate(s) for s in cat.skills if s.is_visible]
            if visible_skills:
                skill_groups.append(
                    SkillCategoryOut(
                        id=cat.id,
                        name=cat.name,
                        sort_order=cat.sort_order,
                        skills=visible_skills,
                    )
                )

    # Experiences (only queried if visible)
    experiences = None
    if sections.get("experience"):
        stmt = (
            select(Experience)
            .where(Experience.is_visible.is_(True))
            .order_by(Experience.sort_order.asc())
        )
        res = await db.execute(stmt)
        experiences = [ExperienceOut.model_validate(e) for e in res.scalars().all()]

    # Demos (only queried if visible)
    demos = None
    if sections.get("demos"):
        stmt = select(MLDemo).where(MLDemo.is_published.is_(True)).order_by(MLDemo.sort_order.asc())
        res = await db.execute(stmt)
        demos = [MLDemoOut.model_validate(d) for d in res.scalars().all()]

    # Testimonials (only queried if visible)
    testimonials = None
    if sections.get("testimonials"):
        stmt = (
            select(Testimonial)
            .where(Testimonial.is_published.is_(True))
            .order_by(Testimonial.sort_order.asc())
        )
        res = await db.execute(stmt)
        testimonials = [TestimonialOut.model_validate(t) for t in res.scalars().all()]

    # Latest Posts (only queried if visible)
    latest_posts = None
    if sections.get("blog"):
        stmt = (
            select(BlogPost)
            .where(BlogPost.status == "published")
            .order_by(BlogPost.published_at.desc())
            .limit(3)
        )
        res = await db.execute(stmt)
        latest_posts = [BlogPostCard.model_validate(b) for b in res.scalars().all()]

    return PublicHomeResponse(
        site=site_data,
        profile=site_data.profile,
        featured_projects=featured_projects,
        skill_groups=skill_groups,
        experiences=experiences,
        demos=demos,
        testimonials=testimonials,
        latest_posts=latest_posts,
    )


@router.get("/projects", response_model=PaginatedResponse[ProjectCard])
async def get_public_projects(
    db: DBSession,
    response: Response,
    category: Annotated[str | None, Query()] = None,
    featured: Annotated[bool | None, Query()] = None,
    q: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedResponse[ProjectCard]:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)
    if not sections.get("projects"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projects section is currently unavailable",
        )

    stmt = select(Project).where(Project.is_published.is_(True))
    count_stmt = select(func.count(Project.id)).where(Project.is_published.is_(True))

    if category:
        stmt = stmt.where(Project.category == category)
        count_stmt = count_stmt.where(Project.category == category)

    if featured is not None:
        stmt = stmt.where(Project.featured == featured)
        count_stmt = count_stmt.where(Project.featured == featured)

    if q:
        search_filter = or_(
            Project.title.ilike(f"%{q}%"),
            Project.summary.ilike(f"%{q}%"),
        )
        stmt = stmt.where(search_filter)
        count_stmt = count_stmt.where(search_filter)

    total = await db.scalar(count_stmt) or 0
    stmt = stmt.order_by(Project.sort_order.asc(), Project.created_at.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(stmt)
    items = list(result.scalars().all())

    return PaginatedResponse[ProjectCard](
        items=[ProjectCard.model_validate(p) for p in items],
        page=page,
        page_size=page_size,
        total=total,
    )


@router.get("/projects/{slug}", response_model=dict[str, Any])
async def get_public_project_detail(
    slug: str,
    db: DBSession,
    response: Response,
) -> dict[str, Any]:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)
    if not sections.get("projects"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projects section is currently unavailable",
        )

    stmt = select(Project).where(Project.slug == slug, Project.is_published.is_(True))
    res = await db.execute(stmt)
    project = res.scalar_one_or_none()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    # Next / Prev slugs
    prev_stmt = (
        select(Project.slug)
        .where(Project.is_published.is_(True), Project.sort_order < project.sort_order)
        .order_by(Project.sort_order.desc())
        .limit(1)
    )
    next_stmt = (
        select(Project.slug)
        .where(Project.is_published.is_(True), Project.sort_order > project.sort_order)
        .order_by(Project.sort_order.asc())
        .limit(1)
    )
    prev_slug = await db.scalar(prev_stmt)
    next_slug = await db.scalar(next_stmt)

    # Linked demo if published
    linked_demo = None
    if project.demo_id:
        demo_stmt = select(MLDemo).where(
            MLDemo.id == project.demo_id, MLDemo.is_published.is_(True)
        )
        demo_res = await db.execute(demo_stmt)
        demo_item = demo_res.scalar_one_or_none()
        if demo_item:
            linked_demo = MLDemoOut.model_validate(demo_item).model_dump()

    data = ProjectOut.model_validate(project).model_dump()
    data["prev_slug"] = prev_slug
    data["next_slug"] = next_slug
    data["linked_demo"] = linked_demo
    return data


@router.get("/demos", response_model=list[MLDemoOut])
async def get_public_demos(db: DBSession, response: Response) -> list[MLDemoOut]:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)
    if not sections.get("demos"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demos section is currently unavailable",
        )

    stmt = select(MLDemo).where(MLDemo.is_published.is_(True)).order_by(MLDemo.sort_order.asc())
    res = await db.execute(stmt)
    return [MLDemoOut.model_validate(d) for d in res.scalars().all()]


@router.get("/demos/{slug}", response_model=MLDemoOut)
async def get_public_demo_detail(
    slug: str,
    db: DBSession,
    response: Response,
) -> MLDemoOut:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)
    if not sections.get("demos"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demos section is currently unavailable",
        )

    stmt = select(MLDemo).where(MLDemo.slug == slug, MLDemo.is_published.is_(True))
    res = await db.execute(stmt)
    demo = res.scalar_one_or_none()
    if not demo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demo not found",
        )
    return MLDemoOut.model_validate(demo)


@router.get("/blog", response_model=PaginatedResponse[BlogPostCard])
async def get_public_blog_posts(
    db: DBSession,
    response: Response,
    tag: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedResponse[BlogPostCard]:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)
    if not sections.get("blog"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog section is currently unavailable",
        )

    stmt = select(BlogPost).where(BlogPost.status == "published")
    count_stmt = select(func.count(BlogPost.id)).where(BlogPost.status == "published")

    if tag:
        tag_clean = tag.lower().strip()
        stmt = stmt.where(BlogPost.tags.contains([tag_clean]))
        count_stmt = count_stmt.where(BlogPost.tags.contains([tag_clean]))

    total = await db.scalar(count_stmt) or 0
    stmt = stmt.order_by(BlogPost.published_at.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(stmt)
    items = list(result.scalars().all())

    return PaginatedResponse[BlogPostCard](
        items=[BlogPostCard.model_validate(p) for p in items],
        page=page,
        page_size=page_size,
        total=total,
    )


@router.get("/blog/{slug}", response_model=BlogPostOut)
async def get_public_blog_detail(
    slug: str,
    db: DBSession,
    response: Response,
) -> BlogPostOut:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)
    if not sections.get("blog"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog section is currently unavailable",
        )

    stmt = select(BlogPost).where(BlogPost.slug == slug, BlogPost.status == "published")
    res = await db.execute(stmt)
    post = res.scalar_one_or_none()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog post not found",
        )
    return BlogPostOut.model_validate(post)


@router.get("/testimonials", response_model=list[TestimonialOut])
async def get_public_testimonials(db: DBSession, response: Response) -> list[TestimonialOut]:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)
    if not sections.get("testimonials"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Testimonials section is currently unavailable",
        )

    stmt = (
        select(Testimonial)
        .where(Testimonial.is_published.is_(True))
        .order_by(Testimonial.sort_order.asc())
    )
    res = await db.execute(stmt)
    return [TestimonialOut.model_validate(t) for t in res.scalars().all()]


@router.get("/resume")
async def get_public_resume(db: DBSession) -> RedirectResponse:
    profile = await get_or_create_profile(db)
    if not profile.resume_url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )
    return RedirectResponse(url=profile.resume_url, status_code=status.HTTP_302_FOUND)


@router.get("/sitemap-data", response_model=PublicSitemapDataResponse)
async def get_public_sitemap_data(db: DBSession, response: Response) -> PublicSitemapDataResponse:
    set_cache_headers(response)

    settings_obj = await get_or_create_settings(db)
    counts = await get_published_counts(db)
    sections = compute_sections(settings_obj, counts)

    # Published projects
    proj_stmt = (
        select(Project.slug, Project.updated_at)
        .where(Project.is_published.is_(True))
        .order_by(Project.updated_at.desc())
    )
    proj_res = await db.execute(proj_stmt)
    projects = [SitemapItem(slug=r[0], updated_at=r[1]) for r in proj_res.all()]

    # Published blog posts
    post_stmt = (
        select(BlogPost.slug, BlogPost.updated_at)
        .where(BlogPost.status == "published")
        .order_by(BlogPost.updated_at.desc())
    )
    post_res = await db.execute(post_stmt)
    posts = [SitemapItem(slug=r[0], updated_at=r[1]) for r in post_res.all()]

    # Published demos
    demo_stmt = (
        select(MLDemo.slug, MLDemo.updated_at)
        .where(MLDemo.is_published.is_(True))
        .order_by(MLDemo.updated_at.desc())
    )
    demo_res = await db.execute(demo_stmt)
    demos = [SitemapItem(slug=r[0], updated_at=r[1]) for r in demo_res.all()]

    return PublicSitemapDataResponse(
        projects=projects,
        posts=posts,
        demos=demos,
        sections=sections,
    )


@router.post("/contact", response_model=ContactOut, status_code=status.HTTP_201_CREATED)
@limiter.limit(get_settings().RATE_LIMIT_CONTACT)
async def submit_contact(
    request: Request,
    response: Response,  # noqa: ARG001
    payload: ContactIn,
    db: DBSession,
    background_tasks: BackgroundTasks,
) -> ContactOut:
    client_ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    await handle_incoming_contact_message(
        db=db,
        payload=payload,
        client_ip=client_ip,
        user_agent=user_agent,
        background_tasks=background_tasks,
    )
    return ContactOut(message="Message sent successfully")
