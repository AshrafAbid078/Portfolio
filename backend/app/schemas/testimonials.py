import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.urls import is_valid_url


class TestimonialIn(BaseModel):
    author_name: str = Field(..., min_length=1, max_length=120)
    author_title: str | None = Field(None, max_length=140)
    company: str | None = Field(None, max_length=140)
    quote: str = Field(..., min_length=1)
    avatar_url: str | None = None
    source_url: str | None = None
    is_published: bool = False

    @field_validator("avatar_url", "source_url")
    @classmethod
    def validate_urls(cls, v: str | None) -> str | None:
        if v is not None and not is_valid_url(v):
            raise ValueError("URL must be a valid http(s):// link")
        return v


class TestimonialOut(TestimonialIn):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sort_order: int
    created_at: datetime
    updated_at: datetime
