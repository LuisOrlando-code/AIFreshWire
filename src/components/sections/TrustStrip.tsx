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
    <section className="w-full border-y border-border-subtle bg-[linear-gradient(90deg,rgba(0,229,255,0.06),rgba(17,24,29,0.82)_38%,rgba(0,255,157,0.04))] py-4">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)_260px] lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-signal-cyan/35 bg-signal-cyan/10 text-signal-cyan">
              <RadioTower className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-signal-cyan">Sources monitored</p>
              <p className="mt-1 text-sm font-semibold text-foreground">Source-bound AI coverage only</p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {sourceTypes.map((source) => (
              <div
                key={source.label}
                className="rounded-md border border-border-subtle bg-background/45 px-3 py-2"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-foreground">{source.label}</p>
                <p className="mt-1 text-[11px] leading-4 text-foreground-muted">{source.detail}</p>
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
