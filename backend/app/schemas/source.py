import uuid
from datetime import datetime

from pydantic import BaseModel, HttpUrl

from app.models.source import SourceType


class SourceCreate(BaseModel):
    name: str
    url: str
    type: SourceType = SourceType.rss


class SourceUpdate(BaseModel):
    name: str | None = None
    url: str | None = None
    enabled: bool | None = None


class SourceRead(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    name: str
    url: str
    type: SourceType
    enabled: bool
    last_fetched: datetime | None
    created_at: datetime
