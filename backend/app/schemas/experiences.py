import uuid
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.urls import is_valid_url


class ExperienceIn(BaseModel):
    kind: Literal["work", "education", "certification", "achievement"]
    title: str = Field(..., min_length=1, max_length=140)
    organization: str = Field(..., min_length=1, max_length=140)
    location: str | None = Field(None, max_length=120)
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool = False
    summary_md: str | None = None
    bullets: list[str] = Field(default_factory=list)
    tech: list[str] = Field(default_factory=list)
    url: str | None = None
    is_visible: bool = True

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str | None) -> str | None:
        if v is not None and not is_valid_url(v):
            raise ValueError("URL must be a valid http(s):// link")
        return v


class ExperienceOut(ExperienceIn):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sort_order: int
