import api from './client'
import type { Source, SourceType } from './types'

export async function fetchSources(): Promise<Source[]> {
  const { data } = await api.get<Source[]>('/sources')
  return data
}

export async function createSource(payload: {
  name: string
  url: string
  type: SourceType
}): Promise<Source> {
  const { data } = await api.post<Source>('/sources', payload)
  return data
}

export async function updateSource(id: string, payload: { enabled?: boolean }): Promise<Source> {
  const { data } = await api.patch<Source>(`/sources/${id}`, payload)
  return data
}

export async function triggerFetch(id: string): Promise<{ status: string; articles_added: number }> {
  const { data } = await api.post(`/sources/${id}/fetch`)
  return data
}
