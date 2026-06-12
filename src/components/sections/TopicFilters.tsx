import * as React from "react"
import Link from "next/link"
import { topics } from "@/lib/data/topics"
import { Settings2 } from "lucide-react"

export function TopicFilters() {
  return (
    <div className="flex w-full items-center gap-4 py-4 overflow-hidden border-y border-border-subtle my-6">
      <div className="flex-1 overflow-x-auto no-scrollbar">
        <div className="flex gap-2 px-1">
          {topics.map((topic, i) => (
            <Link
              key={i}
              href={`/search?q=${encodeURIComponent(topic)}`}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                i === 0 
                  ? "border-signal-cyan bg-signal-cyan/10 text-signal-cyan" 
                  : "border-border-subtle bg-transparent text-foreground-secondary hover:border-foreground-muted hover:text-foreground hover:bg-surface-elevated"
              }`}
            >
              {topic}
            </Link>
          ))}
        </div>
      </div>
      <div className="shrink-0 pl-4 border-l border-border-subtle hidden sm:block">
        <Link href="/search" className="inline-flex h-8 items-center gap-1.5 text-xs text-foreground-secondary hover:text-signal-cyan">
          <Settings2 className="h-3.5 w-3.5" />
          Customize Feed
        </Link>
      </div>
    </div>
  )
}
