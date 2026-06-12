import * as React from "react"
import { Metadata } from "next"
import { getLatestArticles } from "@/lib/data/fetchFromSupabase"
import { FeedPageShell } from "@/components/sections/FeedPageShell"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"

export const metadata: Metadata = {
  title: "AI Funding & Markets News | AIFreshWire",
  description: "Latest source-backed AI funding rounds, acquisitions, IPO news, markets coverage, and startup moves from AIFreshWire.",
};

export default async function FundingPage() {
  const articles = await getLatestArticles(50, 'funding')
  return (
    <FeedPageShell
      eyebrow="Funding watch"
      title="AI Funding & Markets"
      description="Track venture rounds, acquisitions, IPO movement, startup financing, and the market signals shaping AI infrastructure and applications."
      category="funding"
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} lockedCategory="funding" heading="Funding & Markets Wire" />
    </FeedPageShell>
  )
}
