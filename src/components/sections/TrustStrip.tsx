import * as React from "react"

const sourceTypes = [
  "Official blogs",
  "Research APIs",
  "Developer feeds",
  "Trusted newsrooms",
  "Policy sources",
  "Open-source releases",
]

export function TrustStrip() {
  return (
    <div className="w-full border-y border-border-subtle bg-background-secondary/45 py-4">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-signal-cyan">
              Sources monitored
            </p>
            <p className="mt-1 text-sm leading-6 text-foreground-secondary">
              Source checks include official blogs, research APIs, developer feeds, trusted newsrooms, policy sources, and open-source releases.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            {sourceTypes.map((source) => (
              <span
                key={source}
                className="rounded-full border border-border-subtle bg-surface/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground-muted"
              >
                {source}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
