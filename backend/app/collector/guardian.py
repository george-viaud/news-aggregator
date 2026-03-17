"""The Guardian Open Platform API collector."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import TYPE_CHECKING

import httpx

from app.config import settings

if TYPE_CHECKING:
    from app.models.source import Source

logger = logging.getLogger(__name__)

GUARDIAN_API_URL = "https://content.guardianapis.com/search"
SECTIONS = ["world", "technology", "science", "environment"]


def fetch(source: "Source") -> list[dict]:
    """Fetch recent articles from The Guardian API."""
    if not settings.guardian_api_key:
        logger.warning("GUARDIAN_API_KEY not set — skipping Guardian collector")
        return []

    articles = []
    for section in SECTIONS:
        articles.extend(_fetch_section(source, section))

    # Deduplicate by URL within this batch
    seen: set[str] = set()
    unique = []
    for a in articles:
        if a["url"] not in seen:
            seen.add(a["url"])
            unique.append(a)

    logger.info("Fetched %d unique articles from The Guardian", len(unique))
    return unique


def _fetch_section(source: "Source", section: str) -> list[dict]:
    params = {
        "api-key": settings.guardian_api_key,
        "section": section,
        "show-fields": "bodyText,thumbnail,byline,shortUrl",
        "order-by": "newest",
        "page-size": 20,
    }
    try:
        resp = httpx.get(GUARDIAN_API_URL, params=params, timeout=30)
        resp.raise_for_status()
    except httpx.HTTPError as exc:
        logger.error("Guardian API error for section %s: %s", section, exc)
        return []

    data = resp.json()
    results = data.get("response", {}).get("results", [])

    articles = []
    for item in results:
        fields = item.get("fields", {})
        published_at = None
        raw_date = item.get("webPublicationDate")
        if raw_date:
            try:
                published_at = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
            except ValueError:
                pass

        articles.append({
            "source_id": source.id,
            "title": item.get("webTitle", "").strip(),
            "url": item.get("webUrl", "").strip(),
            "description": None,
            "content": fields.get("bodyText"),
            "published_at": published_at,
            "author": fields.get("byline"),
            "image_url": fields.get("thumbnail"),
            "tags": [section],
            "raw": item,
        })

    return articles
