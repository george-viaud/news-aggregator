import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel


class ArticleRead(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    source_id: uuid.UUID
    source_name: str | None = None
    title: str
    url: str
    description: str | None
    published_at: datetime | None
    author: str | None
    image_url: str | None
    tags: list[str] | None
    created_at: datetime


class ArticleReadDetail(ArticleRead):
    content: str | None
    raw: dict[str, Any] | None


class ArticlePage(BaseModel):
    items: list[ArticleRead]
    total: int
    page: int
    page_size: int
    pages: int
