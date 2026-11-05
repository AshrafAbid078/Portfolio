from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.blog_posts import BlogPost
from app.models.experiences import Experience
from app.models.ml_demos import MLDemo
from app.models.projects import Project
from app.models.site_settings import SiteSettings
from app.models.skills import Skill
from app.models.testimonials import Testimonial


def compute_sections(settings: SiteSettings, counts: dict[str, int]) -> dict[str, bool]:
    """Compute the visibility of public sections according to rule PUB-17."""
    flags = settings.section_flags or {}

    projects_flag = flags.get("projects", True)
    skills_flag = flags.get("skills", True)
    experience_flag = flags.get("experience", True)
    demos_flag = flags.get("demos", True)
    testimonials_flag = flags.get("testimonials", True)
    blog_flag = flags.get("blog", True)
    contact_flag = flags.get("contact", True)

    return {
        "projects": bool(projects_flag and counts.get("projects", 0) >= 1),
        "skills": bool(skills_flag and counts.get("skills", 0) >= 1),
        "experience": bool(experience_flag and counts.get("experience", 0) >= 1),
        "demos": bool(demos_flag and counts.get("demos", 0) >= 1),
        "testimonials": bool(testimonials_flag and counts.get("testimonials", 0) >= 1),
        "blog": bool(blog_flag and counts.get("blog", 0) >= 1),
        "contact": bool(contact_flag and settings.contact_enabled),
    }


async def get_published_counts(db: AsyncSession) -> dict[str, int]:
    """Query counts of published/visible items for section computation."""
    projects_cnt = await db.scalar(
        select(func.count(Project.id)).where(Project.is_published.is_(True))
    )
    skills_cnt = await db.scalar(select(func.count(Skill.id)).where(Skill.is_visible.is_(True)))
    experiences_cnt = await db.scalar(
        select(func.count(Experience.id)).where(Experience.is_visible.is_(True))
    )
    demos_cnt = await db.scalar(select(func.count(MLDemo.id)).where(MLDemo.is_published.is_(True)))
    testimonials_cnt = await db.scalar(
        select(func.count(Testimonial.id)).where(Testimonial.is_published.is_(True))
    )
    posts_cnt = await db.scalar(
        select(func.count(BlogPost.id)).where(BlogPost.status == "published")
    )

    return {
        "projects": projects_cnt or 0,
        "skills": skills_cnt or 0,
        "experience": experiences_cnt or 0,
        "demos": demos_cnt or 0,
        "testimonials": testimonials_cnt or 0,
        "blog": posts_cnt or 0,
    }
