import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdminUser } from "@/lib/admin/auth";
import { checkRateLimit } from "@/lib/api/rateLimit";
import { generateBlogDraft } from "@/lib/ai/generateBlogDraft";
import { supabaseAdmin } from "@/lib/supabase/client";
import { fetchOgImage } from "@/lib/utils/fetchOgImage";

type DraftSourcePayload = {
  image_url?: string | null;
  imageUrl?: string | null;
  url?: string | null;
  source_url?: string | null;
};

async function resolveDraftImage(sources: DraftSourcePayload[]) {
  const existingImage = sources.find((source) => source.image_url || source.imageUrl);
  if (existingImage?.image_url || existingImage?.imageUrl) {
    return existingImage.image_url || existingImage.imageUrl || null;
  }

  const firstSourceUrl = sources.find((source) => source.url || source.source_url);
  const url = firstSourceUrl?.url || firstSourceUrl?.source_url;
  return url ? await fetchOgImage(url) : null;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate Admin User
    await requireAdminUser();

    // 2. Rate Limit
    // Since this uses an expensive API call, limit to 20 per hour per IP.
    const rateLimit = await checkRateLimit(request, "generate-blog-draft", { maxRequests: 20, windowMs: 60 * 60 * 1000 });
    if (!rateLimit.success) {
      return NextResponse.json({ error: rateLimit.message }, { status: 429 });
    }

    // 3. Parse Request
    const body = await request.json();
    const { primaryKeyword, secondaryKeywords, sources, internalLinks, entities } = body;

    if (!primaryKeyword || !sources || !Array.isArray(sources) || sources.length === 0) {
      return NextResponse.json({ error: "Missing required fields or sources." }, { status: 400 });
    }

    // 4. Generate Draft via OpenRouter
    const draftResult = await generateBlogDraft({
      primaryKeyword,
      secondaryKeywords: secondaryKeywords || [],
      sources,
      internalLinks: internalLinks || [],
      entities: entities || []
    });

    if (!draftResult.success) {
      // Create a failed entry if generation completely failed
      await supabaseAdmin.from("blog_drafts").insert({
        title: `Failed Draft: ${primaryKeyword}`,
        slug: `failed-${Date.now()}`,
        body_markdown: `## Draft Generation Failed\n\n**Error Details:**\n${draftResult.error}\n\n**Raw Output (if any):**\n\`\`\`json\n${draftResult.rawOutput || "None"}\n\`\`\``,
        ai_model_name: "tiered-openrouter",
        prompt_version: "v1",
        status: "rejected",
        human_review_required: true,
      });

      return NextResponse.json({ error: draftResult.error }, { status: 500 });
    }

    const draft = draftResult.data;
    const imageUrl = await resolveDraftImage(sources as DraftSourcePayload[]);

    // 5. Save to Database
    const { data: insertedDraft, error: dbError } = await supabaseAdmin
      .from("blog_drafts")
      .insert({
        title: draft.seo_title,
        slug: draft.slug,
        meta_title: draft.seo_title,
        meta_description: draft.meta_description,
        excerpt: draft.excerpt,
        body_markdown: draft.public_body_markdown,
        source_urls: draft.source_evidence.map((s) => s.source_url),
        image_url: imageUrl,
        ai_model_name: "tiered-openrouter",
        prompt_version: "v1",
        status: "draft",
        human_review_required: true,
        admin_metadata: {
          source_completeness: draft.source_completeness,
          sensitive_story: draft.sensitive_story,
          needs_second_source: draft.needs_second_source,
          timeline: draft.timeline,
          source_limitations: draft.source_limitations,
          public_confidence_label: draft.public_confidence_label,
          admin_publish_blockers: draft.admin_publish_blockers,
          admin_editor_notes: draft.admin_editor_notes,
          draft_qa_scores: draft.draft_qa_scores
        }
      } as unknown as never)
      .select("*")
      .single();

    if (dbError) {
      console.error("Supabase insert error:", dbError);
      return NextResponse.json({ error: "Failed to save draft to database." }, { status: 500 });
    }

    return NextResponse.json({ success: true, draft: insertedDraft });
  } catch (error: unknown) {
    console.error("generate-blog-draft route error:", error);
    if (error instanceof Error && error.message.includes("Admin required")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
