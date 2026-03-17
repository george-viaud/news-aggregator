"""NewsData.io API collector."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import TYPE_CHECKING

import httpx

from app.config import settings

if TYPE_CHECKING:
    from app.models.source import Source

logger = logging.getLogger(__name__)

NEWSDATA_API_URL = "https://newsdata.io/api/1/latest"


def fetch(source: "Source") -> list[dict]:
    """Fetch latest news from NewsData.io."""
    if not settings.newsdata_api_key:
        logger.warning("NEWSDATA_API_KEY not set — skipping NewsData collector")
        return []

    params = {
        "apikey": settings.newsdata_api_key,
        "language": "en",
        "size": 10,
    }
    try:
        resp = httpx.get(NEWSDATA_API_URL, params=params, timeout=30)
        resp.raise_for_status()
    except httpx.HTTPError as exc:
        logger.error("NewsData API error: %s", exc)
        return []

    data = resp.json()
    if data.get("status") != "success":
        logger.error("NewsData API returned status: %s", data.get("status"))
        return []

    articles = []
    for item in data.get("results", []):
        published_at = None
        raw_date = item.get("pubDate")
        if raw_date:
            try:
                published_at = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
                if published_at.tzinfo is None:
                    published_at = published_at.replace(tzinfo=timezone.utc)
            except ValueError:
                pass

        articles.append({
            "source_id": source.id,
            "title": (item.get("title") or "").strip(),
            "url": (item.get("link") or "").strip(),
            "description": item.get("description"),
            "content": item.get("content"),
            "published_at": published_at,
            "author": ", ".join(item.get("creator") or []) or None,
            "image_url": item.get("image_url"),
            "tags": item.get("category") or None,
            "raw": item,
        })

    # Filter out entries without URL or title
    valid = [a for a in articles if a["url"] and a["title"]]
    logger.info("Fetched %d articles from NewsData.io", len(valid))
    return valid
