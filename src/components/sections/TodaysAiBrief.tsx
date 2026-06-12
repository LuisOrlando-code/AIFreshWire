import * as React from "react"
import Link from "next/link"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { StoryCluster } from "@/lib/types/ai-news"
import { VerificationBadge } from "@/components/cards/VerificationBadge"
import { ScoreBadge } from "@/components/cards/ScoreBadge"
import { CheckCircle2, FileText, ExternalLink } from "lucide-react"

function getBriefLead(clusters: StoryCluster[]) {
  return [...clusters].sort((a, b) => {
    const statusBoost = (cluster: StoryCluster) => {
      const status = cluster.primaryArticle?.verificationStatus
      if (status === "verified") return 18
      if (status === "corroborated") return 12
      return 0
    }

    const scoreA = a.confidenceScore * 1.4 + a.highestSignalScore + statusBoost(a)
    const scoreB = b.confidenceScore * 1.4 + b.highestSignalScore + statusBoost(b)
    return scoreB - scoreA
  })[0]
}

export function TodaysAiBrief({ clusters }: { clusters: StoryCluster[] }) {
  if (!clusters || clusters.length === 0) return null

  const leadStory = getBriefLead(clusters)
  const leadArticle = leadStory.primaryArticle
  const supportingStories = clusters.filter((cluster) => cluster.id !== leadStory.id).slice(0, 4)

  if (!leadArticle) return null

  const confirmedFacts = leadArticle.keyTakeaways?.filter(Boolean).slice(0, 3) || []
  const fallbackFacts = leadArticle.whyItMatters?.filter(Boolean).slice(0, 3) || []

  return (
    <section className="py-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <span className="h-4 w-1 bg-signal-cyan rounded-sm animate-pulse" />
          Today&apos;s AI Brief
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col">
          <Link href={`/article/${leadArticle.slug}`} className="flex-grow group">
            <DashboardCard className="h-full bg-gradient-to-br from-surface-elevated to-background border-signal-cyan/30 group-hover:border-signal-cyan transition-all">
              <div className="flex flex-col h-full gap-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-signal-cyan bg-signal-cyan/10 px-2 py-1 rounded">
                      {leadStory.category}
                    </span>
                    <VerificationBadge status={leadArticle.verificationStatus} />
                  </div>

                  <div className="flex items-center gap-2">
                    <ScoreBadge type="signal" score={leadStory.highestSignalScore} />
                    <ScoreBadge type="confidence" score={leadStory.confidenceScore} />
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground leading-tight group-hover:text-signal-cyan transition-colors font-display mb-3">
                    {leadStory.clusterTitle}
                  </h3>

                  <p className="text-base sm:text-lg text-foreground-secondary line-clamp-3 leading-relaxed">
                    {leadArticle.dek || leadArticle.summary}
                  </p>
                </div>

                <div className="mt-2 bg-surface border border-border-subtle rounded-lg p-4">
                  <h4 className="text-xs font-bold text-foreground-muted uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Confirmed Facts
                  </h4>
                  <ul className="text-sm text-foreground-secondary space-y-2">
                    {confirmedFacts.length > 0 ? confirmedFacts.map((point, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">&bull;</span>
                        <span>{point}</span>
                      </li>
                    )) : fallbackFacts.length > 0 ? fallbackFacts.map((point, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-signal-cyan mt-0.5">&bull;</span>
                        <span>{point}</span>
                      </li>
                    )) : (
                      <li className="text-foreground-muted italic text-sm">
                        {leadArticle.summary || "Full details verified in the primary source brief."}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-auto pt-4 border-t border-border-subtle">
                  <div className="flex items-center gap-3 text-xs text-foreground-muted">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      {leadArticle.sourceName}
                    </span>
                    <span>&bull;</span>
                    <span>{leadStory.sourceCount} Source{leadStory.sourceCount !== 1 ? 's' : ''}</span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-signal-cyan bg-signal-cyan/10 px-3 py-1.5 rounded hover:bg-signal-cyan/20 transition-colors">
                    Read Full Brief <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </DashboardCard>
          </Link>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          {supportingStories.map((cluster) => cluster.primaryArticle && (
            <Link href={`/article/${cluster.primaryArticle.slug}`} key={cluster.id} className="block flex-grow group">
              <DashboardCard className="h-full bg-surface/50 hover:bg-surface border-border-subtle hover:border-signal-cyan/50 transition-all p-4">
                <div className="flex flex-col h-full gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-foreground-secondary">
                      {cluster.category}
                    </span>
                    <VerificationBadge status={cluster.primaryArticle.verificationStatus} className="scale-90 origin-top-right" />
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-foreground leading-snug group-hover:text-signal-cyan transition-colors line-clamp-3">
                    {cluster.clusterTitle}
                  </h4>

                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-border-subtle/50">
                    <span className="text-xs text-foreground-muted truncate pr-2 max-w-[120px]">
                      {cluster.primaryArticle.sourceName}
                    </span>
                    <ScoreBadge type="signal" score={cluster.highestSignalScore} className="scale-90 origin-bottom-right" />
                  </div>
                </div>
              </DashboardCard>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
