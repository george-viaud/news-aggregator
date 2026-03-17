"""APScheduler setup and fetch orchestration."""

from __future__ import annotations

import logging
from datetime import datetime, timezone

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.config import settings
from app.database import SessionLocal
from app.models.article import Article
from app.models.source import Source, SourceType

logger = logging.getLogger(__name__)

_scheduler: BackgroundScheduler | None = None

DEFAULT_SOURCES = [
    {"name": "BBC News", "url": "https://feeds.bbci.co.uk/news/rss.xml", "type": SourceType.rss},
    {"name": "BBC World", "url": "https://feeds.bbci.co.uk/news/world/rss.xml", "type": SourceType.rss},
    {"name": "NPR World", "url": "https://feeds.npr.org/1004/rss.xml", "type": SourceType.rss},
    {"name": "The Guardian World RSS", "url": "https://www.theguardian.com/world/rss", "type": SourceType.rss},
    {"name": "Al Jazeera", "url": "https://www.aljazeera.com/xml/rss/all.xml", "type": SourceType.rss},
    {"name": "Hacker News", "url": "https://news.ycombinator.com/rss", "type": SourceType.rss},
    {"name": "The Guardian API", "url": "https://content.guardianapis.com/search", "type": SourceType.guardian},
]


def seed_sources(db: Session) -> None:
    """Insert default sources if the table is empty."""
    count = db.scalar(select(Source).limit(1))
    if count is not None:
        return
    for s in DEFAULT_SOURCES:
        existing = db.scalar(select(Source).where(Source.url == s["url"]))
        if not existing:
            db.add(Source(**s))
    db.commit()
    logger.info("Seeded %d default sources", len(DEFAULT_SOURCES))


def fetch_source(source: Source, db: Session) -> int:
    """Fetch articles for a single source and upsert into the DB. Returns count of new articles."""
    from app.collector import guardian, newsdata, rss

    fetcher = {
        SourceType.rss: rss.fetch,
        SourceType.guardian: guardian.fetch,
        SourceType.newsdata: newsdata.fetch,
    }.get(source.type)

    if fetcher is None:
        logger.warning("No fetcher for source type %s", source.type)
        return 0

    try:
        raw_articles = fetcher(source)
    except Exception:
        logger.exception("Error fetching source %s", source.name)
        return 0

    from app.collector.content import fetch_content

    added = 0
    new_ids = []
    for data in raw_articles:
        if not data.get("url") or not data.get("title"):
            continue
        # Upsert: skip on URL conflict
        stmt = (
            insert(Article)
            .values(**data)
            .on_conflict_do_nothing(index_elements=["url"])
            .returning(Article.id)
        )
        result = db.execute(stmt)
        row = result.fetchone()
        if row:
            new_ids.append((row[0], data["url"]))
            added += 1

    db.commit()

    # Fetch full content for newly inserted articles that don't already have it
    for article_id, url in new_ids:
        article = db.get(Article, article_id)
        if article and not article.content:
            article.content = fetch_content(url)
    db.commit()

    # Update last_fetched
    source.last_fetched = datetime.now(timezone.utc)
    db.commit()

    logger.info("Source %r: added %d new articles", source.name, added)
    return added


def _fetch_all() -> None:
    """Scheduled job: fetch all enabled sources."""
    db = SessionLocal()
    try:
        sources = db.scalars(select(Source).where(Source.enabled == True)).all()
        for source in sources:
            fetch_source(source, db)
    finally:
        db.close()


def start_scheduler() -> None:
    global _scheduler
    if _scheduler and _scheduler.running:
        return

    # Seed sources on first start
    db = SessionLocal()
    try:
        seed_sources(db)
    finally:
        db.close()

    interval = settings.fetch_interval_minutes
    _scheduler = BackgroundScheduler()
    _scheduler.add_job(
        _fetch_all,
        trigger="interval",
        minutes=interval,
        id="fetch_all",
        replace_existing=True,
        next_run_time=datetime.now(timezone.utc),  # Run immediately on startup
    )
    _scheduler.start()
    logger.info("Scheduler started — fetching every %d minutes", interval)


def stop_scheduler() -> None:
    global _scheduler
    if _scheduler and _scheduler.running:
        _scheduler.shutdown(wait=False)
        logger.info("Scheduler stopped")
