import uuid
from datetime import date, datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.blog_posts import BlogPost
from app.models.contact_messages import ContactMessage
from app.models.experiences import Experience
from app.models.media_assets import MediaAsset
from app.models.ml_demos import MLDemo
from app.models.profile import Profile
from app.models.projects import Project
from app.models.site_settings import SiteSettings
from app.models.skill_categories import SkillCategory
from app.models.skills import Skill
from app.models.social_links import SocialLink
from app.models.testimonials import Testimonial


def _serialize_val(val: Any) -> Any:
    if isinstance(val, (datetime, date)):
        return val.isoformat()
    if isinstance(val, uuid.UUID):
        return str(val)
    if isinstance(val, dict):
        return {k: _serialize_val(v) for k, v in val.items()}
    if isinstance(val, list):
        return [_serialize_val(i) for i in val]
    return val


def _model_to_dict(model_instance: Any, exclude_fields: set[str] | None = None) -> dict[str, Any]:
    exclude = exclude_fields or set()
    result: dict[str, Any] = {}
    for column in model_instance.__table__.columns:
        if column.name not in exclude:
            val = getattr(model_instance, column.name)
            result[column.name] = _serialize_val(val)
    return result


async def export_all_data(db: AsyncSession) -> dict[str, Any]:
    """Export all portfolio content tables. Excludes secrets and tokens."""
    data: dict[str, Any] = {
        "exported_at": datetime.now().isoformat(),
        "version": "1.0",
    }

    # Profile
    profile = (await db.execute(select(Profile).where(Profile.id == 1))).scalar_one_or_none()
    data["profile"] = _model_to_dict(profile) if profile else None

    # Settings
    settings = (
        await db.execute(select(SiteSettings).where(SiteSettings.id == 1))
    ).scalar_one_or_none()
    data["site_settings"] = _model_to_dict(settings) if settings else None

    # Social links
    social_links = (await db.execute(select(SocialLink))).scalars().all()
    data["social_links"] = [_model_to_dict(sl) for sl in social_links]

    # Projects
    projects = (await db.execute(select(Project))).scalars().all()
    data["projects"] = [_model_to_dict(p) for p in projects]

    # Skill categories
    skill_categories = (await db.execute(select(SkillCategory))).scalars().all()
    data["skill_categories"] = [_model_to_dict(sc) for sc in skill_categories]

    # Skills
    skills = (await db.execute(select(Skill))).scalars().all()
    data["skills"] = [_model_to_dict(s) for s in skills]

    # Experiences
    experiences = (await db.execute(select(Experience))).scalars().all()
    data["experiences"] = [_model_to_dict(e) for e in experiences]

    # Testimonials
    testimonials = (await db.execute(select(Testimonial))).scalars().all()
    data["testimonials"] = [_model_to_dict(t) for t in testimonials]

    # Blog posts
    posts = (await db.execute(select(BlogPost))).scalars().all()
    data["blog_posts"] = [_model_to_dict(p) for p in posts]

    # ML demos
    demos = (await db.execute(select(MLDemo))).scalars().all()
    data["ml_demos"] = [_model_to_dict(d) for d in demos]

    # Contact messages
    messages = (await db.execute(select(ContactMessage))).scalars().all()
    data["contact_messages"] = [_model_to_dict(m, exclude_fields={"ip_hash"}) for m in messages]

    # Media assets
    media = (await db.execute(select(MediaAsset))).scalars().all()
    data["media_assets"] = [_model_to_dict(m) for m in media]

    return data
