import * as React from "react"
export const dynamic = 'force-dynamic';
import { HeroSection } from "@/components/sections/HeroSection"
import { TrustStrip } from "@/components/sections/TrustStrip"
import { DailyBriefing } from "@/components/sections/DailyBriefing"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"
import { IntelligenceWatchlistTabs } from "@/components/sections/IntelligenceWatchlistTabs"
import { MiniNewsletterCTA } from "@/components/sections/MiniNewsletterCTA"
import { NewsletterCTA } from "@/components/sections/NewsletterCTA"
import { SystemStatusBar } from "@/components/sections/SystemStatusBar"
import { getLatestArticles, getLiveMetrics, getRisingEntities, getSourceHealth } from "@/lib/data/fetchFromSupabase"
import { buildDailyBriefing } from "@/lib/intelligence/dailyBriefing"

export default async function Home() {
  const renderedAt = new Date().toISOString()
  const [latestArticles, liveMetrics, risingEntities, sourceHealth] = await Promise.all([
    getLatestArticles(100),
    getLiveMetrics(),
    getRisingEntities(),
    getSourceHealth(),
  ])

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const visibleTrackedToday = latestArticles.filter((article) => {
    const checkedAt = article.fetchedAt || article.lastCheckedAt || article.updatedAt
    return checkedAt ? new Date(checkedAt).getTime() >= todayStart.getTime() : false
  }).length
  const displayMetrics = {
    ...liveMetrics,
    trackedToday: liveMetrics.trackedToday !== null ? liveMetrics.trackedToday : visibleTrackedToday > 0 ? visibleTrackedToday : null,
  }
  const dailyBriefItems = buildDailyBriefing(latestArticles, 5)

  return (
    <div className="w-full flex flex-col">
      {/* Hero & Top Layout */}
      <section className="relative overflow-hidden border-b border-border-subtle bg-background">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-surface-elevated/40 via-background to-background"></div>
        <div className="absolute top-[-20%] right-[-10%] z-0 h-[600px] w-[600px] rounded-full bg-signal-cyan/5 blur-[120px] pointer-events-none"></div>
        
        <div className="container relative z-10 mx-auto px-4 md:px-8 py-12 sm:py-16">
          <HeroSection articles={latestArticles} metrics={displayMetrics} renderedAt={renderedAt} />
        </div>
      </section>
      
      <SystemStatusBar
        articles={latestArticles}
        metrics={displayMetrics}
        sourceHealth={sourceHealth}
        risingEntities={risingEntities}
        renderedAt={renderedAt}
      />

      <div className="container mx-auto px-4 md:px-8 py-10">
        <DailyBriefing items={dailyBriefItems} compact />

        <div className="mt-4">
          <MiniNewsletterCTA />
        </div>
        
        <div className="my-12 border-t border-border-subtle pt-10">
          <LatestAiFeed articles={latestArticles} />
        </div>

        <div className="mb-12">
          <IntelligenceWatchlistTabs articles={latestArticles} />
        </div>
      </div>

      <TrustStrip />
      <NewsletterCTA />
    </div>
  )
}
