import * as React from "react"
import { Metadata } from "next"
import { getLatestArticles } from "@/lib/data/fetchFromSupabase"
import { FeedPageShell } from "@/components/sections/FeedPageShell"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"

export const metadata: Metadata = {
  title: "AI Research News & Papers | AIFreshWire",
  description: "Latest source-backed AI research news, papers, benchmarks, architectures, and lab breakthroughs from AIFreshWire.",
};

export default async function ResearchPage() {
  const articles = await getLatestArticles(50, 'research')
  return (
    <FeedPageShell
      eyebrow="Research pulse"
      title="AI Research & Breakthroughs"
      description="Monitor papers, architectural innovations, benchmark shifts, safety research, and foundational AI science with clear source evidence."
      category="research"
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} lockedCategory="research" heading="Research Pulse Wire" />
    </FeedPageShell>
  )
}
