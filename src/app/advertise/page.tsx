import { Metadata } from "next"
import { Megaphone, Users } from "lucide-react"

import { SponsorInquiryForm } from "@/components/forms/SponsorInquiryForm"
import { DisclosureTrustBlock } from "@/components/sections/DisclosureTrustBlock"

export const metadata: Metadata = {
  title: "Advertise with AIFreshWire",
  description: "Reach founders, builders, investors, operators, and AI-curious professionals who check the latest AI news daily.",
}

export default function AdvertisePage() {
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
            <span>SPONSOR INQUIRY</span>
            <span className="text-foreground-muted opacity-50">/</span>
            <span className="text-foreground-secondary">REACH: FOUNDERS & BUILDERS</span>
          </div>

          <h1 className="mb-6 max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-foreground font-display">
            Reach AI readers without cheapening the signal.
          </h1>
          
          <p className="mb-10 text-lg sm:text-xl text-foreground-secondary leading-relaxed max-w-2xl font-light">
            Sponsor AIFreshWire to reach founders, builders, investors, operators, and AI-curious professionals who check the latest AI news daily.
          </p>

          <div className="mb-12 border-y border-border-subtle bg-surface/30 px-5 py-6">
            <div className="flex items-start gap-4">
              <Megaphone className="h-6 w-6 text-signal-cyan shrink-0 mt-1" />
              <div>
                <h2 className="text-lg font-bold text-foreground">Sponsorships with strict disclosure</h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                  Paid placement can buy visibility, not fake authority. Every sponsor unit is explicitly labeled and completely separated from editorial scoring and confidence metrics.
                </p>
              </div>
            </div>
          </div>

          <h3 className="mb-6 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground-muted">
            AVAILABLE PLACEMENTS
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 mb-12">
            {[
              "Daily Newsletter (Primary)",
              "Daily Newsletter (Secondary)",
              "Web: Live Feed Inline",
              "Web: Tool Radar Feature"
            ].map((item) => (
              <div key={item} className="glass-panel rounded-lg p-4 flex items-center gap-3 hover:border-signal-cyan/50 transition-colors">
                <Users className="h-4 w-4 text-signal-green" />
                <span className="text-sm font-bold text-foreground">{item}</span>
              </div>
            ))}
          </div>
          
          <DisclosureTrustBlock />
        </div>

        {/* Right Column: Inquiry Form Terminal */}
        <div className="relative">
          <div className="absolute -inset-1 rounded-xl bg-signal-cyan/5 blur-2xl"></div>
          <div className="relative flex flex-col rounded-xl border border-signal-cyan/30 bg-background/95 shadow-[0_0_60px_rgba(0,229,255,0.05)] overflow-hidden">
            
            {/* Terminal Header */}
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest text-foreground">
                <span className="h-2 w-2 rounded-full bg-signal-cyan"></span>
                SUBMIT INQUIRY
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="mb-2 text-2xl font-bold text-foreground font-display">Tell us what you are launching.</h2>
              <p className="mb-8 text-sm leading-relaxed text-foreground-secondary">
                We will respond with fit, available placements, disclosure requirements, and recommended campaign structure. Public pricing is not listed yet.
              </p>
              <SponsorInquiryForm />
            </div>
          </div>
        </div>

      </section>
    </main>
  )
}
