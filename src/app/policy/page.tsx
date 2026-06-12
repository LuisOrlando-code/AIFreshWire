import * as React from "react"
import { Metadata } from "next"
import { getLatestArticles } from "@/lib/data/fetchFromSupabase"
import { FeedPageShell } from "@/components/sections/FeedPageShell"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"

export const metadata: Metadata = {
  title: "AI Policy & Regulation News | AIFreshWire",
  description: "Latest source-backed AI policy, regulation, copyright, safety, and government AI news from AIFreshWire.",
};

export default async function PolicyPage() {
  const articles = await getLatestArticles(50, 'policy')
  return (
    <FeedPageShell
      eyebrow="Policy watch"
      title="AI Policy & Regulation"
      description="Follow global regulatory shifts, government AI mandates, copyright lawsuits, safety rules, and public-sector AI decisions."
      category="policy"
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} lockedCategory="policy" heading="Policy Watch Wire" />
    </FeedPageShell>
  )
}
