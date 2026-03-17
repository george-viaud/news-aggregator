# Setup Guide

## Prerequisites

- Docker 24+ and Docker Compose v2
- Git

## Local Development (Docker)

### 1. Clone and configure

```bash
git clone <repo-url>
cd news-aggregator
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
POSTGRES_PASSWORD=changeme  # Set a password for the local DB
DATABASE_URL=postgresql://postgres:changeme@db:5432/news_aggregator
GUARDIAN_API_KEY=            # Optional: get free key at open-platform.theguardian.com
NEWSDATA_API_KEY=            # Optional: get free key at newsdata.io
FETCH_INTERVAL_MINUTES=30
```

### 2. Start all services

```bash
docker compose up --build
```

Services start in order: `db` → `backend` → `frontend`.

### 3. Verify

```bash
# Health check
curl http://localhost:8123/health

# List sources (seeded automatically on first start)
curl http://localhost:8123/api/sources

# Trigger a manual fetch on a source
curl -X POST http://localhost:8123/api/sources/<source-id>/fetch
```

Frontend: http://localhost:5173

## Running Without Docker

### Backend

Requires Python 3.12+ and a running PostgreSQL instance.

```bash
cd backend

# Install uv (if not installed)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create venv and install dependencies
uv sync

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL pointing to local postgres

# Run migrations
uv run alembic upgrade head

# Start dev server
uv run uvicorn app.main:app --reload --port 8123
```

### Frontend

Requires Node.js 20+.

```bash
cd frontend
npm install
npm run dev
```

## Database Migrations

```bash
# Apply all pending migrations
docker compose exec backend alembic upgrade head

# Create a new migration after model changes
docker compose exec backend alembic revision --autogenerate -m "description"

# Rollback one step
docker compose exec backend alembic downgrade -1
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `GUARDIAN_API_KEY` | No | — | The Guardian Open Platform key |
| `NEWSDATA_API_KEY` | No | — | NewsData.io API key |
| `FETCH_INTERVAL_MINUTES` | No | 30 | How often to poll sources |
| `TELEGRAM_BOT_TOKEN` | No | — | Phase 3: Telegram bot |
| `ANTHROPIC_API_KEY` | No | — | Phase 4: Claude AI |

## Production Deployment

For production, replace the Vite dev server with an Nginx build:

```bash
# Build frontend
cd frontend && npm run build

# The dist/ folder is served by the frontend Dockerfile's production stage
docker compose -f docker-compose.prod.yml up
```

> **Note**: A `docker-compose.prod.yml` with Nginx and proper secrets management is planned for Phase 2.

## Troubleshooting

**Backend won't start**: Check `DATABASE_URL` is reachable. The backend waits for `db` healthcheck.

**No articles appearing**: Trigger a manual fetch via `POST /api/sources/{id}/fetch` or wait for the scheduler (default 30 min interval).

**Port conflicts**: Change host ports in `docker-compose.yml` if 5432/8123/5173 are in use.
