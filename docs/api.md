# API Reference

Base URL: `http://localhost:8123`

Interactive docs: `http://localhost:8123/docs` (Swagger UI)

---

## Health

### `GET /health`

```json
{"status": "ok", "db": "ok"}
```

---

## Articles

### `GET /api/articles`

List articles with pagination and filtering.

**Query parameters**:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | int | 1 | Page number |
| `page_size` | int | 20 | Results per page (max 100) |
| `source_id` | UUID | — | Filter by source |
| `tag` | string | — | Filter by tag |
| `from_date` | datetime | — | Published after (ISO 8601) |
| `to_date` | datetime | — | Published before (ISO 8601) |

**Response**:
```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "source_id": "...",
      "source_name": "BBC News",
      "title": "Example headline",
      "url": "https://www.bbc.com/news/...",
      "description": "Brief summary...",
      "published_at": "2024-01-15T10:30:00Z",
      "author": "Jane Smith",
      "image_url": "https://...",
      "tags": ["world", "politics"]
    }
  ],
  "total": 1542,
  "page": 1,
  "page_size": 20,
  "pages": 78
}
```

---

### `GET /api/articles/{id}`

Get a single article including full content.

**Response**:
```json
{
  "id": "550e8400-...",
  "source_id": "...",
  "source_name": "BBC News",
  "title": "Example headline",
  "url": "https://...",
  "description": "Brief summary",
  "content": "Full article body...",
  "published_at": "2024-01-15T10:30:00Z",
  "author": "Jane Smith",
  "image_url": "https://...",
  "tags": ["world", "politics"],
  "created_at": "2024-01-15T10:35:00Z"
}
```

---

### `GET /api/articles/search`

Full-text search across title, description, and content.

**Query parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | yes | Search query |
| `page` | int | no | Page number |
| `page_size` | int | no | Results per page |

**Example**: `GET /api/articles/search?q=climate+change`

---

## Sources

### `GET /api/sources`

List all configured sources.

**Response**:
```json
[
  {
    "id": "...",
    "name": "BBC News",
    "url": "https://feeds.bbci.co.uk/news/rss.xml",
    "type": "rss",
    "enabled": true,
    "last_fetched": "2024-01-15T10:00:00Z",
    "created_at": "2024-01-14T09:00:00Z"
  }
]
```

---

### `POST /api/sources`

Add a new source.

**Request**:
```json
{
  "name": "Reuters Top News",
  "url": "https://feeds.reuters.com/reuters/topNews",
  "type": "rss"
}
```

**Response**: `201 Created` with the created source object.

---

### `PATCH /api/sources/{id}`

Update a source (enable/disable).

**Request**:
```json
{"enabled": false}
```

---

### `POST /api/sources/{id}/fetch`

Trigger an immediate fetch for a source.

**Response**:
```json
{"status": "ok", "articles_added": 12}
```

---

## Error Responses

```json
{
  "detail": "Article not found"
}
```

Standard HTTP status codes: `400`, `404`, `422`, `500`.
