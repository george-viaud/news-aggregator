"""RSS/Atom feed collector using feedparser."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import TYPE_CHECKING

import feedparser

if TYPE_CHECKING:
    from app.models.source import Source

logger = logging.getLogger(__name__)


def _parse_date(entry: feedparser.FeedParserDict) -> datetime | None:
    """Try to extract a timezone-aware published datetime from a feed entry."""
    # feedparser provides published_parsed (struct_time, UTC) when it can parse
    if entry.get("published_parsed"):
        import calendar
        ts = calendar.timegm(entry.published_parsed)
        return datetime.fromtimestamp(ts, tz=timezone.utc)
    # Fall back to raw string
    raw = entry.get("published") or entry.get("updated") or ""
    if raw:
        try:
            dt = parsedate_to_datetime(raw)
            return dt.astimezone(timezone.utc)
        except Exception:
            pass
    return None


def fetch(source: "Source") -> list[dict]:
    """
    Parse an RSS/Atom feed and return a list of normalised article dicts.
    Each dict maps to the Article model columns.
    """
    logger.info("Fetching RSS feed: %s", source.url)
    feed = feedparser.parse(source.url)

    if feed.bozo and not feed.entries:
        logger.warning("Feed parse error for %s: %s", source.url, feed.bozo_exception)
        return []

    articles = []
    for entry in feed.entries:
        url = entry.get("link", "").strip()
        title = entry.get("title", "").strip()
        if not url or not title:
            continue

        description = entry.get("summary") or entry.get("description") or None
        if description:
            # Strip basic HTML tags from description
            import re
            description = re.sub(r"<[^>]+>", "", description).strip() or None

        # Extract image from media:thumbnail or enclosures
        image_url = None
        if entry.get("media_thumbnail"):
            image_url = entry["media_thumbnail"][0].get("url")
        elif entry.get("enclosures"):
            for enc in entry.enclosures:
                if enc.get("type", "").startswith("image/"):
                    image_url = enc.get("href") or enc.get("url")
                    break

        tags = [tag.term for tag in entry.get("tags", []) if tag.get("term")]

        articles.append({
            "source_id": source.id,
            "title": title,
            "url": url,
            "description": description,
            "content": None,
            "published_at": _parse_date(entry),
            "author": entry.get("author"),
            "image_url": image_url,
            "tags": tags or None,
            "raw": dict(entry),
        })

    logger.info("Parsed %d entries from %s", len(articles), source.url)
    return articles
