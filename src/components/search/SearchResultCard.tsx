'use client';

import * as React from 'react';
import Link from 'next/link';
import { AiNewsArticle } from '@/lib/types/ai-news';
import { Badge } from '@/components/ui/Badge';
import { ExternalLink, ArrowRight } from 'lucide-react';

interface SearchResultCardProps {
  article: AiNewsArticle;
  query?: string;
}

function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Wrap matched terms in a <mark> element for visual highlighting */
function Highlight({ text, query }: { text: string; query?: string }) {
  if (!query || !text) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="bg-signal-cyan/20 text-signal-cyan rounded-sm px-0.5 not-italic font-semibold">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function SignalBar({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-mono">
      <span className={`${color} font-semibold tabular-nums`}>{score}</span>
      <span className="text-foreground-muted">{label}</span>
    </div>
  );
}

const CATEGORY_COLORS: Record<string, string> = {
  models: 'bg-violet-500/15 text-violet-400 border-violet-500/20',
  research: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  policy: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  tools: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  funding: 'bg-green-500/15 text-green-400 border-green-500/20',
  chips: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
  safety: 'bg-red-500/15 text-red-400 border-red-500/20',
  'open-source': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
  companies: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
};

export function SearchResultCard({ article, query }: SearchResultCardProps) {
  const catColor = CATEGORY_COLORS[article.category] ?? 'bg-surface-elevated text-foreground-muted border-border-subtle';
  const blurb = article.dek || article.summary;

  return (
    <article className="group flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface p-5 transition-all duration-150 hover:border-signal-cyan/30 hover:bg-surface-elevated/40 hover:shadow-lg hover:shadow-black/10">
      {/* Top row */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${catColor}`}>
            {article.category}
          </span>
          {article.sourceName && (
            <span className="text-xs text-foreground-muted truncate max-w-[160px]">{article.sourceName}</span>
          )}
          {article.publishedAt && (
            <span className="text-xs text-foreground-muted opacity-60">{timeAgo(article.publishedAt)}</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {typeof article.signalScore === 'number' && (
            <SignalBar score={article.signalScore} label="SIG" color="text-signal-green" />
          )}
          {typeof article.confidenceScore === 'number' && (
            <SignalBar score={article.confidenceScore} label="CONF" color="text-signal-cyan" />
          )}
        </div>
      </div>

      {/* Title */}
      <h3 className="text-base md:text-lg font-bold leading-snug text-foreground font-display group-hover:text-signal-cyan transition-colors">
        <Highlight text={article.title} query={query} />
      </h3>

      {/* Summary */}
      {blurb && (
        <p className="text-sm text-foreground-secondary leading-relaxed line-clamp-2">
          <Highlight text={blurb} query={query} />
        </p>
      )}

      {/* Tags */}
      {(article.company || article.modelName || (article.signalTags && article.signalTags.length > 0)) && (
        <div className="flex flex-wrap gap-1.5 mt-0.5">
          {article.company && (
            <Badge variant="default" className="text-[10px] font-medium">
              {article.company}
            </Badge>
          )}
          {article.modelName && (
            <Badge variant="default" className="text-[10px] font-medium">
              {article.modelName}
            </Badge>
          )}
          {article.signalTags?.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="default" className="text-[10px] opacity-60">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Footer links */}
      <div className="flex items-center gap-4 text-sm font-medium pt-1 border-t border-border-subtle/50 mt-1">
        <Link
          href={`/article/${article.slug}`}
          className="inline-flex items-center gap-1.5 text-signal-cyan hover:underline"
        >
          Read Brief <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        {article.url && (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-foreground-muted hover:text-foreground hover:underline"
          >
            Source <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </article>
  );
}
