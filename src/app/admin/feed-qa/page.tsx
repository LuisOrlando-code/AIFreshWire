export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { requireAdminUser } from "@/lib/admin/auth";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { supabaseAdmin } from "@/lib/supabase/client";
import { mapArticleRow } from "@/lib/data/fetchFromSupabase";
import { buildArticleIntelligence } from "@/lib/intelligence/dailyBriefing";
import { canRenderOnHomepage } from "@/lib/signal/sourceEvidence";

export const metadata: Metadata = {
  title: "Feed QA - AIFreshWire Admin",
  robots: { index: false, follow: false },
};

type ArticleQaClient = {
  from: (table: "ai_articles") => {
    select: (columns: string) => {
      order: (column: string, options: { ascending: boolean }) => {
        limit: (count: number) => Promise<{ data: unknown[] | null }>;
      };
    };
  };
};

export default async function FeedQaPage() {
  await requireAdminUser();

  const db = supabaseAdmin as unknown as ArticleQaClient;
  const { data } = await db
    .from("ai_articles")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(100);

  const rows = (data || []).map(mapArticleRow);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Feed QA</h1>
          <p className="mt-2 text-sm text-foreground-secondary">
            Debug story visibility, relevance, entity detection, trust status, and module eligibility.
          </p>
        </div>
        <AdminSignOutButton />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
        <table className="w-full min-w-[1320px] text-left text-sm">
          <thead className="bg-surface-elevated text-xs uppercase tracking-wider text-foreground-muted">
            <tr>
              <th className="px-4 py-3">Headline</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Detected company</th>
              <th className="px-4 py-3">Detected model</th>
              <th className="px-4 py-3">Detected topics</th>
              <th className="px-4 py-3">AI relevance</th>
              <th className="px-4 py-3">Signal</th>
              <th className="px-4 py-3">Source confidence</th>
              <th className="px-4 py-3">Claim status</th>
              <th className="px-4 py-3">Origin</th>
              <th className="px-4 py-3">Homepage</th>
              <th className="px-4 py-3">Reason if hidden</th>
              <th className="px-4 py-3">Last checked</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {rows.map((article) => {
              const decision = canRenderOnHomepage(article);
              const intelligence = buildArticleIntelligence(article);

              return (
                <tr key={article.id} className="hover:bg-surface-elevated/50">
                  <td className="max-w-sm px-4 py-3 font-medium text-foreground">{article.title}</td>
                  <td className="px-4 py-3 text-foreground-secondary">{article.sourceName}</td>
                  <td className="px-4 py-3 text-xs uppercase tracking-wider text-signal-cyan">{article.category}</td>
                  <td className="px-4 py-3 text-foreground-secondary">{article.company || article.relatedCompanies[0] || "-"}</td>
                  <td className="px-4 py-3 text-foreground-secondary">{article.modelName || article.relatedModels[0] || "-"}</td>
                  <td className="max-w-xs px-4 py-3 text-xs text-foreground-secondary">{intelligence.relatedTopics.join(", ") || "-"}</td>
                  <td className="px-4 py-3 font-mono">{article.aiRelevanceScore}</td>
                  <td className="px-4 py-3 font-mono">{article.signalScore}</td>
                  <td className="px-4 py-3 font-mono">{article.confidenceScore}%</td>
                  <td className="px-4 py-3 text-xs text-foreground-secondary">{article.verificationStatus || "single-source"}</td>
                  <td className="px-4 py-3 text-xs text-foreground-secondary">{article.contentOrigin}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-1 text-xs font-bold ${decision.canRender ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>
                      {decision.canRender ? "Rendered" : "Hidden"}
                    </span>
                  </td>
                  <td className="max-w-md px-4 py-3 text-xs leading-5 text-foreground-muted">{decision.canRender ? "-" : decision.reason}</td>
                  <td className="px-4 py-3 text-xs text-foreground-muted">{article.lastCheckedAt ? new Date(article.lastCheckedAt).toLocaleString() : "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
