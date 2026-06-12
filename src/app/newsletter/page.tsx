import { Metadata } from "next"

import { NewsletterSignup } from "@/components/forms/NewsletterSignup"

export const metadata: Metadata = {
  title: "AI Newsletter | AIFreshWire",
  description: "Get the daily AIFreshWire AI brief with ranked, verified AI news in under 3 minutes.",
}

export default function NewsletterPage() {
  return (
    <main className="container mx-auto max-w-3xl px-4 py-16 md:px-8">
      <section className="glass-panel-elevated rounded-lg p-6 text-center sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-signal-cyan">Newsletter</p>
        <h1 className="mt-4 text-4xl font-bold text-foreground sm:text-5xl">Get the daily AI brief</h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-foreground-secondary">
          What changed in AI today - ranked, verified, and summarized in under 3 minutes.
        </p>
        <NewsletterSignup sourcePage="newsletter_page" className="mx-auto mt-8 max-w-xl" />
      </section>
    </main>
  )
}
