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
      description="Newest source-published AI developments from AIFreshWire, with the strongest verified signal elevated and related coverage grouped so duplicate updates do not crowd the wire."
      articleCount={articles.length}
    >
      <LatestAiFeed articles={articles} />
    </FeedPageShell>
  )
}
