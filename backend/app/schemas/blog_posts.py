import re
import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.urls import is_valid_url


class BlogPostIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=180)
    slug: str | None = Field(None, max_length=160)
    excerpt: str | None = Field(None, max_length=300)
    content_md: str = Field(..., min_length=1)
    cover_image_url: str | None = None
    tags: list[str] = Field(default_factory=list)
    status: Literal["draft", "published"] = "draft"
    seo_title: str | None = Field(None, max_length=120)
    seo_description: str | None = Field(None, max_length=300)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v: str | None) -> str | None:
        if v is not None and not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", v):
            raise ValueError(
                "Slug must be URL-safe (lowercase letters, numbers, and single hyphens)"
            )
        return v

    @field_validator("cover_image_url")
    @classmethod
    def validate_url(cls, v: str | None) -> str | None:
        if v is not None and not is_valid_url(v):
            raise ValueError("Cover image URL must be a valid http(s):// link")
        return v


class BlogPostOut(BlogPostIn):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    slug: str
    published_at: datetime | None = None
    reading_minutes: int
    created_at: datetime
    updated_at: datetime


class BlogPostCard(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    title: str
    excerpt: str | None = None
    cover_image_url: str | None = None
    tags: list[str]
    published_at: datetime | None = None
    reading_minutes: int


class BlogPublishToggle(BaseModel):
    is_published: bool
