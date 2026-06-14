import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdminUser } from "@/lib/admin/auth";
import { checkRateLimit } from "@/lib/api/rateLimit";
import { supabaseAdmin } from "@/lib/supabase/client";
import { callOpenRouter } from "@/lib/ai/openrouter";

type DraftSourceCandidate = {
  title: string | null;
  dek: string | null;
  summary: string | null;
  source_url: string | null;
  source_name: string | null;
  published_at: string | null;
  signal_score: number | null;
  ai_relevance_score: number | null;
  related_companies: string[] | null;
  related_models: string[] | null;
  signal_tags: string[] | null;
};

type BlogDraftWithAdminMetadata = {
  body_markdown: string | null;
  source_urls: string[] | null;
  admin_metadata?: unknown;
};

function normalizeUrl(value: string) {
  try {
    const url = new URL(value.trim());
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

function uniqueUrls(urls: string[], existingUrls: string[] = []) {
  const seen = new Set(existingUrls.map((url) => normalizeUrl(url)).filter(Boolean));
  const normalized: string[] = [];

  for (const url of urls) {
    const cleanUrl = normalizeUrl(url);
    if (!cleanUrl || seen.has(cleanUrl)) continue;
    seen.add(cleanUrl);
    normalized.push(cleanUrl);
  }

  return normalized;
}

function extractUrlsFromAiResponse(response: string | null | undefined) {
  if (!response) return [];

  const cleanResponse = response.replace(/```json/gi, "").replace(/```/g, "").trim();

  try {
    const parsed = JSON.parse(cleanResponse);
    if (Array.isArray(parsed)) {
      return parsed.filter((url): url is string => typeof url === "string");
    }
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.urls)) {
      return parsed.urls.filter((url: unknown): url is string => typeof url === "string");
    }
  } catch {
    // Fall through to URL extraction. Search-capable models sometimes add citations or prose.
  }

  return cleanResponse.match(/https?:\/\/[^\s"'<>),\]]+/g) || [];
}

function sourceEvidenceMarkdown(urls: string[]) {
  if (urls.length === 0) return "";

  return [
    "## Source Evidence",
    "",
    ...urls.map((url, index) => `${index + 1}. [${new URL(url).hostname.replace(/^www\./, "")}](${url})`),
  ].join("\n");
}

function updateDraftMarkdownSources(markdown: string | null, sourceUrls: string[]) {
  const body = markdown?.trim() || "";
  const sourceBlock = sourceEvidenceMarkdown(sourceUrls);
  if (!sourceBlock) return body;

  const sourceHeadingPattern = /\n{0,2}## Source Evidence[\s\S]*$/i;
  if (sourceHeadingPattern.test(body)) {
    return body.replace(sourceHeadingPattern, `\n\n${sourceBlock}`);
  }

  return body ? `${body}\n\n${sourceBlock}` : sourceBlock;
}

function updateAdminMetadataForSources(metadata: unknown, sourceUrls: string[]) {
  const existing = metadata && typeof metadata === "object" && !Array.isArray(metadata)
    ? { ...(metadata as Record<string, unknown>) }
    : {};

  const blockers = Array.isArray(existing.admin_publish_blockers)
    ? existing.admin_publish_blockers.filter((blocker): blocker is string => typeof blocker === "string")
    : [];

  const sourceCount = sourceUrls.length;
  const hasMinimumSources = sourceCount >= 2;
  const remainingBlockers = hasMinimumSources
    ? blockers.filter((blocker) => !["needs_second_source_or_override", "sensitive_story_needs_review"].includes(blocker))
    : blockers;

  return {
    ...existing,
    source_url_count: sourceCount,
    minimum_publish_sources_met: hasMinimumSources,
    source_completeness: hasMinimumSources ? "multi_source" : existing.source_completeness,
    needs_second_source: hasMinimumSources ? false : existing.needs_second_source,
    admin_publish_blockers: remainingBlockers,
  };
}

function queryTokens(value: string) {
  const stopWords = new Set([
    "about",
    "after",
    "again",
    "with",
    "from",
    "that",
    "this",
    "into",
    "what",
    "when",
    "where",
    "will",
    "your",
    "have",
    "been",
    "over",
    "news",
    "latest",
  ]);

  return Array.from(
    new Set(
      value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .map((token) => token.trim())
        .filter((token) => token.length >= 4 && !stopWords.has(token)),
    ),
  ).slice(0, 12);
}

function scoreCandidate(candidate: DraftSourceCandidate, tokens: string[]) {
  const haystack = [
    candidate.title,
    candidate.dek,
    candidate.summary,
    candidate.source_name,
    ...(candidate.related_companies || []),
    ...(candidate.related_models || []),
    ...(candidate.signal_tags || []),
  ].join(" ").toLowerCase();

  const tokenScore = tokens.reduce((score, token) => score + (haystack.includes(token) ? 1 : 0), 0);
  const signalScore = Math.min(3, Math.round((candidate.signal_score || 0) / 35));
  const relevanceScore = Math.min(2, Math.round((candidate.ai_relevance_score || 0) / 45));

  return tokenScore * 4 + signalScore + relevanceScore;
}

async function findSourceBackedFallbackUrls(query: string, existingUrls: string[]) {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return [];

  const { data, error } = await supabaseAdmin
    .from("ai_articles")
    .select("title, dek, summary, source_url, source_name, published_at, signal_score, ai_relevance_score, related_companies, related_models, signal_tags")
    .not("source_url", "is", null)
    .neq("raw_provider", "fallback")
    .gte("ai_relevance_score", 55)
    .order("published_at", { ascending: false })
    .limit(200);

  if (error || !data) {
    console.error("[find-sources] Fallback source search failed:", error);
    return [];
  }

  return uniqueUrls(
    (data as DraftSourceCandidate[])
      .map((candidate) => ({
        url: candidate.source_url,
        score: scoreCandidate(candidate, tokens),
        publishedAt: candidate.published_at ? new Date(candidate.published_at).getTime() : 0,
      }))
      .filter((candidate): candidate is { url: string; score: number; publishedAt: number } => Boolean(candidate.url) && candidate.score > 0)
      .sort((a, b) => b.score - a.score || b.publishedAt - a.publishedAt)
      .map((candidate) => candidate.url)
      .slice(0, 6),
    existingUrls,
  ).slice(0, 3);
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const rateLimit = await checkRateLimit(request, "admin-find-sources", { maxRequests: 30, windowMs: 60 * 60 * 1000 });
    if (!rateLimit.success) {
      return NextResponse.json({ error: rateLimit.message }, { status: 429 });
    }

    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Draft ID is required" }, { status: 400 });
    }

    // 1. Fetch the draft
    const { data: draft, error: fetchError } = await supabaseAdmin
      .from("blog_drafts")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !draft) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    const draftWithMetadata = draft as BlogDraftWithAdminMetadata & typeof draft;
    const existingUrls = draftWithMetadata.source_urls || [];
    const query = [draft.title, draft.excerpt].filter(Boolean).join(" - ") || "recent AI news";
    const prompt = `You are an AI research assistant. Find 2 to 3 real, recent, and highly relevant news articles or official sources about the following topic: "${query}".
Return ONLY a valid JSON array of strings containing the URLs. Do not include markdown formatting or any other text. Example: ["https://example.com/1", "https://example.com/2"]`;

    console.log(`[find-sources] Asking AI to find sources for: ${query}`);

    let newUrls: string[] = [];
    try {
      const response = await callOpenRouter({
        model: process.env.OPENROUTER_SEARCH_MODEL || process.env.OPENROUTER_FREE_MODEL || "google/gemma-4-26b-a4b-it:free",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        max_tokens: 700,
        tools: [
          {
            type: "openrouter:web_search",
            parameters: {
              engine: "auto",
              max_results: 5,
              max_total_results: 5,
              search_context_size: "low",
            },
          },
        ],
      });

      newUrls = uniqueUrls(extractUrlsFromAiResponse(response), existingUrls);
    } catch (aiError) {
      console.error("[find-sources] AI search failed. Falling back to existing source-backed coverage.", aiError);
    }

    const uniqueNewUrls = newUrls.length > 0
      ? newUrls.slice(0, 3)
      : await findSourceBackedFallbackUrls(query, existingUrls);

    if (uniqueNewUrls.length === 0) {
      return NextResponse.json({
        success: true,
        added: [],
        source_urls: existingUrls,
        message: "No additional source-backed URLs found yet.",
      });
    }

    const updatedSourceUrls = [...existingUrls, ...uniqueNewUrls];
    const updatedBodyMarkdown = updateDraftMarkdownSources(draftWithMetadata.body_markdown, updatedSourceUrls);
    const updatedAdminMetadata = updateAdminMetadataForSources(draftWithMetadata.admin_metadata, updatedSourceUrls);

    // 3. Update the draft
    const { error: updateError } = await supabaseAdmin
      .from("blog_drafts")
      .update({
        source_urls: updatedSourceUrls,
        body_markdown: updatedBodyMarkdown,
        admin_metadata: updatedAdminMetadata,
      } as unknown as never)
      .eq("id", id);

    if (updateError) {
      console.error("[find-sources] Database update failed:", updateError);
      return NextResponse.json({ error: "Failed to update draft in database" }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      added: uniqueNewUrls,
      source_urls: updatedSourceUrls,
      body_markdown: updatedBodyMarkdown,
      admin_metadata: updatedAdminMetadata,
    });

  } catch (error: unknown) {
    console.error("[find-sources] Route error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
