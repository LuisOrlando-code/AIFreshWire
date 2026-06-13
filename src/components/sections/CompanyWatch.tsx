import * as React from "react"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { WatchlistEmptyState } from "@/components/sections/WatchlistEmptyState"
import { isCompanyWatchSignal } from "@/lib/intelligence/moduleRules"
import { AiNewsArticle } from "@/lib/types/ai-news"

export function CompanyWatch({ articles }: { articles: AiNewsArticle[] }) {
  const companies = articles.filter(isCompanyWatchSignal).slice(0, 5)

  return (
    <DashboardCard title="Company Watch">
      <div className="flex flex-col gap-4 mt-2">
        {companies.length === 0 ? (
          <WatchlistEmptyState label="No company moves have cleared the relevance filter yet." />
        ) : companies.map(article => (
          <div key={article.id} className="flex flex-col gap-1 border-b border-border-subtle pb-3 last:border-0 last:pb-0">
            <h4 className="text-sm font-bold text-foreground hover:text-signal-cyan transition-colors">
              <a href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</a>
            </h4>
            <div className="flex justify-between items-center text-[10px] text-foreground-muted mt-1">
              <span className="uppercase text-signal-cyan tracking-wider">{article.company || article.sourceName}</span>
              <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  )
}
