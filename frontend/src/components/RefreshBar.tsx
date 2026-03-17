import { useEffect, useState } from 'react'

interface Props {
  intervalMs: number
  onRefresh: () => void
  isLoading: boolean
}

export default function RefreshBar({ intervalMs, onRefresh, isLoading }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(intervalMs / 1000)

  useEffect(() => {
    setSecondsLeft(intervalMs / 1000)
    const tick = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          return intervalMs / 1000
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(tick)
  }, [intervalMs])

  // Reset countdown when a refresh happens
  useEffect(() => {
    if (!isLoading) setSecondsLeft(intervalMs / 1000)
  }, [isLoading, intervalMs])

  const progress = (secondsLeft / (intervalMs / 1000)) * 100

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => { onRefresh(); setSecondsLeft(intervalMs / 1000) }}
        disabled={isLoading}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 transition-colors"
      >
        <svg
          className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Refresh
      </button>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-400 rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="tabular-nums w-12">{secondsLeft}s</span>
      </div>
    </div>
  )
}
