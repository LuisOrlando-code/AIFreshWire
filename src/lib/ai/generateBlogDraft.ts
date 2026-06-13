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
  body_markdown: z.string().min(1),
  source_evidence: z.array(z.object({
    source_title: z.string(),
    source_url: z.string().url().or(z.string().min(1)),
    evidence_used: z.string(),
    confidence_note: z.string()
  })).min(1),
  verification_status: z.string().min(1),
  confidence_score: z.number(),
  entity_tags: z.array(z.string()),
  internal_link_suggestions: z.array(z.string()),
  schema_type: z.string(),
  human_editor_checklist: z.array(z.string()),
  risks_or_unknowns: z.array(z.string()),
  should_publish: z.boolean(),
  publish_reasoning: z.string()
});

export type BlogDraft = z.infer<typeof blogDraftSchema>;

export async function generateBlogDraft(params: {
  primaryKeyword: string;
  secondaryKeywords: string[];
  sources: unknown[];
  internalLinks: string[];
  entities: string[];
}): Promise<{ success: true; data: BlogDraft } | { success: false; error: string; rawOutput?: string }> {
  
  const userPrompt = blogUserPromptTemplate
    .replace('{primaryKeyword}', params.primaryKeyword)
    .replace('{secondaryKeywords}', params.secondaryKeywords.join(', '))
    .replace('{sourcesJson}', JSON.stringify(params.sources, null, 2))
    .replace('{internalLinksJson}', JSON.stringify(params.internalLinks, null, 2))
    .replace('{entitiesJson}', JSON.stringify(params.entities, null, 2))
    .replace('{currentDate}', new Date().toISOString());

  const model = process.env.OPENROUTER_BLOG_MODEL || "nex-agi/nex-n2-pro:free";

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
      max_tokens: 3500,
      response_format: { type: "json_object" }
    });

    const parsed = JSON.parse(rawOutput);
    const validated = blogDraftSchema.parse(parsed);

    // Additional custom validations requested by user
    if (!validated.body_markdown || validated.body_markdown.trim() === '') {
      throw new Error("Body is empty.");
    }
    if (validated.source_evidence.length === 0) {
      throw new Error("Source URLs are missing.");
    }

    return { success: true, data: validated };
  } catch (error) {
    console.error("Initial generation failed or invalid JSON:", error);
    
    // Retry once with a repair prompt
    try {
      console.log("Retrying with repair prompt...");
      const repairOutput = await callOpenRouter({
        model,
        messages: [
          { role: 'system', content: blogSystemPrompt },
          { role: 'user', content: userPrompt },
          { role: 'assistant', content: rawOutput },
          { role: 'user', content: "Your previous output was invalid JSON or failed schema validation. Please fix the formatting and return ONLY valid JSON matching the schema." }
        ],
        temperature: 0.1,
        top_p: 0.9,
        max_tokens: 3500,
        response_format: { type: "json_object" }
      });

      const parsed = JSON.parse(repairOutput);
      const validated = blogDraftSchema.parse(parsed);
      return { success: true, data: validated };
    } catch (retryError: unknown) {
      console.error("Retry failed:", retryError);
      return { success: false, error: retryError instanceof Error ? retryError.message : "Failed to generate valid draft", rawOutput };
    }
  }
}
