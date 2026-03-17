# News Aggregator

A self-hosted news aggregator that collects headlines and articles from multiple sources (RSS feeds, The Guardian API, NewsData.io), exposes them via a REST API, and serves a React frontend.

## Quick Start

### Prerequisites
- Docker + Docker Compose
- (Optional) API keys for The Guardian and/or NewsData.io

### 1. Configure environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env and add your API keys
```

### 2. Start services

```bash
docker compose up --build
```

### 3. Verify

| URL | Description |
|-----|-------------|
| `http://localhost:8123/health` | Backend health check |
| `http://localhost:8123/docs` | FastAPI interactive docs |
| `http://localhost:8123/api/sources` | Configured news sources |
| `http://localhost:8123/api/articles` | Collected articles |
| `http://localhost:5173` | React frontend |

## Architecture

See [docs/architecture.md](docs/architecture.md) for a full overview.

## News Sources

See [docs/news-sources.md](docs/news-sources.md) for the complete list of sources and setup instructions.

## API Reference

See [docs/api.md](docs/api.md) for endpoint documentation.

## Setup & Deployment

See [docs/setup.md](docs/setup.md) for local dev and Docker deployment instructions.

## Roadmap

See [docs/roadmap.md](docs/roadmap.md) for the phased development plan.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.12, FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL 16 |
| Scheduler | APScheduler |
| RSS Parsing | feedparser |
| HTTP Client | httpx |
| Frontend | React 18, TypeScript, Vite, TailwindCSS |
| State Management | TanStack Query |
| Containers | Docker, Docker Compose |
