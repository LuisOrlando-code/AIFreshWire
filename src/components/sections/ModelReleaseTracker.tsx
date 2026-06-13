import * as React from "react"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { WatchlistEmptyState } from "@/components/sections/WatchlistEmptyState"
import { isModelReleaseSignal } from "@/lib/intelligence/moduleRules"
import { AiNewsArticle } from "@/lib/types/ai-news"

export function ModelReleaseTracker({ articles }: { articles: AiNewsArticle[] }) {
  const models = articles.filter(isModelReleaseSignal).slice(0, 5)

  return (
    <DashboardCard title="Model Release Tracker">
      <div className="flex flex-col gap-4 mt-2">
        {models.length === 0 ? (
          <WatchlistEmptyState label="No model releases have cleared the relevance filter yet." />
        ) : models.map(article => (
          <div key={article.id} className="flex flex-col gap-1 border-b border-border-subtle pb-3 last:border-0 last:pb-0">
            <h4 className="text-sm font-bold text-foreground hover:text-signal-cyan transition-colors">
              <a href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</a>
            </h4>
            <div className="flex justify-between items-center text-[10px] text-foreground-muted mt-1">
              <span>{article.sourceName}</span>
              <span className="font-mono text-signal-cyan">{Math.round(article.impactScore)} SG</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  )
}
