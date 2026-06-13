import * as React from "react"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { WatchlistEmptyState } from "@/components/sections/WatchlistEmptyState"
import { AiNewsArticle } from "@/lib/types/ai-news"

export function ToolRadar({ articles }: { articles: AiNewsArticle[] }) {
  const tools = articles.filter(a => a.category === 'tools' || a.rawProvider === 'github' || a.rawProvider === 'devto').slice(0, 4)

  return (
    <DashboardCard title="Tool Radar">
      <div className="flex flex-col gap-4 mt-2">
        {tools.length === 0 ? (
          <WatchlistEmptyState label="No tool stories have cleared the relevance filter yet." />
        ) : tools.map(article => (
          <div key={article.id} className="flex flex-col gap-1 border-b border-border-subtle pb-3 last:border-0 last:pb-0">
            <h4 className="text-sm font-bold text-foreground hover:text-signal-cyan transition-colors">
              <a href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</a>
            </h4>
            <div className="flex justify-between items-center text-[10px] text-foreground-muted mt-2">
              <span className="bg-surface px-1.5 py-0.5 rounded text-foreground-secondary">{article.sourceName}</span>
              <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  )
}
