import * as React from "react"
import { Metadata } from "next"
import { getLatestArticles } from "@/lib/data/fetchFromSupabase"
import { FeedPageShell } from "@/components/sections/FeedPageShell"
import { LatestAiFeed } from "@/components/sections/LatestAiFeed"

export const metadata: Metadata = {
  title: "AI Tools, APIs & Frameworks | AIFreshWire",
  description: "Latest source-backed AI tools, APIs, SDKs, developer frameworks, and infrastructure updates from AIFreshWire.",
};

export default async function ToolsPage() {
  const articles = await getLatestArticles(50, 'tools')
  return (
    <FeedPageShell
      eyebrow="Tool radar"
      title="AI Tools & Frameworks"
      description="Track developer tooling, APIs, SDKs, agent frameworks, open-source infrastructure, and practical AI product releases."
      category="tools"
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} lockedCategory="tools" heading="Tool Radar Wire" />
    </FeedPageShell>
  )
}
