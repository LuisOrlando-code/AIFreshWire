import { Metadata } from "next"
import { CheckCircle2 } from "lucide-react"

import { ProWaitlistForm } from "@/components/forms/ProWaitlistForm"

export const metadata: Metadata = {
  title: "AIFreshWire Pro",
  description: "AIFreshWire Pro is for people who need deeper AI signal, alerts, watchlists, and source-backed briefings.",
}

const PRO_ITEMS = [
  "ad-free experience",
  "saved AI companies",
  "saved models",
  "saved topics",
  "model release alerts",
  "policy/legal alerts",
  "weekly intelligence brief",
  "deeper Signal Score breakdowns",
  "source confidence history",
  "early access to new trackers",
]

export default function ProPage() {
  return (
    <main className="container mx-auto max-w-7xl px-4 py-12 md:px-8">
      <section className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_480px] lg:items-start pt-8">
        
        {/* Left Column: Copy & Value Prop */}
        <div className="flex flex-col">
          {/* Terminal Status Eyebrow */}
          <div className="mb-6 flex items-center gap-3 font-mono text-[10px] sm:text-xs font-bold tracking-widest text-signal-cyan">
            <div className="flex h-2 w-2 items-center justify-center">
              <span className="absolute h-2 w-2 animate-ping rounded-full bg-signal-cyan opacity-75"></span>
              <span className="relative h-1.5 w-1.5 rounded-full bg-signal-cyan"></span>
            </div>
            <span>AIFRESHWIRE PRO</span>
            <span className="text-foreground-muted opacity-50">/</span>
            <span className="text-foreground-secondary">EARLY ACCESS</span>
          </div>

          <h1 className="mb-6 max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-foreground font-display">
            Deeper AI signal for people who need to move faster.
          </h1>
          
          <p className="mb-10 text-lg sm:text-xl text-foreground-secondary leading-relaxed max-w-2xl font-light">
            AIFreshWire Pro provides advanced alerts, custom watchlists, and source-backed briefings so you never miss a critical model release or policy shift.
          </p>

          <h3 className="mb-6 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground-muted">
            PLANNED PRO FEATURES
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 mb-12">
            {PRO_ITEMS.map((item) => (
              <div key={item} className="glass-panel rounded-lg p-4 flex items-center gap-3 hover:border-signal-cyan/50 transition-colors">
                <CheckCircle2 className="h-4 w-4 text-signal-green shrink-0" />
                <span className="text-sm font-medium text-foreground">{item}</span>
              </div>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-foreground-muted max-w-xl">
            AIFreshWire Pro provides exclusive, verified signal feeds directly to your dashboard. Billed annually at $99/yr or monthly at $9/mo.
          </p>
        </div>

        {/* Right Column: Waitlist Terminal */}
        <div className="relative">
          <div className="absolute -inset-1 rounded-xl bg-signal-cyan/5 blur-2xl"></div>
          <div className="relative flex flex-col rounded-xl border border-signal-cyan/30 bg-background/95 shadow-[0_0_60px_rgba(0,229,255,0.05)] overflow-hidden">
            
            {/* Terminal Header */}
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest text-foreground">
                <span className="h-2 w-2 rounded-full bg-signal-cyan"></span>
                JOIN WAITLIST
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="mb-2 text-2xl font-bold text-foreground font-display">Get early access.</h2>
              <p className="mb-8 text-sm leading-relaxed text-foreground-secondary">
                Join the Pro waitlist to lock in early adopter pricing and get notified the moment accounts are active.
              </p>
              <ProWaitlistForm />
            </div>
          </div>
        </div>

      </section>
    </main>
  )
}
