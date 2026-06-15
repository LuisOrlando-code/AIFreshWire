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
  dek?: unknown;
  description?: unknown;
  summary?: unknown;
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

function sourceDek(source: DraftSourceInput) {
  const value = source.dek || source.description || source.summary;
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function sourceName(source: DraftSourceInput) {
  const value = source.source_name || source.source;
  return typeof value === "string" && value.trim() ? value.trim() : "source reporting";
}

function stringField(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return slug || `ai-draft-${Date.now()}`;
}

function uniqueStrings(values: unknown[]) {
  return Array.from(
    new Set(values.filter((value): value is string => typeof value === "string" && value.trim().length > 0).map((value) => value.trim())),
  );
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

function buildFallbackBody(params: {
  primaryKeyword: string;
  sources: DraftSourceInput[];
  evidence: string;
}) {
  const primarySource = params.sources[0];
  const source = primarySource ? sourceName(primarySource) : "available source reporting";
  const title = primarySource ? sourceTitle(primarySource) : params.primaryKeyword;
  const dek = primarySource ? sourceDek(primarySource) : "";
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return [
    `# ${params.primaryKeyword}`,
    "",
    dek || `AIFreshWire is tracking ${params.primaryKeyword} based on available reporting from ${source}.`,
    "",
    "## Key Takeaways",
    "",
    `- ${source} reported the core development: ${title}.`,
    "- This article is being held for human review because the automated generator could not produce a complete editorial draft from the first pass.",
    "- Source evidence is linked below so an editor can quickly verify and expand the story.",
    "",
    "## What Happened",
    "",
    `${source} reported a development connected to ${params.primaryKeyword}. ${dek || "The available source material is limited, so this draft avoids adding facts beyond the supplied reporting."}`,
    "",
    "## Why It Matters",
    "",
    "For AI builders, operators, and business teams, this story may affect model access, vendor planning, policy exposure, or competitive positioning. Editors should verify the source record before publication and add any confirmed updates from official statements or corroborating reports.",
    "",
    "## What To Watch Next",
    "",
    "- Whether additional outlets corroborate the report.",
    "- Whether the companies or agencies named in the story publish official statements.",
    "- Whether the development changes model availability, compliance obligations, or enterprise AI planning.",
    "",
    params.evidence,
    "",
    "## Source & Confidence Note",
    "",
    `This article is based on ${source} reporting available to AIFreshWire as of ${today}. Because the automated draft required fallback handling, this story remains labeled **Developing** until an editor reviews the evidence and adds corroboration where needed.`,
  ]
    .filter(Boolean)
    .join("\n");
}

function completeDraftFields(parsed: unknown, params: {
  primaryKeyword: string;
  sources: unknown[];
  internalLinks: string[];
  entities: string[];
}): BlogDraft {
  const sourceInputs = params.sources.filter((source): source is DraftSourceInput => Boolean(source) && typeof source === "object");
  const primarySource = sourceInputs[0];
  const sourceTitleText = primarySource ? sourceTitle(primarySource) : params.primaryKeyword;
  const headline = stringField((parsed as Record<string, unknown>)?.h1)
    || stringField((parsed as Record<string, unknown>)?.seo_title)
    || params.primaryKeyword
    || sourceTitleText;
  const seoTitle = stringField((parsed as Record<string, unknown>)?.seo_title) || headline;
  const dek = stringField((parsed as Record<string, unknown>)?.dek)
    || (primarySource ? sourceDek(primarySource) : "")
    || `AIFreshWire is tracking ${headline} from available source reporting.`;
  const evidence = linkedSourceEvidenceMarkdown(sourceInputs);
  const fallbackBody = buildFallbackBody({
    primaryKeyword: headline,
    sources: sourceInputs,
    evidence,
  });

  const sourceEvidence = sourceInputs
    .map((source) => ({
      source_title: sourceTitle(source),
      source_url: sourceUrl(source),
      evidence_used: "Source used for the generated article and linked in the public Source Evidence section.",
      confidence_note: "Source URL supplied by the AIFreshWire ingestion pipeline.",
    }))
    .filter((source) => source.source_url);

  const value = parsed && typeof parsed === "object" ? parsed as Record<string, unknown> : {};
  const normalized = {
    ...value,
    seo_title: seoTitle,
    meta_description: stringField(value.meta_description) || dek.slice(0, 155),
    slug: stringField(value.slug) || slugify(seoTitle),
    h1: headline,
    dek,
    excerpt: stringField(value.excerpt) || dek,
    public_body_markdown: stringField(value.public_body_markdown) || fallbackBody,
    source_evidence: Array.isArray(value.source_evidence) && value.source_evidence.length > 0
      ? value.source_evidence
      : sourceEvidence,
    verification_status: stringField(value.verification_status) || "developing",
    confidence_score: typeof value.confidence_score === "number" ? value.confidence_score : 60,
    entity_tags: Array.isArray(value.entity_tags) ? uniqueStrings(value.entity_tags) : uniqueStrings(params.entities),
    internal_link_suggestions: Array.isArray(value.internal_link_suggestions) ? value.internal_link_suggestions : params.internalLinks,
    schema_type: stringField(value.schema_type) || "Article",
    human_editor_checklist: Array.isArray(value.human_editor_checklist) && value.human_editor_checklist.length > 0
      ? value.human_editor_checklist
      : ["Verify source links", "Add corroborating source if available", "Review headline, excerpt, and Source & Confidence Note before publishing"],
    risks_or_unknowns: Array.isArray(value.risks_or_unknowns) ? value.risks_or_unknowns : ["Automated fallback draft requires human editorial review."],
    should_publish: typeof value.should_publish === "boolean" ? value.should_publish : false,
    publish_reasoning: stringField(value.publish_reasoning) || "Hold for human review until source evidence and editorial framing are checked.",
    source_completeness: ["headline_only", "excerpt_only", "full_article", "multi_source"].includes(stringField(value.source_completeness))
      ? value.source_completeness
      : (sourceInputs.length > 1 ? "multi_source" : "excerpt_only"),
    sensitive_story: typeof value.sensitive_story === "boolean" ? value.sensitive_story : shouldUsePaidModel(params.sources),
    needs_second_source: typeof value.needs_second_source === "boolean" ? value.needs_second_source : sourceInputs.length < 2,
    public_confidence_label: stringField(value.public_confidence_label) || "Developing",
  };

  return ensureLinkedSourceEvidence(blogDraftSchema.parse(normalized), params.sources);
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

  const allowPaidFallback = shouldUsePaidModel(params.sources);
  const model = process.env.OPENROUTER_FREE_MODEL || "google/gemma-4-26b-a4b-it:free";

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
      allowPaidFallback,
      timeoutMs: params.timeoutMs,
    });

    const parsed = parseModelJson(rawOutput);
    const validated = completeDraftFields(parsed, params);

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
        allowPaidFallback,
        timeoutMs: params.timeoutMs,
      });

      const parsed = parseModelJson(repairOutput);
      const validated = completeDraftFields(parsed, params);
      return { success: true, data: validated };
    } catch (retryError: unknown) {
      console.error("Retry failed:", retryError);
      return { success: false, error: retryError instanceof Error ? retryError.message : "Failed to generate valid draft", rawOutput };
    }
  }
}
