import { Metadata } from "next"
import { BarChart3, Building2, FileText, Scale, Wrench } from "lucide-react"

import { B2BInquiryForm } from "@/components/forms/B2BInquiryForm"

export const metadata: Metadata = {
  title: "AIFreshWire Intelligence Brief",
  description: "A weekly AI intelligence brief for agencies, founders, investors, and teams that need to understand what changed in AI and what it means for business.",
}

const MODULES = [
  { title: "weekly AI market briefing", icon: FileText },
  { title: "model release tracker", icon: BarChart3 },
  { title: "AI company movement tracker", icon: Building2 },
  { title: "policy/legal watch", icon: Scale },
  { title: "tool/repo radar", icon: Wrench },
  { title: "what this means for business", icon: BarChart3 },
]

export default function IntelligenceBriefPage() {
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
            <span>INTELLIGENCE BRIEF</span>
            <span className="text-foreground-muted opacity-50">/</span>
            <span className="text-foreground-secondary">ENTERPRISE</span>
          </div>

          <h1 className="mb-6 max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-foreground font-display">
            Weekly AI intelligence for teams that need the business meaning.
          </h1>
          
          <p className="mb-10 text-lg sm:text-xl text-foreground-secondary leading-relaxed max-w-2xl font-light">
            A weekly AI intelligence brief for agencies, founders, investors, and teams that need to understand what changed in AI and what it means for business.
          </p>

          <h3 className="mb-6 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground-muted">
            BRIEFING MODULES
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 mb-12">
            {MODULES.map(({ title, icon: Icon }) => (
              <div key={title} className="glass-panel rounded-lg p-4 flex items-center gap-3 hover:border-signal-cyan/50 transition-colors">
                <Icon className="h-4 w-4 text-signal-cyan shrink-0" />
                <span className="text-sm font-medium text-foreground capitalize">{title}</span>
              </div>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-foreground-muted max-w-xl">
            The AIFreshWire Intelligence Brief is delivered weekly via secure email and dashboard PDF. Enterprise plans start at $299/mo per seat.
          </p>
        </div>

        {/* Right Column: Inquiry Form Terminal */}
        <div className="relative">
          <div className="absolute -inset-1 rounded-xl bg-signal-cyan/5 blur-2xl"></div>
          <div className="relative flex flex-col rounded-xl border border-signal-cyan/30 bg-background/95 shadow-[0_0_60px_rgba(0,229,255,0.05)] overflow-hidden">
            
            {/* Terminal Header */}
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest text-foreground">
                <span className="h-2 w-2 rounded-full bg-signal-cyan"></span>
                REQUEST SAMPLE & PRICING
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="mb-2 text-2xl font-bold text-foreground font-display">Let&apos;s talk scale.</h2>
              <p className="mb-8 text-sm leading-relaxed text-foreground-secondary">
                Tell us about your team and how you plan to use the brief. We will send over a sample report and team pricing.
              </p>
              <B2BInquiryForm />
            </div>
          </div>
        </div>

      </section>
    </main>
  )
}
