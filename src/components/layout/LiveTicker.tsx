import * as React from "react"

import { AiNewsArticle } from "@/lib/types/ai-news"

export function LiveTicker({ articles }: { articles: AiNewsArticle[] }) {
  if (!articles || articles.length === 0) return null
  
  const tickerItems = articles.slice(0, 10)

  return (
    <div className="w-full border-b border-border-subtle bg-background-secondary py-1.5 overflow-hidden flex">
      <div className="flex min-w-max animate-ticker hover:[animation-play-state:paused]">
        {tickerItems.map((item) => (
          <div key={item.id} className="flex items-center mr-8">
            <span className="h-2 w-2 rounded-full bg-signal-cyan mr-3 shadow-[0_0_8px_rgba(0,229,255,0.8)]"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-signal-cyan mr-3">
              {item.sourceName}
            </span>
            <span className="text-sm text-foreground-secondary font-medium mr-3 hover:text-foreground transition-colors cursor-pointer line-clamp-1 max-w-sm">
              <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a>
            </span>
            <span className="text-xs text-foreground-muted font-mono">{Math.round(item.impactScore)} SG</span>
          </div>
        ))}
      </div>
    </div>
  )
}
