# Development Roadmap

## Phase 1 — Core Infrastructure *(current)*

Goal: Working end-to-end pipeline collecting articles and displaying them.

- [x] Project scaffolding (directory structure, Docker, docker-compose)
- [x] PostgreSQL + SQLAlchemy models + Alembic migrations
- [x] FastAPI skeleton with health endpoint
- [x] RSS collector (feedparser) with APScheduler
- [x] Guardian API client
- [x] REST API endpoints for articles + sources
- [x] React + Vite frontend with article feed view
- [x] All documentation files

## Phase 2 — Enhanced Collection

Goal: More sources, better search, finer-grained scheduling.

- [ ] NewsData.io API client
- [ ] Full-text search (PostgreSQL `tsvector` index)
- [ ] Per-source fetch scheduling configuration (stored in DB)
- [ ] Article deduplication improvements (title similarity hashing)
- [ ] Source health monitoring (track consecutive failures)
- [ ] Docker Compose production profile (Nginx, no volume mounts)

## Phase 3 — Telegram Notifications

Goal: Push important news to a Telegram chat on demand and automatically.

- [ ] Telegram bot setup (`python-telegram-bot`)
- [ ] Notification rules engine (keyword triggers, source filters)
- [ ] `/digest` command — on-demand summary of recent headlines
- [ ] `/search <query>` command
- [ ] Scheduled daily digest push

## Phase 4 — AI Integration (Claude)

Goal: Intelligent curation and alerting powered by Claude.

- [ ] Claude API integration (`anthropic` SDK)
- [ ] Per-article AI summarisation (stored in `articles.summary`)
- [ ] AI-driven relevance scoring and alert triggering
- [ ] Daily digest generation with editorial summary
- [ ] Anomaly / breaking-news detection
- [ ] Topic clustering and deduplication across sources

## Future Ideas

- User accounts with personalised feeds
- Browser extension for read-later
- GDELT integration for geopolitical event tracking
- Podcast/audio summary generation
- Mobile app (React Native)
