import * as React from "react"
import { MailCheck } from "lucide-react"

import { NewsletterSignup } from "@/components/forms/NewsletterSignup"

export function MiniNewsletterCTA() {
  return (
    <section className="rounded-xl border border-signal-cyan/20 bg-[linear-gradient(135deg,rgba(0,229,255,0.12),rgba(17,24,29,0.72)_55%,rgba(5,6,8,0.95))] p-5 sm:p-6 min-h-[250px] lg:min-h-[160px]">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
        <div className="flex gap-4">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-signal-cyan/30 bg-signal-cyan/10 text-signal-cyan sm:flex">
            <MailCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-signal-cyan">
              Get the daily AI brief
            </p>
            <h2 className="mt-2 text-2xl font-bold text-foreground">
              Ranked, verified, and summarized before the noise hits your feed.
            </h2>
            <p className="mt-2 text-sm leading-6 text-foreground-secondary">
              One concise briefing with the source evidence, Confidence Score, and watch-next signals that matter.
            </p>
          </div>
        </div>

        <NewsletterSignup sourcePage="homepage_after_daily_brief" compact />
      </div>
    </section>
  )
}
