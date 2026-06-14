import { requireAdminUser } from "@/lib/admin/auth";
import { supabaseAdmin } from "@/lib/supabase/client";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { BlogDraftsClient } from "@/components/admin/BlogDraftsClient";
import Link from "next/link";
import { Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog Drafts | AIFreshWire Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function BlogDraftsPage() {
  await requireAdminUser();

  // Fetch existing drafts
  const { data: drafts, error } = await supabaseAdmin
    .from("blog_drafts")
    .select("id, title, status, ai_model_name, source_urls, generated_at, human_review_required")
    .order("generated_at", { ascending: false });

  if (error) {
    console.error("Error fetching drafts:", error.message || error);
  }

  // Fetch recent high-signal articles to pick from for draft generation
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rawArticles } = await (supabaseAdmin as any)
    .from("ai_articles")
    .select("id, title, dek, source_name, source_url, category, published_at, signal_score, ai_relevance_score, company, model_name")
    .gte("ai_relevance_score", 40)
    .order("published_at", { ascending: false })
    .limit(50);

  const articles = (rawArticles || []).map((a: Record<string, unknown>) => ({
    id: a.id as string,
    title: a.title as string,
    dek: (a.dek as string) || "",
    source_name: (a.source_name as string) || "",
    source_url: (a.source_url as string) || "",
    category: (a.category as string) || "",
    published_at: (a.published_at as string) || new Date().toISOString(),
    signal_score: (a.signal_score as number) || 0,
    ai_relevance_score: (a.ai_relevance_score as number) || 0,
    company: (a.company as string | null) || null,
    model_name: (a.model_name as string | null) || null,
  }));

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            AI Blog Drafts
          </h1>
          <p className="mt-2 max-w-lg text-sm text-foreground-secondary leading-relaxed">
            Select breaking AI news articles and generate structured editorial
            drafts. Each draft is source-cited and ready for your review before
            publishing.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/admin/blog-drafts/schedule"
            className="flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-700 hover:text-zinc-100"
          >
            <Calendar className="h-3.5 w-3.5" />
            Schedule
          </Link>
          {/* BlogDraftsClient renders the Generate button here */}
          <AdminSignOutButton />
        </div>
      </div>

      {/* Auto-publish info banner */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-900/40 bg-amber-950/20 px-4 py-3">
        <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <p className="text-xs text-amber-300/80 leading-relaxed">
          <strong className="text-amber-300">Automatic drafts</strong> run{" "}
          <strong className="text-amber-300">5–10× per day</strong> via the
          Supabase cron job. They are queued as &ldquo;draft&rdquo; and require
          your review before publishing. The Generate button below lets you
          manually draft from any article right now.
        </p>
      </div>

      {/* Client-side interactive section */}
      <BlogDraftsClient
    initialDrafts={(drafts || []).map((d) => ({ ...d, status: d.status ?? "draft" }))}
    articles={articles}
  />
    </div>
  );
}
