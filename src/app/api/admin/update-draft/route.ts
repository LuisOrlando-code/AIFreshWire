import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireAdminUser } from "@/lib/admin/auth";
import { checkRateLimit } from "@/lib/api/rateLimit";
import { generateBlogDraft } from "@/lib/ai/generateBlogDraft";
import { supabaseAdmin } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type BlogDraftRow = {
  id: string;
  title: string | null;
  excerpt: string | null;
  slug: string | null;
  body_markdown?: string | null;
  admin_metadata?: Record<string, unknown> | null;
  source_urls: string[] | null;
  image_url?: string | null;
};

function domainFromUrl(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Source";
  }
}

function keywordFromDraft(draft: BlogDraftRow) {
  return draft.title || draft.excerpt || draft.slug?.replace(/-/g, " ") || "AI news analysis";
}

function sourceEvidenceMarkdown(sourceUrls: string[]) {
  const lines = sourceUrls.map((url) => `- [${domainFromUrl(url)}](${url})`);
  return `## Source Evidence\n\n${lines.join("\n")}`;
}

function upsertSourceEvidenceSection(bodyMarkdown: string | null | undefined, sourceUrls: string[]) {
  const body = (bodyMarkdown || "").trim();
  const evidence = sourceEvidenceMarkdown(sourceUrls);
  if (!body) return evidence;

  const sectionPattern = /\n?## Source Evidence[\s\S]*?(?=\n## |\s*$)/i;
  if (sectionPattern.test(body)) {
    return body.replace(sectionPattern, `\n\n${evidence}\n`).trim();
  }

  return `${body}\n\n${evidence}`;
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();

    const rateLimit = await checkRateLimit(request, "admin-update-draft", {
      maxRequests: 15,
      windowMs: 60 * 60 * 1000,
    });
    if (!rateLimit.success) {
      return NextResponse.json({ error: rateLimit.message }, { status: 429 });
    }

    const { id } = await request.json();
    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Draft ID is required." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("blog_drafts")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Draft not found." }, { status: 404 });
    }

    const draft = data as BlogDraftRow;
    const sourceUrls = draft.source_urls || [];
    if (sourceUrls.length === 0) {
      return NextResponse.json({ error: "Add source evidence before updating the draft." }, { status: 400 });
    }

    const sources = sourceUrls.map((url) => ({
      title: domainFromUrl(url),
      source: domainFromUrl(url),
      url,
      dek: `Source evidence for ${keywordFromDraft(draft)}.`,
    }));

    const updatedDraft = await generateBlogDraft({
      primaryKeyword: keywordFromDraft(draft),
      secondaryKeywords: [],
      sources,
      internalLinks: ["/latest", "/briefing", "/analysis"],
      entities: [],
      maxTokens: 6000,
      timeoutMs: 22000,
      retryOnFailure: false,
    });

    if (!updatedDraft.success) {
      console.error("[update-draft] AI update failed, saving source-evidence fallback:", updatedDraft.error);

      const fallbackMetadata = {
        ...(draft.admin_metadata || {}),
        admin_publish_blockers: sourceUrls.length >= 2 ? [] : ["needs_second_source_or_override"],
        minimum_publish_sources_met: sourceUrls.length >= 2,
        source_url_count: sourceUrls.length,
        last_ai_update_at: new Date().toISOString(),
        last_ai_update_status: "fallback_source_evidence_only",
        last_ai_update_error: updatedDraft.error,
      };

      const { data: fallbackDraft, error: fallbackError } = await supabaseAdmin
        .from("blog_drafts")
        .update({
          body_markdown: upsertSourceEvidenceSection(draft.body_markdown, sourceUrls),
          source_urls: sourceUrls,
          status: "review",
          human_review_required: true,
          admin_metadata: fallbackMetadata,
        } as unknown as never)
        .eq("id", id)
        .select("*")
        .single();

      if (fallbackError) {
        console.error("[update-draft] Supabase fallback update error:", fallbackError);
        return NextResponse.json({ error: "AI timed out and fallback save failed." }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        draft: fallbackDraft,
        warning: "AI rewrite timed out, so AIFreshWire saved the updated source evidence and review metadata instead.",
      });
    }

    const generated = updatedDraft.data;
    const adminMetadata = {
      source_completeness: generated.source_completeness,
      sensitive_story: generated.sensitive_story,
      needs_second_source: generated.needs_second_source,
      timeline: generated.timeline,
      source_limitations: generated.source_limitations,
      public_confidence_label: generated.public_confidence_label,
      admin_publish_blockers: generated.admin_publish_blockers || [],
      admin_editor_notes: generated.admin_editor_notes,
      draft_qa_scores: generated.draft_qa_scores,
      minimum_publish_sources_met: sourceUrls.length >= 2,
      source_url_count: sourceUrls.length,
      last_ai_update_at: new Date().toISOString(),
    };

    const { data: savedDraft, error: updateError } = await supabaseAdmin
      .from("blog_drafts")
      .update({
        title: generated.seo_title,
        meta_title: generated.seo_title,
        meta_description: generated.meta_description,
        excerpt: generated.excerpt,
        body_markdown: generated.public_body_markdown,
        source_urls: generated.source_evidence.map((source) => source.source_url),
        image_url: draft.image_url || null,
        ai_model_name: process.env.OPENROUTER_BLOG_MODEL || "google/gemma-4-26b-a4b-it:free",
        prompt_version: "v1-update",
        status: "review",
        human_review_required: true,
        admin_metadata: adminMetadata,
      } as unknown as never)
      .eq("id", id)
      .select("*")
      .single();

    if (updateError) {
      console.error("[update-draft] Supabase update error:", updateError);
      return NextResponse.json({ error: "Failed to save updated draft." }, { status: 500 });
    }

    return NextResponse.json({ success: true, draft: savedDraft });
  } catch (error: unknown) {
    console.error("[update-draft] Route error:", error);
    if (error instanceof Error && error.message.includes("Admin required")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
