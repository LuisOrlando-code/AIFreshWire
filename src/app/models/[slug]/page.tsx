import { Metadata } from "next";
import { notFound } from "next/navigation";

import { EntityIntelligencePage } from "@/components/sections/EntityIntelligencePage";
import { getLatestArticles } from "@/lib/data/fetchFromSupabase";
import { getEntityDefinition } from "@/lib/intelligence/entityGraph";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entity = getEntityDefinition("model", slug);

  return {
    title: entity ? `${entity.name} Model News & Intelligence | AIFreshWire` : "AI Model Intelligence | AIFreshWire",
    description: entity?.summary || "Track source-backed AI model intelligence on AIFreshWire.",
  };
}

export default async function ModelEntityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entity = getEntityDefinition("model", slug);
  if (!entity) notFound();

  const articles = await getLatestArticles(120);
  return <EntityIntelligencePage entity={entity} articles={articles} />;
}
