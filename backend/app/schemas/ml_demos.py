import re
import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.urls import is_valid_url


class MLDemoIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=140)
    slug: str | None = Field(None, max_length=120)
    description: str | None = None
    provider: Literal["huggingface_space", "streamlit", "gradio", "iframe", "external_link"]
    embed_url: str | None = None
    external_url: str | None = None
    source_url: str | None = None
    thumbnail_url: str | None = None
    tags: list[str] = Field(default_factory=list)
    is_published: bool = False

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v: str | None) -> str | None:
        if v is not None and not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", v):
            raise ValueError(
                "Slug must be URL-safe (lowercase letters, numbers, and single hyphens)"
            )
        return v

    @field_validator("external_url", "source_url", "thumbnail_url")
    @classmethod
    def validate_urls(cls, v: str | None) -> str | None:
        if v is not None and not is_valid_url(v):
            raise ValueError("URL must be a valid http(s):// link")
        return v


class MLDemoOut(MLDemoIn):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    slug: str
    sort_order: int
    created_at: datetime
    updated_at: datetime
