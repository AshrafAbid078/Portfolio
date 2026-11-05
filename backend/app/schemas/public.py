from datetime import datetime

from pydantic import BaseModel

from app.schemas.blog_posts import BlogPostCard
from app.schemas.experiences import ExperienceOut
from app.schemas.ml_demos import MLDemoOut
from app.schemas.profile import ProfileOut
from app.schemas.projects import ProjectCard
from app.schemas.site_settings import SiteSettingsOut
from app.schemas.skill_categories import SkillCategoryOut
from app.schemas.social_links import SocialLinkOut
from app.schemas.testimonials import TestimonialOut


class PublicSiteResponse(BaseModel):
    settings: SiteSettingsOut
    profile: ProfileOut
    social_links: list[SocialLinkOut]
    sections: dict[str, bool]


class PublicHomeResponse(BaseModel):
    site: PublicSiteResponse
    profile: ProfileOut
    featured_projects: list[ProjectCard] | None = None
    skill_groups: list[SkillCategoryOut] | None = None
    experiences: list[ExperienceOut] | None = None
    demos: list[MLDemoOut] | None = None
    testimonials: list[TestimonialOut] | None = None
    latest_posts: list[BlogPostCard] | None = None


class SitemapItem(BaseModel):
    slug: str
    updated_at: datetime


class PublicSitemapDataResponse(BaseModel):
    projects: list[SitemapItem]
    posts: list[SitemapItem]
    demos: list[SitemapItem]
    sections: dict[str, bool]
