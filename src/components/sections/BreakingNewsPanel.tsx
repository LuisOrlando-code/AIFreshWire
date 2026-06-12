import * as React from "react"
import { breakingNews } from "@/lib/data/news"
import { NewsCard } from "@/components/cards/NewsCard"

export function BreakingNewsPanel() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-border-subtle pb-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-signal-red animate-pulse" />
          Live Breaking
        </h2>
      </div>
      <div className="flex flex-col gap-3">
        {breakingNews.map((news) => (
          <NewsCard key={news.id} {...news} />
        ))}
      </div>
    </div>
  )
}
