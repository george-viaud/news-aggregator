import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createSource, fetchSources, triggerFetch, updateSource } from '../api/sources'
import type { SourceType } from '../api/types'

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Never'
  return new Date(dateStr).toLocaleString()
}

const TYPE_LABELS: Record<SourceType, string> = {
  rss: 'RSS',
  guardian: 'Guardian API',
  newsdata: 'NewsData.io',
  hn: 'Hacker News',
}

const TYPE_COLORS: Record<SourceType, string> = {
  rss: 'bg-orange-100 text-orange-700',
  guardian: 'bg-blue-100 text-blue-700',
  newsdata: 'bg-green-100 text-green-700',
  hn: 'bg-gray-100 text-gray-700',
}

export default function Sources() {
  const queryClient = useQueryClient()
  const [showAdd, setShowAdd] = useState(false)
  const [fetchStatus, setFetchStatus] = useState<Record<string, string>>({})

  const { data: sources, isLoading } = useQuery({
    queryKey: ['sources'],
    queryFn: fetchSources,
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      updateSource(id, { enabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sources'] }),
  })

  const addMutation = useMutation({
    mutationFn: createSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sources'] })
      setShowAdd(false)
    },
  })

  async function handleFetch(id: string) {
    setFetchStatus((s) => ({ ...s, [id]: 'fetching' }))
    try {
      const result = await triggerFetch(id)
      setFetchStatus((s) => ({ ...s, [id]: `+${result.articles_added} articles` }))
      queryClient.invalidateQueries({ queryKey: ['sources'] })
      queryClient.invalidateQueries({ queryKey: ['articles'] })
    } catch {
      setFetchStatus((s) => ({ ...s, [id]: 'error' }))
    }
    setTimeout(() => setFetchStatus((s) => { const n = { ...s }; delete n[id]; return n }), 4000)
  }

  function handleAddSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    addMutation.mutate({
      name: fd.get('name') as string,
      url: fd.get('url') as string,
      type: fd.get('type') as SourceType,
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">News Sources</h1>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
        >
          {showAdd ? '✕ Cancel' : '+ Add Source'}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddSubmit}
          className="mb-6 p-4 bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col gap-3"
        >
          <h2 className="font-semibold text-gray-700">Add New Source</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              name="name"
              placeholder="Source name"
              required
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              name="url"
              type="url"
              placeholder="Feed or API URL"
              required
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              name="type"
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="rss">RSS</option>
              <option value="guardian">Guardian API</option>
              <option value="newsdata">NewsData.io</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={addMutation.isPending}
            className="self-start px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {addMutation.isPending ? 'Adding…' : 'Add Source'}
          </button>
          {addMutation.isError && (
            <p className="text-sm text-red-500">Failed to add source.</p>
          )}
        </form>
      )}

      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {sources && (
        <div className="space-y-3">
          {sources.map((source) => (
            <div
              key={source.id}
              className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center gap-3 ${
                !source.enabled ? 'opacity-60' : ''
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900 truncate">{source.name}</span>
                  <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${TYPE_COLORS[source.type]}`}>
                    {TYPE_LABELS[source.type]}
                  </span>
                  {!source.enabled && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-500">
                      Disabled
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 truncate">{source.url}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Last fetched: {formatDate(source.last_fetched)}
                </p>
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleFetch(source.id)}
                  disabled={!source.enabled || fetchStatus[source.id] === 'fetching'}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40 transition-colors"
                >
                  {fetchStatus[source.id] ?? 'Fetch now'}
                </button>
                <button
                  onClick={() => toggleMutation.mutate({ id: source.id, enabled: !source.enabled })}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                    source.enabled
                      ? 'border border-red-300 text-red-600 hover:bg-red-50'
                      : 'border border-green-300 text-green-600 hover:bg-green-50'
                  }`}
                >
                  {source.enabled ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
