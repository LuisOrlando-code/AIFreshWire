import { z } from 'zod';
import { callOpenRouter } from './openrouter';
import { blogSystemPrompt, blogUserPromptTemplate } from './prompts/blogSystemPrompt';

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
  timeline: z.array(z.string()).optional(),
  source_limitations: z.array(z.string()).optional(),
  public_confidence_label: z.string(),
  admin_publish_blockers: z.array(z.string()).optional()
});

export type BlogDraft = z.infer<typeof blogDraftSchema>;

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

  const model = process.env.OPENROUTER_BLOG_MODEL || "google/gemma-4-26b-a4b-it:free";

  let rawOutput = '';
  try {
    rawOutput = await callOpenRouter({
      model,
      fallbackModels: ["nvidia/nemotron-3-ultra-550b-a55b:free"],
      messages: [
        { role: 'system', content: blogSystemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.35,
      top_p: 0.9,
      max_tokens: params.maxTokens ?? 16000,
      timeoutMs: params.timeoutMs,
    });

    const parsed = parseModelJson(rawOutput);
    const validated = blogDraftSchema.parse(parsed);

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
        fallbackModels: ["nvidia/nemotron-3-ultra-550b-a55b:free"],
        messages: [
          { role: 'system', content: blogSystemPrompt },
          { role: 'user', content: userPrompt },
          { role: 'assistant', content: rawOutput || "" },
          { role: 'user', content: "Your previous output was invalid JSON or failed schema validation. Please fix the formatting and return ONLY valid JSON matching the schema without any markdown wrapping." }
        ],
        temperature: 0.1,
        top_p: 0.9,
        max_tokens: params.maxTokens ?? 16000,
        timeoutMs: params.timeoutMs,
      });

      const parsed = parseModelJson(repairOutput);
      const validated = blogDraftSchema.parse(parsed);
      return { success: true, data: validated };
    } catch (retryError: unknown) {
      console.error("Retry failed:", retryError);
      return { success: false, error: retryError instanceof Error ? retryError.message : "Failed to generate valid draft", rawOutput };
    }
  }
}
