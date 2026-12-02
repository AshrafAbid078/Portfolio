from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class QuickFact(BaseModel):
    label: str = Field(..., max_length=60)
    value: str = Field(..., max_length=120)


class ProfileBase(BaseModel):
    full_name: str = Field(..., max_length=120)
    headline: str = Field(..., max_length=160)
    tagline: str | None = Field(None, max_length=280)
    short_bio: str | None = None
    about_title: str | None = Field(None, max_length=120)
    about_intro: str | None = Field(None, max_length=280)
    about_md: str | None = None
    location: str | None = Field(None, max_length=120)
    public_email: EmailStr | None = None
    avatar_url: str | None = None
    availability: Literal["open_to_work", "freelance", "not_available"] = "open_to_work"
    availability_note: str | None = Field(None, max_length=160)
    started_career_on: date | None = None
    quick_facts: list[QuickFact] = Field(default_factory=list)


class ProfileUpdate(ProfileBase):
    pass


class ProfileOut(ProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    resume_url: str | None = None
    resume_public_id: str | None = None
    resume_updated_at: datetime | None = None
    updated_at: datetime
