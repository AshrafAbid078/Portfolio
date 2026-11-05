import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ContactIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr = Field(..., max_length=255)
    subject: str | None = Field(None, max_length=160)
    message: str = Field(..., min_length=1, max_length=5000)
    turnstile_token: str = Field(..., min_length=1)
    honeypot: str | None = Field(None, max_length=100)


class ContactOut(BaseModel):
    message: str


class ContactMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    email: str
    subject: str | None = None
    message: str
    status: str
    ip_hash: str | None = None
    user_agent: str | None = None
    notified_at: datetime | None = None
    created_at: datetime


class MessageStatusUpdate(BaseModel):
    status: Literal["new", "read", "archived", "spam"]


class BulkMessageAction(BaseModel):
    ids: list[uuid.UUID] = Field(..., min_length=1)
    action: Literal["archive", "delete", "spam", "read"]

