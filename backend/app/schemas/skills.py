import uuid

from pydantic import BaseModel, ConfigDict, Field


class SkillIn(BaseModel):
    category_id: uuid.UUID
    name: str = Field(..., min_length=1, max_length=60)
    icon_key: str | None = Field(None, max_length=40)
    level: int | None = Field(None, ge=1, le=5)
    is_visible: bool = True


class SkillOut(SkillIn):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sort_order: int


class SkillReorderRequest(BaseModel):
    category_id: uuid.UUID
    ids: list[uuid.UUID] = Field(..., min_length=1)
