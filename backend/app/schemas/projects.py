import re
import uuid
from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.urls import is_valid_url


class ProjectMetric(BaseModel):
    label: str = Field(..., max_length=60)
    value: str = Field(..., max_length=60)
    note: str | None = Field(None, max_length=120)


class ProjectGalleryItem(BaseModel):
    url: str = Field(..., max_length=2048)
    alt: str = Field(..., max_length=120)

    @field_validator("url")
    @classmethod
    def validate_gallery_url(cls, v: str) -> str:
        if not is_valid_url(v):
            raise ValueError("Gallery item URL must be http(s)://")
        return v


class ProjectIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=140)
    slug: str | None = Field(None, max_length=120)
    summary: str = Field(..., min_length=1, max_length=200)
    description_md: str | None = None
    category: Literal["web", "fullstack", "ml", "dl", "other"]
    status: Literal["live", "in_progress", "archived"] = "live"
    role: str | None = Field(None, max_length=120)
    tech_stack: list[str] = Field(default_factory=list, max_length=20)
    highlights: list[str] = Field(default_factory=list)
    metrics: list[ProjectMetric] = Field(default_factory=list, max_length=8)
    cover_image_url: str | None = None
    gallery: list[ProjectGalleryItem] = Field(default_factory=list, max_length=12)
    live_url: str | None = None
    repo_url: str | None = None
    demo_id: uuid.UUID | None = None
    featured: bool = False
    is_published: bool = False
    started_on: date | None = None
    ended_on: date | None = None

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v: str | None) -> str | None:
        if v is not None and not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", v):
            raise ValueError(
                "Slug must be URL-safe (lowercase letters, numbers, and single hyphens)"
            )
        return v

    @field_validator("cover_image_url", "live_url", "repo_url")
    @classmethod
    def validate_optional_urls(cls, v: str | None) -> str | None:
        if v is not None and not is_valid_url(v):
            raise ValueError("URL must be http(s):// and under 2048 chars")
        return v


class ProjectOut(ProjectIn):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    slug: str
    sort_order: int
    link_status: dict[str, Any] | None = None
    created_at: datetime
    updated_at: datetime


class ProjectCard(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    title: str
    summary: str
    category: str
    status: str
    tech_stack: list[str]
    cover_image_url: str | None = None
    live_url: str | None = None
    repo_url: str | None = None
    featured: bool
