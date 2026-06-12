import { Metadata } from "next"
import { UploadCloud } from "lucide-react"

import { ToolSubmissionForm } from "@/components/forms/ToolSubmissionForm"
import { DisclosureTrustBlock } from "@/components/sections/DisclosureTrustBlock"

export const metadata: Metadata = {
  title: "Submit an AI Tool | AIFreshWire",
  description: "Submit your AI tool for review by AIFreshWire. Submission does not guarantee coverage. Paid placements, if offered, are always disclosed.",
}

export default function SubmitToolPage() {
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
            <span>INGESTION PIPELINE</span>
            <span className="text-foreground-muted opacity-50">/</span>
            <span className="text-foreground-secondary">TARGET: NEW AI TOOLS</span>
          </div>

          <h1 className="mb-6 max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-foreground font-display">
            Submit your AI tool for review.
          </h1>
          
          <p className="mb-10 text-lg sm:text-xl text-foreground-secondary leading-relaxed max-w-2xl font-light">
            We actively monitor and score the newest AI tools hitting the market. Submitting your tool guarantees a spot in our review queue for potential inclusion on the Live Feed and Tool Radar.
          </p>

          <div className="mb-12 border-y border-border-subtle bg-surface/30 px-5 py-6">
            <div className="flex items-start gap-4">
              <UploadCloud className="h-6 w-6 text-signal-cyan shrink-0 mt-1" />
              <div>
                <h2 className="text-lg font-bold text-foreground">Strictly editorial. No pay-for-play.</h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                  Submission does not guarantee coverage. Tools are evaluated on utility, transparency, and signal-to-noise ratio. Paid placements, if offered elsewhere, are always explicitly disclosed and separate from the editorial feed.
                </p>
              </div>
            </div>
          </div>

          <DisclosureTrustBlock />
        </div>

        {/* Right Column: Submission Form Terminal */}
        <div className="relative">
          <div className="absolute -inset-1 rounded-xl bg-signal-cyan/5 blur-2xl"></div>
          <div className="relative flex flex-col rounded-xl border border-signal-cyan/30 bg-background/95 shadow-[0_0_60px_rgba(0,229,255,0.05)] overflow-hidden">
            
            {/* Terminal Header */}
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest text-foreground">
                <span className="h-2 w-2 rounded-full bg-signal-cyan"></span>
                TOOL_SUBMISSION_FORM
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="mb-2 text-2xl font-bold text-foreground font-display">Provide Tool Metadata</h2>
              <p className="mb-8 text-sm leading-relaxed text-foreground-secondary">
                Ensure the URL goes directly to the tool or a clear landing page.
              </p>
              <ToolSubmissionForm />
            </div>
          </div>
        </div>

      </section>
    </main>
  )
}
