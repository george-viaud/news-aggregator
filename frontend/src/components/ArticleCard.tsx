import type { Article } from '../api/types'

interface Props {
  article: Article
  onOpen: (id: string) => void
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  })
}

export default function ArticleCard({ article, onOpen }: Props) {
  return (
    <article
      className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onOpen(article.id)}
    >
      {article.image_url && (
        <img
          src={article.image_url}
          alt=""
          className="w-full h-40 object-cover"
          onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
        />
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
          {article.source_name && (
            <span className="font-semibold text-blue-600">{article.source_name}</span>
          )}
          {article.published_at && (
            <>
              <span>·</span>
              <span>{formatDate(article.published_at)}</span>
            </>
          )}
          {article.author && (
            <>
              <span>·</span>
              <span>{article.author}</span>
            </>
          )}
        </div>

        <p className="text-base font-semibold text-gray-900 leading-snug mb-2">
          {article.title}
        </p>

        {article.description && (
          <p className="text-sm text-gray-600 line-clamp-3">{article.description}</p>
        )}

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {article.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
