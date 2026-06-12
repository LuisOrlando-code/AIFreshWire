import * as React from "react"
import { Metadata } from "next"
import Link from "next/link"

import { NewsletterSignup } from "@/components/forms/NewsletterSignup"
import { getTopClusters } from "@/lib/data/fetchFromSupabase"

export const metadata: Metadata = {
  title: "Today's AI Brief | AIFreshWire",
  description: "AIFreshWire's daily AI brief ranks the latest model releases, research, company moves, tools, funding, and policy updates.",
}

export default async function BriefingPage() {
  const topClusters = await getTopClusters(10)

  if (!topClusters || topClusters.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="mb-4 font-display text-3xl font-bold text-foreground">Today&apos;s AI Brief</h1>
        <p className="text-foreground-muted">No source-backed briefing is available yet. Run a news refresh and check back shortly.</p>
        <div className="mx-auto mt-8 max-w-md rounded-lg border border-border-subtle bg-surface p-5">
          <p className="text-sm font-bold text-foreground">Get the daily AI brief</p>
          <p className="mt-2 text-sm text-foreground-secondary">
            What changed in AI today - ranked, verified, and summarized in under 3 minutes.
          </p>
          <NewsletterSignup sourcePage="briefing_empty" compact className="mt-4" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <header className="mb-12 border-b border-border-subtle pb-8">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-signal-cyan/20 bg-signal-cyan/5 px-3 py-1 text-xs font-bold uppercase tracking-wider text-signal-cyan">
          <span className="h-2 w-2 animate-pulse rounded-full bg-signal-cyan" />
          Latest AI news, verified fast
        </div>
        <h1 className="mb-4 font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl">
          Today&apos;s AI Brief
        </h1>
        <p className="text-xl text-foreground-secondary">
          {new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </header>

      <div className="space-y-12">
        {topClusters.map((cluster) => cluster.primaryArticle && (
          <section key={cluster.id} className="relative pl-6 sm:pl-8">
            <div className="absolute bottom-0 left-0 top-2 w-px bg-border-subtle" />
            <div className="absolute left-[-4px] top-2 h-2 w-2 rounded-full bg-signal-cyan" />

            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-signal-cyan">
                {cluster.category}
              </span>
              <span className="text-xs text-foreground-muted">
                Signal: {Math.round(cluster.highestSignalScore)} | Conf: {Math.round(cluster.confidenceScore)}%
              </span>
            </div>

            <h2 className="mb-4 font-display text-2xl font-bold text-foreground transition-colors hover:text-signal-cyan sm:text-3xl">
              <Link href={`/article/${cluster.primaryArticle.slug}`}>
                {cluster.clusterTitle}
              </Link>
            </h2>

            {cluster.primaryArticle.whyItMatters && cluster.primaryArticle.whyItMatters.length > 0 ? (
              <div className="mb-4 rounded-lg border border-border-subtle bg-surface p-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-foreground-muted">Why It Matters</h3>
                <ul className="space-y-2">
                  {cluster.primaryArticle.whyItMatters.map((point, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-foreground-secondary">
                      <span className="mt-1 text-signal-cyan">&bull;</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mb-4 text-base leading-relaxed text-foreground-secondary">
                {cluster.primaryArticle.dek || cluster.primaryArticle.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-foreground-muted">Source:</span>
                <span className="rounded bg-surface px-2 py-1 text-xs font-medium text-foreground-secondary">
                  {cluster.primaryArticle.sourceName}
                </span>
              </div>
              <Link
                href={`/article/${cluster.primaryArticle.slug}`}
                className="text-sm font-medium text-signal-cyan hover:underline"
              >
                Deep Dive &rarr;
              </Link>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-12 rounded-lg border border-signal-cyan/20 bg-signal-cyan/10 p-6">
        <h2 className="text-xl font-bold text-foreground">Get the daily AI brief</h2>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          What changed in AI today - ranked, verified, and summarized in under 3 minutes.
        </p>
        <NewsletterSignup sourcePage="briefing_bottom" className="mt-5 max-w-xl" />
      </section>
    </div>
  )
}
