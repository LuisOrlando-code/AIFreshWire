"use client"

import { useEffect } from "react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="flex flex-col items-center gap-2">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500 mb-2 border border-red-500/20">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground">AIFreshWire Interruption</h2>
        <p className="max-w-[400px] text-foreground-secondary">
          We encountered an error while retrieving the latest AI news.
        </p>
      </div>
      <button
        onClick={() => reset()}
        className="rounded-md bg-surface px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-elevated transition-colors border border-border-subtle hover:border-signal-cyan/50 hover:text-signal-cyan"
      >
        Retry Latest News
      </button>
    </div>
  )
}
