# News Sources

## Phase 1 — Free RSS Feeds (No API Key)

These feeds are polled every 30 minutes by default.

| Source | Feed URL | Category |
|--------|----------|----------|
| BBC News (Top) | `https://feeds.bbci.co.uk/news/rss.xml` | General |
| BBC World | `https://feeds.bbci.co.uk/news/world/rss.xml` | World |
| NPR World | `https://feeds.npr.org/1004/rss.xml` | World |
| The Guardian World | `https://www.theguardian.com/world/rss` | World |
| Al Jazeera | `https://www.aljazeera.com/xml/rss/all.xml` | World |
| Hacker News | `https://news.ycombinator.com/rss` | Tech |

## Phase 1 — Free APIs (API Key Required)

### The Guardian Open Platform

- **Site**: https://open-platform.theguardian.com/
- **Free tier**: Unlimited requests (non-commercial), full article text
- **Rate limit**: 12 requests/second
- **Docs**: https://open-platform.theguardian.com/documentation/

**Setup**:
1. Register at https://bonobo.capi.gutools.co.uk/register/developer
2. Add key to `backend/.env`: `GUARDIAN_API_KEY=your-key-here`

**What we collect**: Top world stories, technology, science sections (hourly).

### NewsData.io

- **Site**: https://newsdata.io/
- **Free tier**: 200 credits/day, 10 results/request = 2000 articles/day
- **Sources**: 79,000+ sources, 89 languages
- **Docs**: https://newsdata.io/documentation

**Setup**:
1. Register at https://newsdata.io/register
2. Add key to `backend/.env`: `NEWSDATA_API_KEY=your-key-here`

**What we collect**: Latest news in English (hourly, to stay within credit limit).

## Phase 2+ (Future)

| Source | Notes |
|--------|-------|
| NewsAPI.org | 100 req/day free (dev only for production) |
| GDELT | Advanced event analysis, no key required |
| Reuters RSS | `https://feeds.reuters.com/reuters/topNews` |
| AP News RSS | `https://apnews.com/index.rss` |

## Source Configuration

Sources are stored in the `sources` database table and can be managed via the API:

```bash
# List all sources
GET /api/sources

# Enable/disable a source
PATCH /api/sources/{id}  {"enabled": false}

# Trigger manual fetch
POST /api/sources/{id}/fetch
```

## Adding a Custom RSS Feed

```bash
POST /api/sources
{
  "name": "My Custom Feed",
  "url": "https://example.com/rss.xml",
  "type": "rss"
}
```
