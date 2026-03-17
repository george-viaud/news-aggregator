# Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                     Docker Compose                       │
│                                                          │
│  ┌──────────┐    ┌─────────────────┐    ┌───────────┐  │
│  │ frontend │───▶│    backend      │───▶│    db     │  │
│  │  :5173   │    │    :8123        │    │  :5432    │  │
│  │          │    │                 │    │           │  │
│  │  React   │    │  FastAPI        │    │ Postgres  │  │
│  │  Vite    │    │  APScheduler    │    │    16     │  │
│  │  TS      │    │  Collectors     │    │           │  │
│  └──────────┘    └─────────────────┘    └───────────┘  │
│                         │                               │
└─────────────────────────┼───────────────────────────────┘
                          │ HTTP
              ┌───────────┼───────────┐
              ▼           ▼           ▼
         RSS Feeds   Guardian    NewsData.io
                       API          API
```

## Services

### `db` — PostgreSQL 16
- Persistent volume for article and source storage
- Health-checked before backend starts
- Two tables: `sources` and `articles`

### `backend` — FastAPI
- **REST API**: CRUD for articles and sources
- **Collector Scheduler**: APScheduler runs inside the same process, fetching news on configurable intervals
- **Collectors**: Separate modules for RSS (feedparser), Guardian API, NewsData.io API
- Alembic handles schema migrations

### `frontend` — React/Vite
- Article feed with filtering by source, tag, and date
- Sources management page
- Talks to backend via `/api/*` endpoints

## Data Flow

```
Scheduler (every 30min)
    │
    ├── RSS Collector (feedparser)
    │       └── Parses XML feeds → normalises to Article schema
    │
    ├── Guardian Collector (httpx)
    │       └── Calls api.theguardian.com → normalises to Article schema
    │
    └── NewsData Collector (httpx)
            └── Calls newsdata.io/api → normalises to Article schema
                    │
                    ▼
              Deduplication by URL
                    │
                    ▼
             PostgreSQL INSERT
```

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| APScheduler in-process | Avoids Redis/Celery complexity for Phase 1; easy to scale later |
| URL deduplication | Prevents duplicate articles across re-runs; reliable and cheap |
| Raw JSONB column | Stores original payload for debugging and future re-processing |
| UUID primary keys | Avoids sequential ID leakage; safe for public APIs |
| Alembic migrations | Reproducible schema evolution; critical for team/CI workflows |
| Pydantic settings | Type-safe env var parsing with defaults |
