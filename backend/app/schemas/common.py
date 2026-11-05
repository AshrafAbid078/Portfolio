import uuid

from pydantic import BaseModel, Field


class PaginatedResponse[T](BaseModel):
    items: list[T]
    page: int
    page_size: int
    total: int


class ReorderRequest(BaseModel):
    ids: list[uuid.UUID] = Field(..., min_length=1)


class MessageResponse(BaseModel):
    message: str


class PublishToggle(BaseModel):
    is_published: bool
