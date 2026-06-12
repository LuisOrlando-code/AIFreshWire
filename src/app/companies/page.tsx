import * as React from "react"
import { Metadata } from "next"
import { getLatestArticles } from "@/lib/data/fetchFromSupabase"
import { FeedPageShell } from "@/components/sections/FeedPageShell"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"

export const metadata: Metadata = {
  title: "AI Company News | AIFreshWire",
  description: "Latest source-backed AI company news, lab updates, executive moves, partnerships, and platform changes from AIFreshWire.",
};

export default async function CompaniesPage() {
  const articles = await getLatestArticles(50, 'companies')
  return (
    <FeedPageShell
      eyebrow="Company watch"
      title="AI Company Movements"
      description="Follow strategic shifts, lab announcements, executive changes, partnerships, product launches, and platform updates from the companies shaping AI."
      category="companies"
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} lockedCategory="companies" heading="Company Movement Wire" />
    </FeedPageShell>
  )
}
