import * as React from "react"
import { Metadata } from "next"
import { getLatestArticles } from "@/lib/data/fetchFromSupabase"
import { FeedPageShell } from "@/components/sections/FeedPageShell"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Latest AI News | AIFreshWire",
  description: "Latest source-backed AI news from AIFreshWire, including model releases, research papers, company moves, tools, funding, and policy updates.",
};

export default async function LatestPage() {
  const articles = await getLatestArticles(50)
  return (
    <FeedPageShell
      eyebrow="Latest AI news. Verified fast."
      title="Latest AI News"
      description="A chronological wire of source-backed AI developments from AIFreshWire, ranked with Signal Scores and Confidence Scores so the most important changes stand out first."
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} />
    </FeedPageShell>
  )
}
