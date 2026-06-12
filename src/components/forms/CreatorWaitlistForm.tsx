"use client"

import { ArrowRight } from "lucide-react"

export function CreatorWaitlistForm() {
  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label htmlFor="channel" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-foreground-muted">
          Your Channel / Newsletter URL
        </label>
        <input
          type="url"
          id="channel"
          placeholder="https://youtube.com/..."
          className="w-full rounded-md border border-border-subtle bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-signal-cyan focus:outline-none focus:ring-1 focus:ring-signal-cyan"
          required
        />
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-foreground-muted">
          Work Email
        </label>
        <input
          type="email"
          id="email"
          placeholder="hello@creator.com"
          className="w-full rounded-md border border-border-subtle bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-signal-cyan focus:outline-none focus:ring-1 focus:ring-signal-cyan"
          required
        />
      </div>
      <button
        type="submit"
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-signal-cyan px-4 py-2.5 text-sm font-bold text-background transition-colors hover:bg-signal-cyan/90 focus:outline-none focus:ring-2 focus:ring-signal-cyan focus:ring-offset-2 focus:ring-offset-background"
      >
        Join the Waitlist <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  )
}
