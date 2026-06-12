import { Metadata } from "next"
import { Video, Radio, PenTool } from "lucide-react"

import { CreatorWaitlistForm } from "@/components/forms/CreatorWaitlistForm"

export const metadata: Metadata = {
  title: "AIFreshWire for Creators",
  description: "Power your AI content, newsletters, and videos with our verified signal feed.",
}

const USE_CASES = [
  {
    title: "YouTube & TikTok",
    description: "Stop spending 10 hours a week hunting for AI news. Use our high-confidence feed to script your weekly recap videos.",
    icon: Video,
  },
  {
    title: "Newsletters",
    description: "Curate your own niche AI newsletter faster by filtering our feed for the exact categories your audience cares about.",
    icon: PenTool,
  },
  {
    title: "Podcasts",
    description: "Get instant alerts on major model releases and policy shifts so you can record timely reactions before anyone else.",
    icon: Radio,
  }
]

export default function CreatorsPage() {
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
            <span>CREATOR NETWORK</span>
            <span className="text-foreground-muted opacity-50">/</span>
            <span className="text-foreground-secondary">SYNDICATION</span>
          </div>

          <h1 className="mb-6 max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-foreground font-display">
            Fuel your AI content with verified signal.
          </h1>
          
          <p className="mb-10 text-lg sm:text-xl text-foreground-secondary leading-relaxed max-w-2xl font-light">
            We do the heavy lifting of sorting the noise, verifying sources, and scoring AI news. You use that intel to create amazing content for your audience.
          </p>

          <h3 className="mb-6 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground-muted">
            HOW CREATORS USE AIFRESHWIRE
          </h3>
          <div className="grid gap-4 mb-12">
            {USE_CASES.map(({ title, description, icon: Icon }) => (
              <div key={title} className="glass-panel rounded-lg p-5 flex items-start gap-4">
                <Icon className="h-5 w-5 text-signal-cyan shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-foreground mb-1">{title}</h4>
                  <p className="text-sm text-foreground-secondary leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right Column: Waitlist Terminal */}
        <div className="relative">
          <div className="absolute -inset-1 rounded-xl bg-signal-cyan/5 blur-2xl"></div>
          <div className="relative flex flex-col rounded-xl border border-signal-cyan/30 bg-background/95 shadow-[0_0_60px_rgba(0,229,255,0.05)] overflow-hidden">
            
            {/* Terminal Header */}
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest text-foreground">
                <span className="h-2 w-2 rounded-full bg-signal-cyan"></span>
                CREATOR API WAITLIST
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="mb-2 text-2xl font-bold text-foreground font-display">Get early access.</h2>
              <p className="mb-8 text-sm leading-relaxed text-foreground-secondary">
                We are building a dedicated API and webhook system specifically for creators to pull our scored news feed directly into their workflows.
              </p>
              
              <CreatorWaitlistForm />
            </div>
          </div>
        </div>

      </section>
    </main>
  )
}
