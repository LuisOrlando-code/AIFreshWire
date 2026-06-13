import * as React from "react"
import { CheckCircle2, RadioTower } from "lucide-react"

const sourceTypes = [
  { label: "Official", detail: "Blogs + release notes" },
  { label: "Research", detail: "Papers + APIs" },
  { label: "Developers", detail: "Repos + docs" },
  { label: "Newsrooms", detail: "Trusted reporting" },
  { label: "Policy", detail: "Regulators + courts" },
]

export function TrustStrip() {
  return (
    <section className="w-full border-y border-border-subtle bg-background-secondary/70 py-4">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid gap-4 rounded-xl border border-border-subtle bg-surface/45 px-4 py-4 lg:grid-cols-[230px_minmax(0,1fr)_300px] lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-signal-cyan/25 bg-signal-cyan/10 text-signal-cyan">
              <RadioTower className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-signal-cyan">Sources monitored</p>
              <p className="mt-1 text-sm font-semibold text-foreground">Source-bound AI coverage only</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {sourceTypes.map((source) => (
              <div
                key={source.label}
                className="flex items-center gap-2 text-xs text-foreground-secondary"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-signal-cyan/80" />
                <span className="font-bold text-foreground">{source.label}</span>
                <span className="text-foreground-muted">{source.detail}</span>
              </div>
            ))}
          </div>

          <div className="rounded-md border border-signal-green/20 bg-signal-green/5 px-4 py-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-signal-green" />
              <p className="text-xs leading-5 text-foreground-secondary">
                We monitor public source categories, not partner feeds. Every visible story still needs source evidence.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
