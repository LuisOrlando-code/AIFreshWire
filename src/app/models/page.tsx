import * as React from "react"
import { Metadata } from "next"
import { getLatestArticles } from "@/lib/data/fetchFromSupabase"
import { FeedPageShell } from "@/components/sections/FeedPageShell"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"

export const metadata: Metadata = {
  title: "AI Model Releases & Updates | AIFreshWire",
  description: "Latest source-backed AI model releases, benchmark updates, open-weights launches, and foundation model news from AIFreshWire.",
};

export default async function ModelsPage() {
  const articles = await getLatestArticles(50, 'models')
  return (
    <FeedPageShell
      eyebrow="Model watch"
      title="Model Releases & Updates"
      description="Track new foundation models, open-weights releases, benchmark movement, model cards, and capability updates with source-bound verification."
      category="models"
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} lockedCategory="models" heading="Model Release Wire" />
    </FeedPageShell>
  )
}
