"""Fetches and extracts full article text from article URLs using trafilatura."""

from __future__ import annotations

import logging

import trafilatura

logger = logging.getLogger(__name__)


def fetch_content(url: str) -> str | None:
    """Download a URL and extract its main article text. Returns None on failure."""
    try:
        downloaded = trafilatura.fetch_url(url)
        if not downloaded:
            return None
        text = trafilatura.extract(
            downloaded,
            include_comments=False,
            include_tables=False,
            no_fallback=False,
        )
        return text or None
    except Exception as exc:
        logger.debug("Content fetch failed for %s: %s", url, exc)
        return None
