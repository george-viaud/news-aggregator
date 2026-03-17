import api from './client'
import type { ArticlePage } from './types'

export interface ArticleFilters {
  page?: number
  page_size?: number
  source_id?: string
  tag?: string
  from_date?: string
  to_date?: string
  q?: string
}

export async function fetchArticles(filters: ArticleFilters = {}): Promise<ArticlePage> {
  const endpoint = filters.q ? '/articles/search' : '/articles'
  const { data } = await api.get<ArticlePage>(endpoint, { params: filters })
  return data
}
