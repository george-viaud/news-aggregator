import math
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.article import Article
from app.models.source import Source
from app.schemas.article import ArticlePage, ArticleRead, ArticleReadDetail

router = APIRouter(prefix="/api/articles", tags=["articles"])


def _article_to_read(article: Article, source_name: str | None = None) -> ArticleRead:
    data = ArticleRead.model_validate(article)
    data.source_name = source_name or (article.source.name if article.source else None)
    return data


@router.get("", response_model=ArticlePage)
def list_articles(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    source_id: uuid.UUID | None = Query(None),
    tag: str | None = Query(None),
    from_date: datetime | None = Query(None),
    to_date: datetime | None = Query(None),
    db: Session = Depends(get_db),
):
    q = select(Article).join(Source, isouter=True).order_by(Article.published_at.desc().nullslast())

    if source_id:
        q = q.where(Article.source_id == source_id)
    if tag:
        q = q.where(Article.tags.any(tag))
    if from_date:
        q = q.where(Article.published_at >= from_date)
    if to_date:
        q = q.where(Article.published_at <= to_date)

    total = db.scalar(select(func.count()).select_from(q.subquery()))
    items = db.scalars(q.offset((page - 1) * page_size).limit(page_size)).all()

    return ArticlePage(
        items=[_article_to_read(a) for a in items],
        total=total or 0,
        page=page,
        page_size=page_size,
        pages=max(1, math.ceil((total or 0) / page_size)),
    )


@router.get("/search", response_model=ArticlePage)
def search_articles(
    q: str = Query(..., min_length=1),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    pattern = f"%{q}%"
    query = (
        select(Article)
        .join(Source, isouter=True)
        .where(
            or_(
                Article.title.ilike(pattern),
                Article.description.ilike(pattern),
                Article.content.ilike(pattern),
            )
        )
        .order_by(Article.published_at.desc().nullslast())
    )

    total = db.scalar(select(func.count()).select_from(query.subquery()))
    items = db.scalars(query.offset((page - 1) * page_size).limit(page_size)).all()

    return ArticlePage(
        items=[_article_to_read(a) for a in items],
        total=total or 0,
        page=page,
        page_size=page_size,
        pages=max(1, math.ceil((total or 0) / page_size)),
    )


@router.get("/{article_id}", response_model=ArticleReadDetail)
def get_article(article_id: uuid.UUID, db: Session = Depends(get_db)):
    article = db.scalar(select(Article).join(Source, isouter=True).where(Article.id == article_id))
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    result = ArticleReadDetail.model_validate(article)
    result.source_name = article.source.name if article.source else None
    return result
