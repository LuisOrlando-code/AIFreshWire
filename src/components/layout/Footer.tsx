import * as React from "react"
import Link from "next/link"

import { NewsletterSignup } from "@/components/forms/NewsletterSignup"

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-background py-12 md:py-16 min-h-[700px] md:min-h-[400px]">
      <div className="container mx-auto grid gap-10 px-4 md:px-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)]">
        <div className="flex max-w-sm flex-col gap-4">
          <Link href="/" className="text-xl font-bold tracking-tight">
            <span className="text-foreground">AI</span>
            <span className="text-signal-cyan drop-shadow-[0_0_10px_rgba(0,229,255,0.45)]">Fresh</span>
            <span className="text-signal-cyan">Wire</span>
          </Link>
          <p className="text-sm text-foreground-secondary">
            Latest AI news, verified fast. AIFreshWire tracks what changed in AI today with source evidence, Signal Scores, and Confidence Scores.
          </p>
          <p className="text-xs leading-5 text-foreground-muted">
            Market data is provided for informational purposes only and is not financial advice.
          </p>
          <div className="rounded-lg border border-border-subtle bg-surface/60 p-4">
            <p className="text-sm font-bold text-foreground">Get the daily AI brief</p>
            <p className="mt-1 text-xs leading-5 text-foreground-secondary">
              What changed in AI today - ranked, verified, and summarized in under 3 minutes.
            </p>
            <NewsletterSignup sourcePage="footer" compact className="mt-4" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-foreground">Platform</span>
            <Link href="/briefing" className="text-foreground-secondary hover:text-signal-cyan">Today&apos;s Brief</Link>
            <Link href="/latest" className="text-foreground-secondary hover:text-signal-cyan">Latest AI News</Link>
            <Link href="/analysis" className="text-foreground-secondary hover:text-signal-cyan">Analysis</Link>
            <Link href="/search" className="text-foreground-secondary hover:text-signal-cyan">Search</Link>
            <Link href="/newsletter" className="text-foreground-secondary hover:text-signal-cyan">Newsletter</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-foreground">Monetization</span>
            <Link href="/advertise" className="text-foreground-secondary hover:text-signal-cyan">Advertise</Link>
            <Link href="/pro" className="text-foreground-secondary hover:text-signal-cyan">AIFreshWire Pro</Link>
            <Link href="/intelligence-brief" className="text-foreground-secondary hover:text-signal-cyan">Intelligence Brief</Link>
            <Link href="/submit-tool" className="text-foreground-secondary hover:text-signal-cyan">Submit AI Tool</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-foreground">Company</span>
            <Link href="/contact" className="text-foreground-secondary hover:text-signal-cyan">Contact</Link>
            <Link href="/creators" className="text-foreground-secondary hover:text-signal-cyan">Creators</Link>
            <Link href="/pro" className="text-foreground-secondary hover:text-signal-cyan">Pro Waitlist</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-foreground">Legal</span>
            <Link href="/disclosure" className="text-foreground-secondary hover:text-signal-cyan">Disclosure Policy</Link>
            <Link href="/disclosure" className="text-foreground-secondary hover:text-signal-cyan">Verification Ethics</Link>
            <Link href="/disclosure" className="text-foreground-secondary hover:text-signal-cyan">Sponsored Content</Link>
          </div>
        </div>
      </div>
      <div className="container mx-auto mt-12 border-t border-border-subtle px-4 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-foreground-muted">
        <div className="flex flex-col gap-1">
          <div>&copy; {new Date().getFullYear()} AIFreshWire. All rights reserved.</div>
          <div>
            Developed by <a href="https://www.gerquiaabner.com/" target="_blank" rel="noopener noreferrer" className="text-foreground-secondary hover:text-signal-cyan transition-colors">GerQuia Abner</a>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <a href="https://x.com/AIFreshWire" target="_blank" rel="noopener noreferrer" className="hover:text-signal-cyan transition-colors" aria-label="X (formerly Twitter)">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M4 4l11.733 16h4.267l-11.733 -16z"></path>
              <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"></path>
            </svg>
          </a>
          <a href="https://www.facebook.com/AIFreshWire/" target="_blank" rel="noopener noreferrer" className="hover:text-signal-cyan transition-colors" aria-label="Facebook">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
