import uuid

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.skills import SkillOut


class SkillCategoryIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=60)


class SkillCategoryOut(SkillCategoryIn):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sort_order: int
    skills: list[SkillOut] = Field(default_factory=list)
