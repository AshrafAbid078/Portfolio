from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SectionFlags(BaseModel):
    projects: bool = True
    skills: bool = True
    experience: bool = True
    demos: bool = True
    testimonials: bool = True
    blog: bool = True
    contact: bool = True


class SiteSettingsBase(BaseModel):
    site_title: str = Field(..., max_length=120)
    site_description: str = Field(..., max_length=300)
    og_image_url: str | None = None
    default_theme: Literal["system", "light", "dark"] = "system"
    section_flags: SectionFlags = Field(default_factory=SectionFlags)
    contact_enabled: bool = True
    contact_notify_email: EmailStr | None = None
    allowed_embed_hosts: list[str] = Field(default_factory=list)
    footer_text: str | None = Field(None, max_length=200)


class SiteSettingsUpdate(SiteSettingsBase):
    pass


class SiteSettingsOut(SiteSettingsBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    updated_at: datetime
