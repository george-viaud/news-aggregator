import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import api from '../api/client'
import type { ArticleDetail } from '../api/types'

interface Props {
  articleId: string
  onClose: () => void
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  })
}

export default function ArticleModal({ articleId, onClose }: Props) {
  const { data, isLoading } = useQuery({
    queryKey: ['article', articleId],
    queryFn: async () => {
      const { data } = await api.get<ArticleDetail>(`/articles/${articleId}`)
      return data
    },
  })

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-12 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mb-12">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-gray-200">
          <div className="flex-1 min-w-0">
            {isLoading ? (
              <div className="h-6 bg-gray-200 rounded animate-pulse w-3/4" />
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
                  {data?.source_name && (
                    <span className="font-semibold text-blue-600">{data.source_name}</span>
                  )}
                  {data?.published_at && (
                    <>
                      <span>·</span>
                      <span>{formatDate(data.published_at)}</span>
                    </>
                  )}
                  {data?.author && (
                    <>
                      <span>·</span>
                      <span>{data.author}</span>
                    </>
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900 leading-snug">{data?.title}</h2>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 text-gray-400 hover:text-gray-700 text-2xl leading-none mt-1"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: `${85 - i * 5}%` }} />
              ))}
            </div>
          ) : data?.content ? (
            <div className="space-y-4 text-gray-800 text-base leading-7">
              {data.content.split(/\n+/).filter(p => p.trim()).map((para, i) => (
                <p key={i}>{para.trim()}</p>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">Full content not available for this article.</p>
          )}
        </div>

        {/* Footer */}
        {!isLoading && data && (
          <div className="px-6 pb-6 flex gap-3">
            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Open original ↗
            </a>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
