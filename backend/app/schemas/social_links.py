import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.urls import is_valid_url


class SocialLinkBase(BaseModel):
    platform: str = Field(..., max_length=40)
    label: str = Field(..., max_length=60)
    url: str = Field(..., max_length=2048)
    icon_key: str | None = Field(None, max_length=40)
    show_in_hero: bool = True
    show_in_footer: bool = True
    is_visible: bool = True
    sort_order: int | None = None

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        if not is_valid_url(v, allow_mailto=True):
            raise ValueError("URL must be a valid http(s):// or mailto: link")
        return v


class SocialLinkCreate(SocialLinkBase):
    pass


class SocialLinkUpdate(SocialLinkBase):
    pass


class SocialLinkOut(SocialLinkBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
