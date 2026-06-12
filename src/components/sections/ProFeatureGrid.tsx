import * as React from "react"
import { Bell, Bookmark, Gauge, ShieldCheck } from "lucide-react"

const FEATURES = [
  { title: "Saved watchlists", copy: "Track AI companies, models, and topics you care about.", icon: Bookmark },
  { title: "Release alerts", copy: "Model, policy, legal, and tool movement alerts when source evidence lands.", icon: Bell },
  { title: "Deeper score context", copy: "Expanded Signal Score and source confidence history for important stories.", icon: Gauge },
  { title: "Ad-free intelligence", copy: "A cleaner reading experience with early access to new trackers.", icon: ShieldCheck },
]

export function ProFeatureGrid() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      {FEATURES.map(({ title, copy, icon: Icon }) => (
        <div key={title} className="glass-panel rounded-lg p-5">
          <Icon className="h-5 w-5 text-signal-cyan" />
          <h3 className="mt-4 text-lg font-bold text-foreground">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-foreground-secondary">{copy}</p>
        </div>
      ))}
    </section>
  )
}
