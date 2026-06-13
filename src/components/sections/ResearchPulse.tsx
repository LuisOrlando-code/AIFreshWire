import * as React from "react"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { WatchlistEmptyState } from "@/components/sections/WatchlistEmptyState"
import { isResearchSignal } from "@/lib/intelligence/moduleRules"
import { AiNewsArticle } from "@/lib/types/ai-news"

export function ResearchPulse({ articles }: { articles: AiNewsArticle[] }) {
  const research = articles.filter(isResearchSignal).slice(0, 4)

  return (
    <DashboardCard title="Research Pulse">
      <div className="flex flex-col gap-4 mt-2">
        {research.length === 0 ? (
          <WatchlistEmptyState label="No research stories have cleared the relevance filter yet." />
        ) : research.map(article => (
          <div key={article.id} className="flex flex-col gap-1 border-b border-border-subtle pb-3 last:border-0 last:pb-0">
            <h4 className="text-sm font-bold text-foreground hover:text-signal-cyan transition-colors">
              <a href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</a>
            </h4>
            <p className="text-xs text-foreground-secondary line-clamp-2 mt-1">{article.summary}</p>
            <div className="flex justify-between items-center text-[10px] text-foreground-muted mt-2">
              <span>{article.sourceName}</span>
              <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  )
}
