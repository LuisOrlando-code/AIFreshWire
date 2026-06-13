import * as React from "react"
export const dynamic = 'force-dynamic';
import { HeroSection } from "@/components/sections/HeroSection"
import { TrustStrip } from "@/components/sections/TrustStrip"
import { DailyBriefing } from "@/components/sections/DailyBriefing"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"
import { ModelReleaseTracker } from "@/components/sections/ModelReleaseTracker"
import { CompanyWatch } from "@/components/sections/CompanyWatch"
import { ResearchPulse } from "@/components/sections/ResearchPulse"
import { ToolRadar } from "@/components/sections/ToolRadar"
import { PolicyWatch } from "@/components/sections/PolicyWatch"
import { NewsletterCTA } from "@/components/sections/NewsletterCTA"
import { LiveTicker } from "@/components/layout/LiveTicker"
import { LiveSignalDashboard } from "@/components/sections/LiveSignalDashboard"
import { SourceHealth } from "@/components/sections/SourceHealth"
import { RisingEntities } from "@/components/sections/RisingEntities"
import { getLatestArticles, getLiveMetrics, getRisingTopics, getRisingEntities, getSourceHealth } from "@/lib/data/fetchFromSupabase"
import { buildDailyBriefing } from "@/lib/intelligence/dailyBriefing"

export default async function Home() {
  const renderedAt = new Date().toISOString()
  const [latestArticles, liveMetrics, risingTopics, risingEntities, sourceHealth] = await Promise.all([
    getLatestArticles(100),
    getLiveMetrics(),
    getRisingTopics(),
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
      <LiveTicker articles={latestArticles} />
      
      {/* Hero & Top Layout */}
      <section className="relative overflow-hidden border-b border-border-subtle bg-background">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-surface-elevated/40 via-background to-background"></div>
        <div className="absolute top-[-20%] right-[-10%] z-0 h-[600px] w-[600px] rounded-full bg-signal-cyan/5 blur-[120px] pointer-events-none"></div>
        
        <div className="container relative z-10 mx-auto px-4 md:px-8 py-12 sm:py-16">
          <HeroSection articles={latestArticles} metrics={displayMetrics} renderedAt={renderedAt} />
          
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <LiveSignalDashboard 
                metrics={displayMetrics}
                topics={risingTopics}
              />
            </div>
            <div className="lg:col-span-3">
              <RisingEntities entities={risingEntities} />
            </div>
            <div className="lg:col-span-3">
              <SourceHealth healthData={sourceHealth} renderedAt={renderedAt} />
            </div>
          </div>
        </div>
      </section>
      
      <TrustStrip />

      <div className="container mx-auto px-4 md:px-8 py-8">
        <DailyBriefing items={dailyBriefItems} compact />
        
        <div className="my-10 border-t border-border-subtle pt-10">
          <LatestAiFeed articles={latestArticles} />
        </div>

        <div className="mb-12 border-t border-border-subtle pt-10">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal-cyan">Focused watchlists</p>
              <h2 className="mt-2 text-2xl font-bold text-foreground">Track the areas that are moving fastest</h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-foreground-secondary">
              Compact scans for models, companies, research, tools, and policy without stretching the main news feed into a second sidebar.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
            <ModelReleaseTracker articles={latestArticles} />
            <CompanyWatch articles={latestArticles} />
            <ResearchPulse articles={latestArticles} />
            <ToolRadar articles={latestArticles} />
            <PolicyWatch articles={latestArticles} />
          </div>
        </div>
      </div>

      <NewsletterCTA />
    </div>
  )
}
