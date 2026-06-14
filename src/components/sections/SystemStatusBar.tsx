import * as React from "react"
import Link from "next/link"
import { ArrowRight, Gauge, RadioTower, ShieldCheck, TrendingUp } from "lucide-react"

import { AiNewsArticle } from "@/lib/types/ai-news"

type SystemStatusBarProps = {
  articles: AiNewsArticle[]
  metrics: {
    lastUpdated: string
    sourcesScanned: number | null
    trackedToday: number | null
    newLastHour: number | null
  }
  sourceHealth: {
    failedProviders: number
    totalCount: number
    lastSuccessfulIngest: string
  }
  risingEntities: { name: string; count: number; velocity?: string }[]
  renderedAt: string
}

function timeAgo(value: string, renderedAt: string) {
  const diff = new Date(renderedAt).getTime() - new Date(value).getTime()
  const minutes = Math.max(0, Math.floor(diff / 60000))
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function getAverageConfidence(articles: AiNewsArticle[]) {
  const scored = articles.filter((article) => typeof article.confidenceScore === "number")
  if (scored.length === 0) return null
  return Math.round(scored.reduce((sum, article) => sum + article.confidenceScore, 0) / scored.length)
}

export function SystemStatusBar({
  articles,
  metrics,
  sourceHealth,
  risingEntities,
  renderedAt,
}: SystemStatusBarProps) {
  const avgConfidence = getAverageConfidence(articles)
  const topEntity = risingEntities[0]
  const sourceCount = metrics.sourcesScanned ?? sourceHealth.totalCount
  const lastIngest = sourceHealth.lastSuccessfulIngest || metrics.lastUpdated

  let formattedSourceCount = sourceCount ? `${sourceCount}` : "Live"
  if (sourceCount && sourceCount >= 1000) {
    formattedSourceCount = `${Math.floor(sourceCount / 1000)}k+`
  }

  const stats = [
    {
      icon: RadioTower,
      label: "Sources monitored",
      value: formattedSourceCount,
    },
    {
      icon: TrendingUp,
      label: "Signals today",
      value: metrics.trackedToday !== null ? `${metrics.trackedToday}` : "Tracking",
    },
    {
      icon: ShieldCheck,
      label: "Avg confidence",
      value: avgConfidence !== null ? `${avgConfidence}%` : "Source-bound",
    },
    {
      icon: Gauge,
      label: "Top rising entity",
      value: topEntity ? topEntity.name : "Monitoring",
    },
  ]

  return (
    <section className="border-b border-border-subtle bg-background-secondary/70">
      <div className="container mx-auto px-4 py-5 md:px-8">
        <div className="grid gap-4 rounded-xl border border-border-subtle bg-surface/55 p-4 lg:grid-cols-[220px_minmax(0,1fr)_220px] lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-signal-cyan">
              System Intelligence
            </p>
            <p className="mt-1 text-sm text-foreground-secondary">
              Live status, compressed for the public brief.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 rounded-lg border border-white/5 bg-background/50 px-3 py-3">
                <Icon className="h-4 w-4 shrink-0 text-signal-cyan" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{value}</p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-foreground-muted">{label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-signal-green/20 bg-signal-green/5 px-3 py-3">
            <p className="text-sm font-bold text-foreground">
              Source health {sourceHealth.failedProviders > 0 ? "watching" : "nominal"}
            </p>
            <p className="mt-1 text-xs leading-5 text-foreground-secondary">
              Last ingest {timeAgo(lastIngest, renderedAt)}
            </p>
            <Link href="/admin/source-health" className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-signal-cyan hover:underline">
              Review health
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
