import * as React from "react"
import { CheckCircle2 } from "lucide-react"

const PACKAGES = [
  {
    name: "Starter Sponsor",
    bestFor: "Best for small AI tools",
    items: ["1 newsletter placement", "1 sponsored mention in Tool Radar", "Clear disclosure label"],
  },
  {
    name: "Launch Sponsor",
    bestFor: "Best for new AI product launches",
    items: ["Newsletter placement", "Homepage Tool Radar placement", "Article/sidebar mention"],
  },
  {
    name: "Category Sponsor",
    bestFor: "Best for SaaS, dev tools, AI infra, and model platforms",
    items: ["Recurring monthly sponsorship", "Category page placement", "Newsletter rotation"],
  },
]

export function SponsorPackages() {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {PACKAGES.map((pkg) => (
        <div key={pkg.name} className="glass-panel rounded-lg p-5">
          <h3 className="text-xl font-bold text-foreground">{pkg.name}</h3>
          <p className="mt-2 text-sm text-foreground-secondary">{pkg.bestFor}</p>
          <ul className="mt-5 space-y-3">
            {pkg.items.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-foreground-secondary">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-signal-green" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
