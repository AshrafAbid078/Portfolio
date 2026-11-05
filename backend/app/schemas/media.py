import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MediaAssetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    kind: str
    public_id: str
    url: str
    mime: str
    bytes: int
    width: int | None = None
    height: int | None = None
    alt: str | None = None
    created_at: datetime

