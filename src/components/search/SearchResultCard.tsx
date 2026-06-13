import * as React from "react"
import Link from "next/link"
import { AiNewsArticle } from "@/lib/types/ai-news"
import { Badge } from "@/components/ui/Badge"
import { VerificationBadge } from "@/components/cards/VerificationBadge"

interface SearchResultCardProps {
  article: AiNewsArticle
}

function timeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return `${days}d`
}

export function SearchResultCard({ article }: SearchResultCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-5 transition-colors hover:border-border-strong">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Badge variant="cyan" className="uppercase tracking-wider text-[10px]">
            {article.category}
          </Badge>
          <span className="text-xs text-foreground-muted">
            {article.sourceName} / {timeAgo(article.publishedAt)} ago
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-signal-green">
            SIG {article.signalScore}
          </span>
          <span className="text-signal-cyan">
            Source Confidence {article.confidenceScore}%
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold leading-tight text-foreground font-display">
          {article.title}
        </h3>
        {(article.dek || article.summary) && (
          <p className="mt-2 line-clamp-2 text-sm text-foreground-secondary">
            {article.dek || article.summary}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-1">
        <VerificationBadge status={article.verificationStatus} />
        {article.company && (
          <Badge variant="default" className="text-[10px]">
            {article.company}
          </Badge>
        )}
        {article.modelName && (
          <Badge variant="default" className="text-[10px]">
            {article.modelName}
          </Badge>
        )}
        {article.signalTags?.map((tag) => (
          <Badge key={tag} variant="default" className="text-[10px] opacity-70">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="mt-2 flex items-center gap-4 text-sm font-medium">
        <Link
          href={`/article/${article.slug}`}
          className="text-signal-cyan hover:underline"
        >
          Read AI Brief
        </Link>
        {article.url && (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground-muted hover:text-foreground hover:underline"
          >
            Read Original
          </a>
        )}
      </div>
    </article>
  )
}
