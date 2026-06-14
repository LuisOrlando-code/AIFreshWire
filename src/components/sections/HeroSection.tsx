import * as React from "react"
import Link from "next/link"
import { ArrowRight, ExternalLink, Star } from "lucide-react"
import { ScoreBadge } from "@/components/cards/ScoreBadge"
import { VerificationBadge } from "@/components/cards/VerificationBadge"
import { AiNewsArticle } from "@/lib/types/ai-news"

type HeroSectionProps = {
  articles: AiNewsArticle[]
  renderedAt: string
  metrics: {
    lastUpdated: string
    sourcesScanned: number | null
    trackedToday: number | null
    newLastHour: number | null
  }
}

function timeAgo(dateStr: string, renderedAt: string) {
  const diff = new Date(renderedAt).getTime() - new Date(dateStr).getTime()
  const minutes = Math.max(0, Math.floor(diff / 60000))
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}


export function HeroSection({ articles, metrics, renderedAt }: HeroSectionProps) {
  const now = new Date(renderedAt).getTime();
  
  // Priority 1: explicitly featured articles
  const featuredArticles = articles.filter((a) => a.isFeatured);
  
  // Priority 2: Highly verified/official, decent confidence, and strictly recent (last 72 hours)
  const verifiedArticles = articles
    .filter((article) => {
      if (article.isFeatured) return false;
      if (article.confidenceScore < 60) return false; // Filter low confidence out of LIVE preview
      
      const hoursOld = (now - new Date(article.publishedAt).getTime()) / (1000 * 60 * 60);
      if (hoursOld > 72) return false; // Hide stale news
      
      return (article.verificationStatus === "verified" || article.isOfficialSource || article.isPrimarySource || (article.aiRelevanceScore || 0) >= 80);
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  let heroFeedArticles = [...featuredArticles, ...verifiedArticles];

  // Fill remaining slots with the newest high-confidence articles to keep it feeling "LIVE"
  if (heroFeedArticles.length < 4) {
    const recentFallback = articles
      .filter((a) => a.confidenceScore >= 60 && !heroFeedArticles.find((h) => h.id === a.id))
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    heroFeedArticles = [...heroFeedArticles, ...recentFallback];
  }

  const finalFeed = heroFeedArticles.slice(0, 4);
  const leadArticle = finalFeed[0] || articles[0];
  const supportingArticles = finalFeed.slice(1);

  return (
    <div className="relative z-10 grid grid-cols-1 gap-8 lg:gap-10 lg:grid-cols-12 lg:items-center pt-4 pb-12">
      {/* Left Column: Copy & CTAs */}
      <div className="lg:col-span-7 flex flex-col justify-center">
        
        {/* Terminal Status Eyebrow */}
        <div className="mb-6 flex items-center gap-3 font-mono text-[10px] sm:text-xs font-bold tracking-widest text-signal-cyan">
          <div className="flex h-2 w-2 items-center justify-center">
            <span className="absolute h-2 w-2 animate-ping rounded-full bg-signal-cyan opacity-75"></span>
            <span className="relative h-1.5 w-1.5 rounded-full bg-signal-cyan"></span>
          </div>
          <span>LIVE</span>
          <span className="text-foreground-muted opacity-50">/</span>
          <span>SIGNAL ACTIVE</span>
          {metrics.sourcesScanned !== null && (
            <>
              <span className="text-foreground-muted opacity-50">/</span>
              <span className="text-foreground-secondary">{metrics.sourcesScanned} SOURCES</span>
            </>
          )}
        </div>

        <h1 className="mb-6 max-w-4xl text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem] font-bold leading-[1.05] tracking-tight text-foreground font-display">
          Latest AI News, Ranked by What Matters
        </h1>

        <p className="mb-8 text-base sm:text-lg text-foreground-secondary leading-relaxed max-w-xl">
          AIFreshWire tracks model releases, AI company moves, research papers, tools, funding, and policy shifts &mdash; then ranks each story by source evidence, Signal Score, and Confidence Score.
        </p>

        {/* Horizontal Live Signal Bar */}
        <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-border-subtle bg-surface/30 px-5 py-3.5 max-w-xl">
          {metrics.trackedToday !== null && (
            <>
              <div className="flex flex-col">
                <span className="font-mono text-2xl font-bold text-foreground leading-none">{metrics.trackedToday}</span>
                <span className="mt-1 text-[10px] uppercase tracking-wider text-foreground-muted">Signals Today</span>
              </div>

              <div className="h-10 w-[1px] bg-border-subtle hidden sm:block"></div>
            </>
          )}
          
          {metrics.newLastHour !== null && (
            <div className="flex flex-col">
              <span className="font-mono text-2xl font-bold text-signal-cyan leading-none">+{metrics.newLastHour}</span>
              <span className="mt-1 text-[10px] uppercase tracking-wider text-foreground-muted">New This Hour</span>
            </div>
          )}

          {metrics.newLastHour !== null && <div className="h-10 w-[1px] bg-border-subtle hidden sm:block"></div>}

          <div className="flex flex-col justify-center h-full pt-1">
             <div className="inline-flex items-center gap-1.5 rounded-sm bg-signal-cyan/10 px-2 py-1 text-[10px] font-mono text-signal-cyan">
                Last verified {timeAgo(metrics.lastUpdated, renderedAt)}
             </div>
          </div>
        </div>

        {/* Consolidated CTAs */}
        <div className="max-w-2xl">
          <div className="flex flex-col sm:flex-row items-center gap-3">
             <Link
              href="/briefing"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-signal-cyan px-8 text-sm font-bold tracking-wide text-background transition-colors hover:bg-signal-cyan-soft sm:w-auto shrink-0"
            >
              Read Today&apos;s Brief <ArrowRight className="h-4 w-4" />
            </Link>
            
            <form action="/api/newsletter" method="POST" className="relative flex w-full h-12 items-center overflow-hidden rounded border border-border-subtle bg-background transition-colors focus-within:border-signal-cyan focus-within:glow-cyan">
                <input
                  type="email"
                  name="email"
                  placeholder="Get the daily email brief..."
                  required
                  className="h-full w-full bg-transparent px-4 py-2 text-sm text-foreground outline-none placeholder:text-foreground-muted"
                />
                <button
                  type="submit"
                  className="h-full border-l border-border-subtle bg-surface px-6 text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:bg-surface-elevated hover:text-signal-cyan"
                >
                  Join
                </button>
            </form>
          </div>
          <p className="mt-3 text-xs text-foreground-muted">
            Free daily intelligence. No spam. Unsubscribe anytime.
          </p>
        </div>
      </div>

      {/* Right Column: Live Feed Panel */}
      <div className="lg:col-span-5 relative">
        
        {/* Subtle background glow */}
        <div className="absolute -inset-1 rounded-xl bg-signal-cyan/5 blur-2xl"></div>

        <div className="relative flex flex-col rounded-xl border border-signal-cyan/30 bg-background/95 shadow-[0_0_60px_rgba(0,229,255,0.05)] overflow-hidden">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-5 py-3">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest text-foreground">
              <span className="h-2 w-2 animate-pulse rounded-full bg-signal-green"></span>
              LIVE INTELLIGENCE PREVIEW
            </div>
            <div className="font-mono text-[10px] text-foreground-muted">
              {new Date(renderedAt).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })} UTC
            </div>
          </div>

          {leadArticle ? (
            <div className="flex flex-col">
              {/* Lead Article */}
              <div className="p-5 sm:p-6 bg-surface/20">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {leadArticle.isSponsored ? (
                    <span className="flex items-center gap-1 rounded-sm bg-[#FFD700]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#FFD700] border border-[#FFD700]/30 animate-pulse">
                      <Star className="h-2.5 w-2.5 fill-[#FFD700]" />
                      Sponsored
                    </span>
                  ) : leadArticle.isFeatured ? (
                    <span className="flex items-center gap-1 rounded-sm bg-signal-amber/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-signal-amber border border-signal-amber/30">
                      <Star className="h-2.5 w-2.5 fill-signal-amber" />
                      Featured
                    </span>
                  ) : null}
                  <span className="rounded-sm bg-signal-cyan/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-signal-cyan">
                    {leadArticle.category}
                  </span>
                  <VerificationBadge status={leadArticle.verificationStatus} />
                  <ScoreBadge type="confidence" score={leadArticle.confidenceScore} />
                </div>

                <Link href={`/news/${leadArticle.slug}`} className="group block mb-4">
                  <h2 className="text-xl sm:text-2xl font-bold leading-snug text-foreground transition-colors group-hover:text-signal-cyan font-display">
                    {leadArticle.title}
                  </h2>
                </Link>

                <div className="flex items-center justify-between text-xs border-t border-border-subtle pt-4 mt-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-surface border border-border-subtle text-[10px] font-bold text-foreground">
                      {leadArticle.sourceName.charAt(0)}
                    </div>
                    <span className="font-medium text-foreground-secondary">{leadArticle.sourceName}</span>
                    <span className="text-foreground-muted">/</span>
                    <span className="text-foreground-muted">{timeAgo(leadArticle.publishedAt, renderedAt)}</span>
                  </div>
                  <a
                    href={leadArticle.sourceUrl || leadArticle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground-muted hover:text-signal-cyan transition-colors"
                    title="Original Source"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Supporting Articles List */}
              {supportingArticles.length > 0 && (
                <div className="flex flex-col divide-y divide-border-subtle border-t border-border-subtle bg-background">
                  {supportingArticles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/news/${article.slug}`}
                      className="group relative flex flex-col p-4 sm:px-6 transition-colors hover:bg-surface/30"
                    >
                      {/* Left color accent on hover */}
                      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-signal-cyan opacity-0 transition-opacity group-hover:opacity-100"></div>
                      
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="line-clamp-2 text-sm font-medium leading-relaxed text-foreground-secondary transition-colors group-hover:text-foreground">
                          {article.title}
                        </h3>
                        <div className="shrink-0 pt-0.5">
                          <span className="inline-flex items-center rounded-sm border border-signal-green/20 bg-signal-green/5 px-1.5 py-0.5 text-[9px] font-mono font-bold text-signal-green">
                            {article.confidenceScore}%
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-[10px] text-foreground-muted uppercase tracking-wide">
                        <span>{article.sourceName}</span>
                        <span>/</span>
                        <span>{timeAgo(article.publishedAt, renderedAt)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-foreground-muted">
              Run <span className="font-mono text-foreground">npm run news:refresh</span> to populate the live feed.
            </div>
          )}
          
          <div className="border-t border-border-subtle bg-surface-elevated/30 p-3 text-center">
             <Link href="/latest" className="text-[10px] font-bold uppercase tracking-widest text-signal-cyan hover:text-signal-cyan-soft transition-colors inline-flex items-center gap-1.5">
                View All Intelligence <ArrowRight className="h-3 w-3" />
             </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
