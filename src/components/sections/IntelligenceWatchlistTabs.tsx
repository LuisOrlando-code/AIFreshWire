"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Radio } from "lucide-react"

import { ScoreBadge } from "@/components/cards/ScoreBadge"
import { VerificationBadge } from "@/components/cards/VerificationBadge"
import {
  isCompanyWatchSignal,
  isModelReleaseSignal,
  isPolicySignal,
  isResearchSignal,
  isToolSignal,
} from "@/lib/intelligence/moduleRules"
import { AiNewsArticle } from "@/lib/types/ai-news"
import { cn } from "@/lib/utils"

type WatchlistConfig = {
  id: string
  label: string
  description: string
  filter: (article: AiNewsArticle) => boolean
}

const WATCHLISTS: WatchlistConfig[] = [
  {
    id: "models",
    label: "Model Releases",
    description: "New models, benchmarks, open weights, and capability shifts.",
    filter: isModelReleaseSignal,
  },
  {
    id: "companies",
    label: "Company Watch",
    description: "Strategic moves, partnerships, funding, and platform changes.",
    filter: isCompanyWatchSignal,
  },
  {
    id: "research",
    label: "Research Pulse",
    description: "Papers, technical reports, evaluations, and lab signals.",
    filter: isResearchSignal,
  },
  {
    id: "tools",
    label: "Tool Radar",
    description: "Developer tools, repos, APIs, and applied AI products.",
    filter: isToolSignal,
  },
  {
    id: "policy",
    label: "Policy Watch",
    description: "Regulation, safety, courts, copyright, and public-sector moves.",
    filter: isPolicySignal,
  },
]

function getSummary(article: AiNewsArticle) {
  return article.dek || article.summary || article.whyItMatters?.[0] || "Source-backed signal tracked by AIFreshWire."
}

export function IntelligenceWatchlistTabs({ articles }: { articles: AiNewsArticle[] }) {
  const [activeId, setActiveId] = React.useState(WATCHLISTS[0].id)
  const active = WATCHLISTS.find((watchlist) => watchlist.id === activeId) || WATCHLISTS[0]
  const rows = articles
    .filter(active.filter)
    .sort((a, b) => b.signalScore - a.signalScore)
    .slice(0, 6)

  return (
    <section className="border-t border-border-subtle pt-10">
      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.42fr)] lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-signal-cyan">Intelligence Explorer</p>
          <h2 className="mt-2 text-3xl font-bold text-foreground">Track the areas moving fastest</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Switch lanes without turning the homepage into five narrow databases. Each lane surfaces the strongest current signals.
          </p>
        </div>
        <Link href="/search" className="inline-flex items-center gap-2 justify-self-start text-sm font-bold text-signal-cyan hover:underline lg:justify-self-end">
          Search all intelligence
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="rounded-xl border border-border-subtle bg-surface/55 p-3 sm:p-4">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2" aria-label="Watchlist lanes">
          {WATCHLISTS.map((watchlist) => (
            <button
              key={watchlist.id}
              type="button"
              onClick={() => setActiveId(watchlist.id)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors",
                activeId === watchlist.id
                  ? "border-signal-cyan bg-signal-cyan text-background"
                  : "border-border-subtle bg-background/60 text-foreground-secondary hover:border-signal-cyan/35 hover:text-foreground",
              )}
            >
              {watchlist.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="rounded-lg border border-white/5 bg-background/50 p-4">
            <p className="text-sm font-bold text-foreground">{active.label}</p>
            <p className="mt-2 text-sm leading-6 text-foreground-secondary">{active.description}</p>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-foreground-muted">
              {rows.length} active signal{rows.length === 1 ? "" : "s"}
            </p>
          </div>

          {rows.length === 0 ? (
            <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-dashed border-border-subtle bg-background/35 p-8 text-center">
              <div>
                <Radio className="mx-auto h-7 w-7 text-foreground-muted" />
                <p className="mt-3 text-sm font-bold text-foreground">No strong signals in this lane yet</p>
                <p className="mt-1 text-sm text-foreground-secondary">AIFreshWire will surface items here when source evidence clears the filter.</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {rows.map((article) => (
                <Link
                  key={article.id}
                  href={`/article/${article.slug}`}
                  className="group rounded-lg border border-border-subtle bg-background/45 p-4 transition-colors hover:border-signal-cyan/35 hover:bg-background/70"
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <VerificationBadge status={article.verificationStatus} />
                    <ScoreBadge type="signal" score={article.signalScore} />
                  </div>
                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:text-signal-cyan">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-foreground-secondary">{getSummary(article)}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 text-xs text-foreground-muted">
                    <span className="truncate">{article.sourceName}</span>
                    <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
