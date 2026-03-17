export interface Article {
  id: string
  source_id: string
  source_name: string | null
  title: string
  url: string
  description: string | null
  published_at: string | null
  author: string | null
  image_url: string | null
  tags: string[] | null
  created_at: string
}

export interface ArticleDetail extends Article {
  content: string | null
  raw: Record<string, unknown> | null
}

export interface ArticlePage {
  items: Article[]
  total: number
  page: number
  page_size: number
  pages: number
}

export type SourceType = 'rss' | 'guardian' | 'newsdata' | 'hn'

export interface Source {
  id: string
  name: string
  url: string
  type: SourceType
  enabled: boolean
  last_fetched: string | null
  created_at: string
}
