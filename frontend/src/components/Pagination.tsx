interface Props {
  page: number
  pages: number
  total: number
  onPage: (p: number) => void
}

export default function Pagination({ page, pages, total, onPage }: Props) {
  if (pages <= 1) return null

  return (
    <div className="flex items-center justify-between mt-6">
      <p className="text-sm text-gray-500">{total} articles</p>
      <div className="flex gap-2">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1 text-sm rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
        >
          ← Prev
        </button>
        <span className="px-3 py-1 text-sm text-gray-600">
          {page} / {pages}
        </span>
        <button
          onClick={() => onPage(page + 1)}
          disabled={page >= pages}
          className="px-3 py-1 text-sm rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
