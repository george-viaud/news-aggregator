import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { fetchArticles, type ArticleFilters } from '../api/articles'
import { fetchSources } from '../api/sources'
import ArticleCard from '../components/ArticleCard'
import ArticleModal from '../components/ArticleModal'
import Pagination from '../components/Pagination'
import RefreshBar from '../components/RefreshBar'

export default function Home() {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<ArticleFilters>({})
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const seenIds = useRef<Set<string>>(new Set())
  const [newIds, setNewIds] = useState<Set<string>>(new Set())

  const queryFilters: ArticleFilters = { ...filters, page, page_size: 20 }
  if (search) queryFilters.q = search

  const REFRESH_MS = 60_000
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['articles', queryFilters],
    queryFn: () => fetchArticles(queryFilters),
    refetchInterval: REFRESH_MS,
  })

  useEffect(() => {
    if (!data) return
    const fresh = new Set(data.items.map(a => a.id).filter(id => !seenIds.current.has(id)))
    if (fresh.size > 0 && seenIds.current.size > 0) setNewIds(fresh)
    data.items.forEach(a => seenIds.current.add(a.id))
    // Clear animation classes after they've played
    if (fresh.size > 0) setTimeout(() => setNewIds(new Set()), 600)
  }, [data])

  const { data: sources } = useQuery({
    queryKey: ['sources'],
    queryFn: fetchSources,
  })

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get('q') as string
    setSearch(q.trim())
    setPage(1)
  }

  function handleSourceFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters((f) => ({ ...f, source_id: e.target.value || undefined }))
    setPage(1)
  }

  return (
    <div>
      <div className="flex justify-end mb-3">
        <RefreshBar intervalMs={REFRESH_MS} onRefresh={refetch} isLoading={isFetching} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <input
            name="q"
            type="search"
            placeholder="Search articles..."
            defaultValue={search}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); setPage(1) }}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900"
            >
              ✕ Clear
            </button>
          )}
        </form>

        <select
          onChange={handleSourceFilter}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All sources</option>
          {sources?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {isError && (
        <div className="text-center py-20 text-red-500">
          Failed to load articles. Is the backend running?
        </div>
      )}

      {data && (
        <>
          {data.items.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              No articles yet. Sources are being fetched in the background.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((article) => (
                <div key={article.id} className={newIds.has(article.id) ? 'article-new' : ''}>
                  <ArticleCard article={article} onOpen={setSelectedId} />
                </div>
              ))}
            </div>
          )}

          <Pagination
            page={data.page}
            pages={data.pages}
            total={data.total}
            onPage={(p) => { setPage(p); window.scrollTo(0, 0) }}
          />
        </>
      )}

      {selectedId && (
        <ArticleModal articleId={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  )
}
