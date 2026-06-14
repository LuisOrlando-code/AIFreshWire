import { z } from 'zod';
import { callOpenRouter } from './openrouter';
import { blogSystemPrompt, blogUserPromptTemplate } from './prompts/blogSystemPrompt';

const timelineEntrySchema = z.union([
  z.string(),
  z.record(z.string(), z.unknown()).transform((entry) =>
    Object.values(entry)
      .filter((value) => value !== null && value !== undefined)
      .map(String)
      .join(" - "),
  ),
]);

const blogDraftSchema = z.object({
  seo_title: z.string().min(1),
  meta_description: z.string().min(1),
  slug: z.string().min(1),
  h1: z.string().min(1),
  dek: z.string(),
  excerpt: z.string().min(1),
  public_body_markdown: z.string().min(1),
  source_evidence: z.array(z.object({
    source_title: z.string(),
    source_url: z.string().url().or(z.string().min(1)),
    evidence_used: z.string(),
    confidence_note: z.string()
  })).min(1),
  verification_status: z.string().min(1),
  confidence_score: z.number(),
  entity_tags: z.array(z.string()),
  internal_link_suggestions: z.array(z.object({
    title: z.string().optional(),
    url: z.string().optional(),
    context: z.string().optional()
  })).or(z.array(z.string())),
  schema_type: z.string(),
  human_editor_checklist: z.array(z.string()),
  risks_or_unknowns: z.array(z.string()),
  should_publish: z.boolean(),
  publish_reasoning: z.string(),
  // New QA and Admin fields
  admin_editor_notes: z.string().optional(),
  unsupported_entities: z.array(z.string()).optional(),
  unsupported_entity_notes: z.string().optional(),
  needs_corroboration: z.boolean().optional(),
  minimum_publish_sources_met: z.boolean().optional(),
  public_language_warnings: z.array(z.string()).optional(),
  revision_recommendations: z.array(z.string()).optional(),
  draft_qa_scores: z.object({
    source_support: z.number(),
    original_analysis: z.number(),
    reader_clarity: z.number(),
    seo_structure: z.number(),
    trust_verification_clarity: z.number(),
    duplication_repetition_risk: z.number()
  }).optional(),
  // New Admin Metadata fields for Source & Sensitivity Checks
  source_completeness: z.enum(['headline_only', 'excerpt_only', 'full_article', 'multi_source']),
  sensitive_story: z.boolean(),
  needs_second_source: z.boolean(),
  timeline: z.array(timelineEntrySchema).optional(),
  source_limitations: z.array(z.string()).optional(),
  public_confidence_label: z.string(),
  admin_publish_blockers: z.array(z.string()).optional()
});

export type BlogDraft = z.infer<typeof blogDraftSchema>;

type DraftSourceInput = {
  title?: unknown;
  source?: unknown;
  source_name?: unknown;
  url?: unknown;
  source_url?: unknown;
  ai_relevance_score?: unknown;
  signal_score?: unknown;
  category?: unknown;
  published_at?: unknown;
};

function parseModelJson(output: string) {
  const cleanedOutput = (output || "")
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  if (!cleanedOutput) {
    throw new Error("AI returned an empty response. Try updating the draft again or switch to another free model.");
  }

  try {
    return JSON.parse(cleanedOutput);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    throw new Error(`AI returned invalid JSON: ${message}`);
  }
}

function numericScore(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function sourceUrl(source: DraftSourceInput) {
  const value = source.url || source.source_url;
  return typeof value === "string" ? value : "";
}

function sourceTitle(source: DraftSourceInput) {
  const value = source.title || source.source || source.source_name || sourceUrl(source);
  return typeof value === "string" && value.trim() ? value.trim() : "Source";
}

function isHighValueSource(source: DraftSourceInput) {
  const aiScore = numericScore(source.ai_relevance_score);
  const signalScore = numericScore(source.signal_score);
  const category = typeof source.category === "string" ? source.category.toLowerCase() : "";
  const publishedAt = typeof source.published_at === "string" ? Date.parse(source.published_at) : Number.NaN;
  const ageHours = Number.isNaN(publishedAt) ? Infinity : (Date.now() - publishedAt) / (1000 * 60 * 60);

  return (
    aiScore >= 90 ||
    signalScore >= 85 ||
    (ageHours <= 12 && ["models", "policy", "funding", "safety"].includes(category))
  );
}

function shouldUsePaidModel(sources: unknown[]) {
  return sources.some((source) => source && typeof source === "object" && isHighValueSource(source as DraftSourceInput));
}

function linkedSourceEvidenceMarkdown(sources: DraftSourceInput[]) {
  const seen = new Set<string>();
  const links = sources
    .map((source) => ({ title: sourceTitle(source), url: sourceUrl(source) }))
    .filter(({ url }) => {
      if (!url || seen.has(url)) return false;
      seen.add(url);
      return true;
    });

  if (links.length === 0) return "";

  return [
    "## Source Evidence",
    "",
    ...links.map(({ title, url }, index) => `${index + 1}. [${title}](${url})`),
  ].join("\n");
}

function ensureLinkedSourceEvidence(draft: BlogDraft, originalSources: unknown[]): BlogDraft {
  const sourceInputs = originalSources.filter((source): source is DraftSourceInput => Boolean(source) && typeof source === "object");
  const evidence = linkedSourceEvidenceMarkdown(sourceInputs);
  if (!evidence) return draft;

  const body = draft.public_body_markdown || "";
  const sourceSectionPattern = /\n{0,2}## Source Evidence[\s\S]*?(?=\n## |\s*$)/i;
  const publicBody = sourceSectionPattern.test(body)
    ? body.replace(sourceSectionPattern, `\n\n${evidence}\n`).trim()
    : `${body.trim()}\n\n${evidence}`.trim();

  const sourceEvidence = sourceInputs
    .map((source) => ({
      source_title: sourceTitle(source),
      source_url: sourceUrl(source),
      evidence_used: "Source used for the generated article and linked in the public Source Evidence section.",
      confidence_note: "Source URL supplied by the AIFreshWire ingestion pipeline.",
    }))
    .filter((source) => source.source_url);

  return {
    ...draft,
    public_body_markdown: publicBody,
    source_evidence: sourceEvidence.length > 0 ? sourceEvidence : draft.source_evidence,
  };
}

export async function generateBlogDraft(params: {
  primaryKeyword: string;
  secondaryKeywords: string[];
  sources: unknown[];
  internalLinks: string[];
  entities: string[];
  maxTokens?: number;
  timeoutMs?: number;
  retryOnFailure?: boolean;
}): Promise<{ success: true; data: BlogDraft } | { success: false; error: string; rawOutput?: string }> {
  
  const userPrompt = blogUserPromptTemplate
    .replace('{primaryKeyword}', params.primaryKeyword)
    .replace('{secondaryKeywords}', params.secondaryKeywords.join(', '))
    .replace('{sourcesJson}', JSON.stringify(params.sources, null, 2))
    .replace('{internalLinksJson}', JSON.stringify(params.internalLinks, null, 2))
    .replace('{entitiesJson}', JSON.stringify(params.entities, null, 2))
    .replace('{currentDate}', new Date().toISOString());

  const usePaidModel = shouldUsePaidModel(params.sources);
  const model = usePaidModel
    ? process.env.OPENROUTER_PAID_MODEL || process.env.OPENROUTER_BLOG_MODEL || "google/gemini-2.5-flash"
    : process.env.OPENROUTER_FREE_MODEL || "google/gemma-4-26b-a4b-it:free";

  let rawOutput = '';
  try {
    rawOutput = await callOpenRouter({
      model,
      messages: [
        { role: 'system', content: blogSystemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.35,
      top_p: 0.9,
      max_tokens: params.maxTokens ?? 16000,
      response_format: { type: 'json_object' },
      allowPaidFallback: usePaidModel,
      timeoutMs: params.timeoutMs,
    });

    const parsed = parseModelJson(rawOutput);
    const validated = ensureLinkedSourceEvidence(blogDraftSchema.parse(parsed), params.sources);

    // Additional custom validations requested by user
    if (!validated.public_body_markdown || validated.public_body_markdown.trim() === '') {
      throw new Error("Body is empty.");
    }
    if (validated.source_evidence.length === 0) {
      throw new Error("Source URLs are missing.");
    }

    return { success: true, data: validated };
  } catch (error) {
    console.error("Initial generation failed or invalid JSON:", error);

    if (params.retryOnFailure === false) {
      return { success: false, error: error instanceof Error ? error.message : "Failed to generate valid draft", rawOutput };
    }
    
    // Retry once with a repair prompt
    try {
      console.log("Retrying with repair prompt...");
      const repairOutput = await callOpenRouter({
        model,
        messages: [
          { role: 'system', content: blogSystemPrompt },
          { role: 'user', content: userPrompt },
          { role: 'assistant', content: rawOutput || "" },
          { role: 'user', content: "Your previous output was invalid JSON or failed schema validation. Please fix the formatting and return ONLY valid JSON matching the schema without any markdown wrapping." }
        ],
        temperature: 0.1,
        top_p: 0.9,
        max_tokens: params.maxTokens ?? 16000,
        response_format: { type: 'json_object' },
        allowPaidFallback: usePaidModel,
        timeoutMs: params.timeoutMs,
      });

      const parsed = parseModelJson(repairOutput);
      const validated = ensureLinkedSourceEvidence(blogDraftSchema.parse(parsed), params.sources);
      return { success: true, data: validated };
    } catch (retryError: unknown) {
      console.error("Retry failed:", retryError);
      return { success: false, error: retryError instanceof Error ? retryError.message : "Failed to generate valid draft", rawOutput };
    }
  }
}
