import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { generateBlogDraft } from "@/lib/ai/generateBlogDraft";
import { supabaseAdmin } from "@/lib/supabase/client";
import { fetchOgImage } from "@/lib/utils/fetchOgImage";

/**
 * POST /api/admin/auto-draft
 *
 * Called by the Supabase cron job (5–10× per day).
 * Picks the top-signal unprocessed articles from the last 4 hours,
 * groups them by topic cluster, and generates one draft per cluster.
 *
 * Auth: CRON_SECRET or INGEST_SECRET via bearer token or x-cron-secret header.
 */
function isAuthorized(request: NextRequest) {
  const expectedSecret = process.env.CRON_SECRET || process.env.INGEST_SECRET;
  if (!expectedSecret) return false;

  const authorization = request.headers.get("authorization");
  const authHeader = request.headers.get("x-cron-secret");
  return authorization === `Bearer ${expectedSecret}` || authHeader === expectedSecret;
}

async function handleAutoDraft(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Fetch top-signal articles from last 4 hours not yet used as draft sources
    const since = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: topArticles, error: fetchError } = await (supabaseAdmin as any)
      .from("ai_articles")
      .select("id, title, dek, source_name, source_url, category, published_at, signal_score, ai_relevance_score, company, model_name, content_lane, image_url")
      .gte("published_at", since)
      .gte("ai_relevance_score", 65)
      .order("signal_score", { ascending: false })
      .limit(30);

    if (fetchError) {
      console.error("[auto-draft] Error fetching articles:", fetchError);
      return NextResponse.json({ error: "Failed to fetch articles" }, { status: 500 });
    }

    if (!topArticles || topArticles.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No high-signal articles in the last 4 hours. Skipped.",
        draftsCreated: 0,
      });
    }

    // 2. Group by dominant entity/category (simple clustering: top 1–2 groups)
type ArticleRow = {
      id: string;
      title: string;
      dek: string;
      source_name: string;
      source_url: string;
      category: string;
      published_at: string;
      signal_score: number;
      ai_relevance_score: number;
      company: string | null;
      model_name: string | null;
      content_lane: string | null;
      image_url: string | null;
    };

    async function resolveDraftImage(articles: ArticleRow[]) {
      const existingImage = articles.find((article) => article.image_url)?.image_url;
      if (existingImage) return existingImage;

      const firstSourceUrl = articles.find((article) => article.source_url)?.source_url;
      return firstSourceUrl ? await fetchOgImage(firstSourceUrl) : null;
    }

    const grouped = new Map<string, ArticleRow[]>();
    for (const article of topArticles as ArticleRow[]) {
      const groupKey =
        article.company ||
        article.model_name ||
        article.category ||
        "general-ai";
      if (!grouped.has(groupKey)) grouped.set(groupKey, []);
      grouped.get(groupKey)!.push(article);
    }

    // Pick top 2 clusters (largest groups = most coverage)
    const topClusters = Array.from(grouped.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 2);

    const results: { cluster: string; status: string; draftTitle?: string }[] = [];

    for (const [clusterKey, clusterArticles] of topClusters) {
      const topForCluster = clusterArticles.slice(0, 5);

      const primaryKeyword =
        topForCluster[0].model_name ||
        topForCluster[0].company ||
        `${clusterKey} AI news`;

      const sources = topForCluster.map((a: ArticleRow) => ({
        title: a.title,
        url: a.source_url,
        source: a.source_name,
        dek: a.dek,
        image_url: a.image_url,
        published_at: a.published_at,
        category: a.category,
        signal_score: a.signal_score,
        ai_relevance_score: a.ai_relevance_score,
      }));

      const entities = Array.from(
        new Set(
          topForCluster.flatMap((a: ArticleRow) =>
            [a.company, a.model_name].filter(Boolean)
          )
        )
      ) as string[];

      // 3. Generate draft
      const draftResult = await generateBlogDraft({
        primaryKeyword,
        secondaryKeywords: entities.slice(0, 4),
        sources,
        internalLinks: [],
        entities,
      });

      if (!draftResult.success) {
        // Save a failed record so it's visible in the admin
        await supabaseAdmin.from("blog_drafts").insert({
          title: `[Auto] Failed Draft: ${primaryKeyword}`,
          slug: `auto-failed-${Date.now()}`,
          body_markdown: draftResult.rawOutput || "Generation failed.",
          ai_model_name: "auto-tiered-openrouter",
          prompt_version: "v1-auto",
          status: "rejected",
          human_review_required: true,
        });
        results.push({ cluster: clusterKey, status: "failed" });
        continue;
      }

      const draft = draftResult.data;
      const imageUrl = await resolveDraftImage(topForCluster);

      // 4. Save successful draft
      const { error: dbError } = await supabaseAdmin.from("blog_drafts").insert({
        title: draft.seo_title,
        slug: `auto-${draft.slug}-${Date.now()}`,
        meta_title: draft.seo_title,
        meta_description: draft.meta_description,
        excerpt: draft.excerpt,
        body_markdown: draft.public_body_markdown,
        source_urls: draft.source_evidence.map((s) => s.source_url),
        image_url: imageUrl,
        ai_model_name: "auto-tiered-openrouter",
        prompt_version: "v1-auto",
        status: "draft",
        human_review_required: true,
      } as unknown as never);

      if (dbError) {
        console.error("[auto-draft] Supabase insert error:", dbError);
        results.push({ cluster: clusterKey, status: "db-error" });
        continue;
      }

      results.push({ cluster: clusterKey, status: "ok", draftTitle: draft.seo_title });
    }

    return NextResponse.json({
      success: true,
      draftsCreated: results.filter((r) => r.status === "ok").length,
      results,
    });
  } catch (error: unknown) {
    console.error("[auto-draft] Unhandled error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export const GET = handleAutoDraft;
export const POST = handleAutoDraft;
