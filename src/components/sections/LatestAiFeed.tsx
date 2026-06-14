"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  ExternalLink,
  Info,
  Layers3,
  Loader2,
  Radio,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { fetchMoreArticles } from "@/lib/public/actions"

import { ScoreBadge } from "@/components/cards/ScoreBadge"
import { VerificationBadge } from "@/components/cards/VerificationBadge"
import { buildArticleIntelligence } from "@/lib/intelligence/dailyBriefing"
import { articleMatchesCategoryIntent } from "@/lib/signal/categoryIntent"
import { canLeadPublicFeed, clusterArticles, hasTitleQualityRisk } from "@/lib/signal/feedQuality"
import { calculateBreakingNewsScore } from "@/lib/signal/scoreArticle"
import { canRenderOnHomepage } from "@/lib/signal/sourceEvidence"
import { formatFeedTimestamp } from "@/lib/time/display"
import { AiNewsArticle, AiNewsCategory } from "@/lib/types/ai-news"
import { cn } from "@/lib/utils"

const CATEGORIES: { label: string; value: AiNewsCategory | "all" | "developer_signals" }[] = [
  { label: "All Intelligence", value: "all" },
  { label: "Models", value: "models" },
  { label: "Companies", value: "companies" },
  { label: "Research", value: "research" },
  { label: "Tools", value: "tools" },
  { label: "Policy", value: "policy" },
  { label: "Funding", value: "funding" },
  { label: "Developer Signals", value: "developer_signals" },
]

const INITIAL_VISIBLE_COUNT = 17
const LOAD_MORE_INCREMENT = 12

type LatestAiFeedProps = {
  articles: AiNewsArticle[]
  devSignalArticles?: AiNewsArticle[]
  lockedCategory?: AiNewsCategory
  heading?: string
}

function getArticleSummary(article: AiNewsArticle) {
  return article.dek || article.summary || article.whyItMatters?.[0] || "Source-backed AI development tracked by AIFreshWire."
}

function getWhyThisIsHere(article: AiNewsArticle) {
  return buildArticleIntelligence(article).whyItMatters
}

// List of official org GitHub owners. Must match repoQuality.ts OFFICIAL_GITHUB_ORGS.
const OFFICIAL_GITHUB_ORGS = new Set([
  'openai', 'anthropics', 'google-deepmind', 'meta-llama', 'microsoft',
  'nvidia', 'huggingface', 'mistralai', 'google', 'googleapis',
  'facebookresearch', 'pytorch', 'tensorflow', 'deepseek-ai',
  'qwen-lm', 'cohere-ai', 'stabilityai', 'EleutherAI', 'allenai',
]);

function isOfficialGithubSource(article: AiNewsArticle): boolean {
  if (article.rawProvider !== 'github') return true; // non-GitHub can qualify via other means
  // Extract owner from source name or URL
  const owner = (article.sourceName || '').split('/')[0]?.toLowerCase()
    || (article.sourceUrl || '').replace('https://github.com/', '').split('/')[0]?.toLowerCase();
  return OFFICIAL_GITHUB_ORGS.has(owner);
}

function getFeedLane(article: AiNewsArticle): string {
  const isDeveloperSignal = article.contentLane === 'developer_signal' || article.signalType === 'developer_repo';

  if (isDeveloperSignal) return "Developer Signals";

  // Official Updates: only official sources AND (non-GitHub OR verified GitHub org)
  const isOfficialCandidate =
    (article.verificationStatus === "verified" || article.isOfficialSource || article.isPrimarySource)
    && isOfficialGithubSource(article)
    && article.aiRelevanceScore >= 80;

  if (isOfficialCandidate) return "Official Updates";
  if (article.category === "models") return "Model Releases";
  if (article.category === "research") return "Research Pulse";
  if (article.category === "policy" || article.category === "safety") return "Policy & Legal";
  if (article.category === "tools" || article.category === "open-source") return "Tools & Open Source";
  if (article.category === "funding" || article.category === "companies") return "Breaking AI";
  return "Adjacent Signals";
}

function groupByFeedLane(articles: AiNewsArticle[]) {
  // Developer Signals always last
  const order = ["Breaking AI", "Official Updates", "Model Releases", "Research Pulse", "Policy & Legal", "Tools & Open Source", "Adjacent Signals", "Developer Signals"];
  const groups = new Map<string, AiNewsArticle[]>()

  articles.forEach((article) => {
    const lane = getFeedLane(article)
    groups.set(lane, [...(groups.get(lane) || []), article])
  })

  return order
    .map((lane) => ({ lane, articles: groups.get(lane) || [] }))
    .filter((group) => group.articles.length > 0)
}

function getUniqueSourceCount(articles: AiNewsArticle[]) {
  return new Set(articles.map((article) => article.sourceName).filter(Boolean)).size
}

function getAverageConfidence(articles: AiNewsArticle[]) {
  if (articles.length === 0) return 0
  const total = articles.reduce((sum, article) => sum + article.confidenceScore, 0)
  return Math.round(total / articles.length)
}

function getTopTags(articles: AiNewsArticle[]) {
  const counts = new Map<string, number>()

  articles.forEach((article) => {
    article.signalTags?.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1))
    article.relatedCompanies?.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1))
    article.relatedModels?.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1))
  })

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag]) => tag)
}

function getLeadCandidate(articles: AiNewsArticle[]) {
  const trusted = articles.filter((article) => {
    const isStrongStatus = article.verificationStatus === "verified" || article.verificationStatus === "corroborated"
    return article.confidenceScore >= 75 || isStrongStatus
  })

  const candidates = trusted.length > 0 ? trusted : articles

  return [...candidates].sort((a, b) => {
    const statusBoost = (article: AiNewsArticle) =>
      article.verificationStatus === "verified" ? 18 : article.verificationStatus === "corroborated" ? 12 : 0
    const scoreA = a.confidenceScore * 1.4 + a.signalScore + statusBoost(a)
    const scoreB = b.confidenceScore * 1.4 + b.signalScore + statusBoost(b)
    return scoreB - scoreA
  })[0]
}

const GITHUB_DENSITY_CAP = 3; // max GitHub items before forcing them to "View more developer signals"

function sortForLeadPlacement(articles: AiNewsArticle[]) {
  return [...articles].sort((a, b) => {
    const statusBoost = (article: AiNewsArticle) =>
      article.verificationStatus === "verified" ? 28 : article.verificationStatus === "corroborated" ? 20 : article.isFeatured ? 16 : 0
    const recencyBoost = (article: AiNewsArticle) => {
      const ageHours = (Date.now() - new Date(article.publishedAt).getTime()) / (1000 * 60 * 60)
      return Math.max(0, 36 - Math.min(36, ageHours))
    }
    const scoreA = a.confidenceScore * 0.8 + a.signalScore * 1.1 + calculateBreakingNewsScore(a) * 0.9 + statusBoost(a) + recencyBoost(a)
    const scoreB = b.confidenceScore * 0.8 + b.signalScore * 1.1 + calculateBreakingNewsScore(b) * 0.9 + statusBoost(b) + recencyBoost(b)
    return scoreB - scoreA
  })
}

function buildClusterContext(articles: AiNewsArticle[]) {
  const clusters = clusterArticles(articles)
  const relatedById = new Map<string, AiNewsArticle[]>()
  const hiddenIds = new Set<string>()

  for (const group of clusters.values()) {
    if (group.length < 2) continue

    const sorted = [...group].sort((a, b) => {
      const scoreA = a.confidenceScore + a.signalScore + (canLeadPublicFeed(a) ? 20 : 0)
      const scoreB = b.confidenceScore + b.signalScore + (canLeadPublicFeed(b) ? 20 : 0)
      return scoreB - scoreA || new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    })
    const canonical = sorted[0]
    const related = sorted.slice(1)
    relatedById.set(canonical.id, related)
    related.forEach((article) => hiddenIds.add(article.id))
  }

  return { relatedById, hiddenIds }
}

export function LatestAiFeed({ articles: initialArticles, devSignalArticles = [], lockedCategory, heading = "Latest AI Feed" }: LatestAiFeedProps) {
  const [activeCategory, setActiveCategory] = React.useState<AiNewsCategory | "all" | "developer_signals">(lockedCategory || "all")
  const [articles, setArticles] = React.useState<AiNewsArticle[]>(initialArticles)
  const [lastPublishedAt, setLastPublishedAt] = React.useState<string | null>(
    initialArticles.length > 0 ? initialArticles[initialArticles.length - 1].publishedAt : null
  )
  const [isLoadingMore, setIsLoadingMore] = React.useState(false)
  const [hasMore, setHasMore] = React.useState(initialArticles.length >= INITIAL_VISIBLE_COUNT)
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE_COUNT)

  const handleCategoryChange = async (cat: AiNewsCategory | "all" | "developer_signals") => {
    setActiveCategory(cat)
    setIsLoadingMore(true)
    setVisibleCount(INITIAL_VISIBLE_COUNT)
    try {
      // Developer Signals tab shows only dev signal items
      if (cat === "developer_signals") {
        setArticles(devSignalArticles)
        setLastPublishedAt(devSignalArticles.length > 0 ? devSignalArticles[devSignalArticles.length - 1].publishedAt : null)
        setHasMore(false)
        return;
      }
      const categoryArticles = cat === "all" ? initialArticles : initialArticles.filter((article) => articleMatchesCategoryIntent(article, cat))
      setArticles(categoryArticles)
      setLastPublishedAt(categoryArticles.length > 0 ? categoryArticles[categoryArticles.length - 1].publishedAt : null)
      setHasMore(categoryArticles.length >= INITIAL_VISIBLE_COUNT)
      
      // If we don't have many articles for this category in the initial payload, fetch some right away
      if (categoryArticles.length < 15) {
        const lastDate = categoryArticles.length > 0 ? categoryArticles[categoryArticles.length - 1].publishedAt : null;
        const fetched = await fetchMoreArticles(lastDate, 40, cat as AiNewsCategory | "all")
        if (fetched.length > 0) {
           setArticles(prev => {
              const existingIds = new Set(prev.map(a => a.id))
              const uniqueMore = fetched.filter(m => !existingIds.has(m.id))
              return [...prev, ...uniqueMore]
           })
           setLastPublishedAt(fetched[fetched.length - 1].publishedAt)
           setHasMore(fetched.length >= 40)
        } else {
          setHasMore(categoryArticles.length >= INITIAL_VISIBLE_COUNT)
        }
      }
    } finally {
      setIsLoadingMore(false)
    }
  }

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return

    if (filtered.length > visibleCount) {
      setVisibleCount((current) => current + LOAD_MORE_INCREMENT)
      return
    }

    setIsLoadingMore(true)
    try {
      const more = await fetchMoreArticles(lastPublishedAt, 40, activeCategory)
      if (more.length === 0) {
        setHasMore(false)
      } else {
        let uniqueCount = 0
        setArticles(prev => {
           const existingIds = new Set(prev.map(a => a.id))
           const uniqueMore = more.filter(m => !existingIds.has(m.id))
           uniqueCount = uniqueMore.length
           return [...prev, ...uniqueMore]
        })
        if (uniqueCount === 0) {
          setHasMore(false)
        } else {
          setVisibleCount((current) => current + LOAD_MORE_INCREMENT)
          setLastPublishedAt(more[more.length - 1].publishedAt)
        }
      }
    } finally {
      setIsLoadingMore(false)
    }
  }

  const isDevSignalsView = activeCategory === "developer_signals";

  // In default view: cap GitHub items at 20% of feed or 3 items max (whichever is smaller)
  const renderableArticles = React.useMemo(() => {
    const base = articles
      .filter((article) => canRenderOnHomepage(article).canRender)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    if (isDevSignalsView || activeCategory !== "all") return base;

    // Apply GitHub density cap to default "All Intelligence" view
    let githubCount = 0;
    const githubMax = Math.min(GITHUB_DENSITY_CAP, Math.floor(base.length * 0.2));
    return base.filter((article) => {
      if (article.rawProvider === 'github' || article.contentLane === 'developer_signal') {
        if (githubCount >= githubMax) return false;
        githubCount++;
      }
      return true;
    });
  }, [articles, activeCategory, isDevSignalsView]);

  const availableCategories = React.useMemo(() => {
    if (lockedCategory) return CATEGORIES

    return CATEGORIES.filter((cat) => {
      if (cat.value === "all") return true
      return initialArticles.some((article) => canRenderOnHomepage(article).canRender && articleMatchesCategoryIntent(article, cat.value))
    })
  }, [initialArticles, lockedCategory])

  const filtered = lockedCategory || activeCategory === "all"
    ? renderableArticles
    : renderableArticles.filter((article) => articleMatchesCategoryIntent(article, activeCategory))

  const { relatedById, hiddenIds } = React.useMemo(() => buildClusterContext(filtered), [filtered])
  const clusteredArticles = filtered.filter((article) => !hiddenIds.has(article.id))
  const leadArticle = sortForLeadPlacement(clusteredArticles.filter(canLeadPublicFeed))[0] || getLeadCandidate(clusteredArticles)
  const remainingArticles = leadArticle ? clusteredArticles.filter((article) => article.id !== leadArticle.id) : clusteredArticles
  const secondaryArticles = remainingArticles.slice(0, 3)
  const timelineArticles = remainingArticles.slice(3, visibleCount)
  const timelineGroups = groupByFeedLane(timelineArticles)
  const topTags = getTopTags(filtered)
  const sourceCount = getUniqueSourceCount(filtered)
  const averageConfidence = getAverageConfidence(filtered)

  return (
    <section className="pb-16 min-h-[1500px] lg:min-h-[800px]">
      <div className="mb-6 flex flex-col gap-4 border-b border-border-subtle pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-signal-cyan">
            <span className="h-4 w-1 rounded-sm bg-signal-cyan" />
            {heading}
          </div>
          <p className="mt-2 max-w-2xl text-sm text-foreground-secondary">
            Newest source-published AI updates with source evidence, verification status, and ranking signals surfaced before you click.
          </p>
        </div>

        {!lockedCategory && (
          <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto pb-1" aria-label="Filter latest AI news">
            {availableCategories.map((cat) => (
              <button
                key={cat.value}
                type="button"
                disabled={isLoadingMore}
                onClick={() => handleCategoryChange(cat.value)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors",
                  activeCategory === cat.value
                    ? "border-signal-cyan bg-signal-cyan text-background"
                    : "border-border-subtle bg-surface/70 text-foreground-secondary hover:border-signal-cyan/40 hover:text-foreground",
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-lg border-dashed px-6 py-16 text-center">
          <Radio className="mx-auto h-8 w-8 text-foreground-muted" />
          <h2 className="mt-4 text-xl font-bold text-foreground">No source-backed AI news found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-foreground-secondary">
            AIFreshWire is waiting for verified source material before publishing items in this view.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-5">
            {leadArticle && <LeadStory article={leadArticle} relatedArticles={relatedById.get(leadArticle.id) || []} />}

            {secondaryArticles.length > 0 && (
              <div className="grid gap-4 md:grid-cols-3">
                {secondaryArticles.map((article) => (
                  <SecondaryStory key={article.id} article={article} />
                ))}
              </div>
            )}

            {timelineArticles.length > 0 && (
              <div className="relative overflow-hidden rounded-lg border border-border-subtle bg-background-secondary/60">
                <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-foreground-secondary">
                    <ScanLine className="h-4 w-4 text-signal-cyan" />
                    Latest Source-Published
                  </div>
                  <span className="text-xs text-foreground-muted">{Math.max(remainingArticles.length - 3, 0)} more tracked updates</span>
                </div>

                <div className="divide-y divide-border-subtle">
                  {timelineGroups.map((group) => (
                    <div key={group.lane}>
                      <div className={
                        group.lane === "Developer Signals"
                          ? "flex items-center justify-between bg-surface/50 px-4 py-2"
                          : "bg-surface/50 px-4 py-2"
                      }>
                        <span className={
                          group.lane === "Developer Signals"
                            ? "text-[10px] font-bold uppercase tracking-[0.18em] text-signal-amber"
                            : "text-[10px] font-bold uppercase tracking-[0.18em] text-signal-cyan"
                        }>
                          {group.lane}
                        </span>
                        {group.lane === "Developer Signals" && (
                          <span className="rounded border border-signal-amber/20 bg-signal-amber/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-signal-amber">
                            Early Warning · Unverified
                          </span>
                        )}
                      </div>
                      <div className="divide-y divide-border-subtle">
                        {group.articles.map((article) => (
                          <TimelineStory key={article.id} article={article} relatedArticles={relatedById.get(article.id) || []} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                
                {(hasMore || filtered.length > visibleCount) && (
                  <div className="p-4 border-t border-border-subtle flex justify-center">
                    <button
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="inline-flex items-center gap-2 rounded-md border border-border-subtle bg-surface-elevated px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-foreground-secondary transition-colors hover:border-signal-cyan/40 hover:text-foreground disabled:opacity-50"
                    >
                      {isLoadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : "Load More Signals"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-border-subtle bg-surface/70 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">
                <Layers3 className="h-4 w-4 text-signal-cyan" />
                Feed Snapshot
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 lg:grid-cols-1">
                <Stat label="Stories" value={filtered.length.toString()} />
                <Stat label="Sources" value={sourceCount.toString()} />
                <Stat label="Avg Confidence" value={`${averageConfidence}%`} />
              </div>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface/70 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">
                <Sparkles className="h-4 w-4 text-signal-amber" />
                Rising Signals
              </div>
              {topTags.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {topTags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/search?q=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-border-subtle bg-surface-elevated/70 px-3 py-1.5 text-xs text-foreground-secondary transition-colors hover:border-signal-cyan/40 hover:text-signal-cyan"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-foreground-secondary">No entity tags detected in this feed yet.</p>
              )}
            </div>

            <div className="rounded-lg border border-signal-cyan/20 bg-background/55 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-signal-cyan">
                <ShieldCheck className="h-4 w-4" />
                Verification First
              </div>
              <p className="mt-3 text-sm leading-6 text-foreground-secondary">
                Low-confidence items stay marked until stronger official or corroborating source evidence appears.
              </p>
              <Link href="/briefing" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-signal-cyan hover:underline">
                Open the daily brief
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}

function ClusterNote({ relatedArticles, compact = false }: { relatedArticles: AiNewsArticle[]; compact?: boolean }) {
  if (relatedArticles.length === 0) return null

  return (
    <div className={cn(
      "rounded-md border border-border-subtle bg-background/35 text-foreground-secondary",
      compact ? "mt-2 px-2 py-1.5 text-xs" : "mt-4 px-3 py-2 text-sm",
    )}>
      <span className="font-bold text-foreground">Story cluster: </span>
      {relatedArticles.length + 1} related source update{relatedArticles.length === 0 ? "" : "s"} tracked.
      {!compact && (
        <span className="ml-1 text-foreground-muted">
          Latest related: {relatedArticles[0]?.sourceName}
        </span>
      )}
    </div>
  )
}

function QualityFlag({ article }: { article: AiNewsArticle }) {
  if (!hasTitleQualityRisk(article)) return null

  return (
    <span className="rounded border border-signal-amber/25 bg-signal-amber/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-signal-amber">
      Review Signal
    </span>
  )
}

function LeadStory({ article, relatedArticles = [] }: { article: AiNewsArticle; relatedArticles?: AiNewsArticle[] }) {
  const isLowConfidence = article.confidenceScore < 75

  return (
    <article className="relative overflow-hidden rounded-lg border border-signal-cyan/25 bg-[linear-gradient(135deg,rgba(0,229,255,0.12),rgba(17,24,29,0.86)_42%,rgba(5,6,8,0.96))] p-5 shadow-2xl shadow-black/30 sm:p-7">
      <div className="absolute right-0 top-0 h-32 w-32 bg-signal-cyan/10 blur-3xl" />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <CategoryPill category={article.category} />
            {article.isSponsored && <SponsoredBadge />}
            <span className="rounded border border-emerald-400/25 bg-emerald-400/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              Top Verified Signal
            </span>
            <QualityFlag article={article} />
            <span className="text-xs text-foreground-muted">{formatFeedTimestamp(article.publishedAt)}</span>
            <VerificationBadge status={article.verificationStatus} />
          </div>
          <h2 className="max-w-3xl text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            <Link href={`/news/${article.slug}`} className="transition-colors hover:text-signal-cyan">
              {article.title}
            </Link>
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-foreground-secondary sm:text-base">
            {getArticleSummary(article)}
          </p>
          {isLowConfidence && <LowConfidenceNotice />}
          <WhyThisIsHere article={article} className="mt-4" />
          <ClusterNote relatedArticles={relatedArticles} />
          <EntityTags article={article} className="mt-5" />
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-lg border border-border-subtle bg-background/55 p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">Primary Source</p>
            <p className="mt-2 text-sm font-bold text-foreground">{article.sourceName}</p>
            <p className="text-xs capitalize text-foreground-muted">
              {article.sourceType} / {article.sourceCount} source{article.sourceCount === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ScoreBadge type="signal" score={article.signalScore} />
            <ScoreBadge type="confidence" score={article.confidenceScore} />
          </div>
          <div className="grid gap-2">
            <Link
              href={`/news/${article.slug}`}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-signal-cyan px-4 py-2 text-sm font-bold text-background transition-colors hover:bg-signal-cyan-soft"
            >
              Read Brief
              <ArrowRight className="h-4 w-4" />
            </Link>
            <OriginalLink article={article} className="justify-center rounded-md border border-border-subtle px-4 py-2" />
          </div>
        </div>
      </div>
    </article>
  )
}

function SecondaryStory({ article }: { article: AiNewsArticle }) {
  return (
    <article className="glass-panel group rounded-lg p-5 transition-colors hover:border-signal-cyan/35">
      <div className="mb-3 flex items-center justify-between gap-3">
        <CategoryPill category={article.category} />
        {article.isSponsored && <SponsoredBadge />}
        <QualityFlag article={article} />
        <span className="text-xs text-foreground-muted">{formatFeedTimestamp(article.publishedAt)}</span>
      </div>
      <h3 className="text-lg font-bold leading-snug text-foreground">
        <Link href={`/news/${article.slug}`} className="transition-colors group-hover:text-signal-cyan">
          {article.title}
        </Link>
      </h3>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-foreground-secondary">{getArticleSummary(article)}</p>
      <WhyThisIsHere article={article} className="mt-3" compact />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ScoreBadge type="signal" score={article.signalScore} />
        <VerificationBadge status={article.verificationStatus} />
      </div>
    </article>
  )
}

function TimelineStory({ article, relatedArticles = [] }: { article: AiNewsArticle; relatedArticles?: AiNewsArticle[] }) {
  const isLowConfidence = article.confidenceScore < 75

  return (
    <article className="grid gap-4 p-4 transition-colors hover:bg-surface/50 md:grid-cols-[92px_minmax(0,1fr)_210px] md:p-5">
      <div className="flex items-center gap-3 md:block">
        <p className="font-mono text-xs font-bold text-signal-cyan">{formatFeedTimestamp(article.publishedAt)}</p>
        <div className="mt-0 h-px flex-1 bg-border-subtle md:mt-3 md:h-10 md:w-px md:bg-signal-cyan/35" />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryPill category={article.category} />
          {article.isSponsored && <SponsoredBadge />}
          <QualityFlag article={article} />
          <VerificationBadge status={article.verificationStatus} className="scale-90 origin-left" />
        </div>
        <h3 className="mt-2 text-lg font-bold leading-snug text-foreground">
          <Link href={`/news/${article.slug}`} className="transition-colors hover:text-signal-cyan">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-foreground-secondary">{getArticleSummary(article)}</p>
        {isLowConfidence && <LowConfidenceNotice compact />}
        <WhyThisIsHere article={article} className="mt-2" compact />
        <ClusterNote relatedArticles={relatedArticles} compact />
        <EntityTags article={article} className="mt-3" compact />
      </div>

      <div className="flex flex-col gap-3 md:items-end md:text-right">
        <div>
          <p className="text-sm font-semibold text-foreground-secondary">{article.sourceName}</p>
          <p className="text-xs capitalize text-foreground-muted">
            {article.sourceType} / {article.sourceCount} source{article.sourceCount === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 md:justify-end">
          <ScoreBadge type="signal" score={article.signalScore} />
          {article.confidenceScore < 75 && <ScoreBadge type="confidence" score={article.confidenceScore} />}
        </div>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] md:justify-end">
          <Link href={`/news/${article.slug}`} className="text-signal-cyan hover:underline">
            Brief
          </Link>
          <OriginalLink article={article} />
        </div>
      </div>
    </article>
  )
}

function CategoryPill({ category }: { category: AiNewsCategory }) {
  return (
    <span className="rounded bg-signal-cyan/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-signal-cyan">
      {category}
    </span>
  )
}

function SponsoredBadge() {
  return (
    <span className="rounded border border-signal-amber/35 bg-signal-amber/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-signal-amber">
      Sponsored
    </span>
  )
}

function EntityTags({ article, className, compact = false }: { article: AiNewsArticle; className?: string; compact?: boolean }) {
  const tags = Array.from(
    new Map(
      [...(article.relatedCompanies || []), ...(article.relatedModels || []), ...(article.signalTags || [])]
        .filter(Boolean)
        .map((tag) => [tag.toLowerCase(), tag]),
    ).values(),
  ).slice(0, compact ? 4 : 7)

  if (tags.length === 0) return null

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {tags.map((tag) => (
        <Link
          key={tag}
          href={`/search?q=${encodeURIComponent(tag)}`}
          className="rounded border border-border-subtle bg-surface-elevated/70 px-2 py-1 text-[11px] text-foreground-secondary transition-colors hover:border-signal-cyan/40 hover:text-signal-cyan"
        >
          {tag}
        </Link>
      ))}
    </div>
  )
}

function LowConfidenceNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-1.5 text-orange-400", compact ? "mt-2 text-xs" : "mt-4 text-sm")}>
      <Info className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span>Low confidence story. Awaiting official corroboration.</span>
    </div>
  )
}

function WhyThisIsHere({ article, className, compact = false }: { article: AiNewsArticle; className?: string; compact?: boolean }) {
  return (
    <p className={cn("rounded border border-border-subtle bg-background/35 text-foreground-secondary", compact ? "px-2 py-1.5 text-xs leading-5" : "px-3 py-2 text-sm leading-6", className)}>
      <span className="font-bold text-foreground">Why it matters: </span>{getWhyThisIsHere(article)}
    </p>
  )
}

function OriginalLink({ article, className }: { article: AiNewsArticle; className?: string }) {
  return (
    <a
      href={article.sourceUrl || article.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-foreground-muted transition-colors hover:text-foreground", className)}
    >
      Original
      <ExternalLink className="h-3.5 w-3.5" />
    </a>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border-subtle bg-background/45 p-3">
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground-muted">{label}</p>
    </div>
  )
}
