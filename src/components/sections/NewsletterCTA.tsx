import * as React from "react"
import { Check } from "lucide-react"
import { NewsletterSignup } from "@/components/forms/NewsletterSignup"

export function NewsletterCTA() {
  return (
    <section className="border-t border-border-subtle bg-surface/30 py-24 mt-16 relative overflow-hidden min-h-[550px] md:min-h-[450px]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(0,229,255,0.05)_0%,transparent_50%)]"></div>
      
      <div className="container mx-auto px-4 md:px-8 max-w-4xl text-center relative z-10">
        <span className="text-xs font-bold uppercase tracking-widest text-signal-cyan">
          Latest AI news, verified fast
        </span>
        <h2 className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl font-display">
          Start your day with what changed in AI.
        </h2>
        <p className="mt-6 text-foreground-secondary md:text-lg max-w-xl mx-auto leading-relaxed">
          Join readers who use AIFreshWire for source-backed AI news, Signal Scores, and Confidence Scores.
        </p>
        
        <NewsletterSignup sourcePage="homepage_bottom_cta" className="mx-auto mt-10 max-w-md" />
        
        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm font-medium text-foreground-muted">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-signal-green" /> AI-Curated Briefings
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-signal-green" /> Breaking Alerts
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-signal-green" /> Deep Analysis
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-signal-green" /> No Spam. Ever.
          </div>
        </div>
      </div>
    </section>
  )
}
