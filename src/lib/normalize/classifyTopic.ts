import { AiNewsCategory } from '../types/ai-news';

/**
 * Keyword map.
 *
 * IMPORTANT: for "models" and "tools", the keywords here are used to CONFIRM
 * the item is genuinely about that category. Incidental mentions of a model
 * name (e.g. "uses Claude") must NOT be enough alone – use classifyTopic's
 * scoring logic below which now requires multiple keyword hits before assigning
 * those categories.
 */
const KEYWORD_MAP: Record<AiNewsCategory, string[]> = {
  models: [
    // Must be explicitly about a model release/update/API
    'model release', 'model weights', 'model api', 'model card', 'model checkpoint',
    'new model', 'model update', 'launched model', 'released model', 'model launch',
    'open weights', 'open-weights', 'multimodal model', 'reasoning model',
    'foundation model', 'frontier model', 'parameter count', 'context window',
    'model benchmark', 'model serving', 'inference engine', 'model availability',
    // Specific model identifiers (only when these ARE the subject)
    'gpt-4', 'gpt-5', 'claude 3', 'claude 4', 'gemini 1.5', 'gemini 2',
    'llama 3', 'llama 4', 'mistral', 'deepseek-r', 'qwen2', 'qwen3',
    'fable 5', 'claude fable', 'mythos 5', 'claude mythos', 'mythos-class',
    'fine-tuning', 'fine-tune', 'lora', 'qlora',
  ],
  companies: [
    // Direct company news – funding, leadership, strategy
    'openai announces', 'anthropic announces', 'google deepmind', 'meta ai announces',
    'microsoft ai', 'xai announces', 'hugging face releases', 'nvidia announces',
    'cohere', 'mistral ai', 'perplexity ai',
  ],
  research: [
    'arxiv', 'arxiv.org', 'research paper', 'preprint', 'peer-reviewed',
    'study finds', 'we present', 'we propose', 'our method', 'sota', 'state-of-the-art',
    'benchmark', 'ablation', 'transformer architecture', 'diffusion model',
    'training objective', 'evaluation methodology',
  ],
  tools: [
    // Must be an actual tool, framework, SDK, platform, or dev utility
    'sdk', 'developer framework', 'agent framework', 'rag pipeline',
    'vector database', 'inference api', 'ai library', 'ai playground',
    'open-source framework', 'developer platform', 'developer tool',
    'langchain', 'llamaindex', 'vllm', 'ollama', 'litellm', 'haystack',
    'crew ai', 'autogen', 'dspy', 'guidance', 'outlines',
    'ai assistant', 'copilot', 'code assistant', 'chat interface',
  ],
  policy: [
    'regulation', 'lawsuit', 'copyright infringement', 'eu ai act', 'government',
    'compliance', 'ban', 'executive order', 'export control', 'foreign access',
    'senate', 'congress', 'parliament', 'legislation', 'bill passed',
    'court ruling', 'ftc', 'gdpr', 'ai safety bill',
  ],
  safety: [
    'safety', 'alignment', 'ethics', 'bias', 'jailbreak', 'red teaming',
    'guardrail', 'guardrails', 'harm', 'responsible ai', 'ai risk',
    'misuse', 'dual-use', 'adversarial', 'robustness',
  ],
  funding: [
    'series a', 'series b', 'series c', 'seed round', 'fundraise',
    'raised $', 'raised million', 'raised billion', 'valuation',
    'acquired by', 'acquisition', 'ipo', 'venture capital', 'investment round',
  ],
  infrastructure: [
    'datacenter', 'data center', 'compute cluster', 'cooling system',
    'energy consumption', 'power consumption', 'training cluster',
    'hpc', 'supercomputer', 'network fabric', 'interconnect',
  ],
  chips: [
    'gpu', 'h100', 'h200', 'b200', 'tpu', 'npu', 'ai chip', 'silicon',
    'nvidia chip', 'amd mi', 'tsmc', 'wafer', 'blackwell', 'hopper',
    'custom chip', 'ai accelerator',
  ],
  'open-source': [
    'open source model', 'open-weights model', 'apache 2.0 license',
    'mit license model', 'community model', 'huggingface release',
  ],
  latest: [], // Fallback – always score 0
};

/**
 * Category minimum hit thresholds before assignment.
 *
 * High-risk categories (models, tools) need 2+ hits to prevent single-keyword
 * false positives from GitHub repo descriptions that mention e.g. "llama" once.
 */
const MIN_HITS: Partial<Record<AiNewsCategory, number>> = {
  models: 2,
  tools: 2,
};

/**
 * Classifies an article into an AiNewsCategory based on its title and summary.
 */
export function classifyTopic(title: string, summary: string = ''): AiNewsCategory {
  const content = `${title} ${summary}`.toLowerCase();

  let bestMatch: AiNewsCategory = 'latest';
  let maxScore = 0;

  for (const [category, keywords] of Object.entries(KEYWORD_MAP)) {
    let score = 0;
    for (const keyword of keywords) {
      if (content.includes(keyword)) {
        score += 1;
      }
    }

    const minHits = MIN_HITS[category as AiNewsCategory] ?? 1;
    if (score >= minHits && score > maxScore) {
      maxScore = score;
      bestMatch = category as AiNewsCategory;
    }
  }

  return bestMatch;
}

/** Detect the primary company subject from a title/summary. */
const COMPANY_LIST = [
  'openai', 'anthropic', 'google deepmind', 'deepmind', 'meta ai', 'meta',
  'microsoft', 'xai', 'mistral ai', 'mistral', 'perplexity', 'nvidia',
  'hugging face', 'cohere', 'stability ai', 'deepseek', 'qwen',
];

export function detectCompany(title: string, summary: string = ''): string | undefined {
  const content = `${title} ${summary}`.toLowerCase();
  // Match longer names first to avoid "meta" matching inside "metadata"
  const sorted = [...COMPANY_LIST].sort((a, b) => b.length - a.length);
  for (const company of sorted) {
    // Require word boundary-ish match: preceded/followed by non-letter
    const re = new RegExp(`(?<![a-z])${company}(?![a-z])`, 'i');
    if (re.test(content)) return company;
  }
  return undefined;
}

/**
 * Returns true only if this item is genuinely about a model release/update —
 * not just a repo that mentions a model name in passing.
 */
export function isGenuineModelSignal(title: string, summary: string = ''): boolean {
  const content = `${title} ${summary}`.toLowerCase();
  const modelReleaseKeywords = [
    'model release', 'model update', 'new model', 'launched model', 'open weights',
    'fine-tuning', 'model checkpoint', 'model api', 'model weights', 'model serving',
    'model card', 'foundation model', 'frontier model',
  ];
  return modelReleaseKeywords.some((kw) => content.includes(kw));
}

/**
 * Returns true only if this item is genuinely a developer tool/SDK/framework —
 * not just any repo.
 */
export function isGenuineToolSignal(title: string, summary: string = ''): boolean {
  const content = `${title} ${summary}`.toLowerCase();
  const toolKeywords = [
    'sdk', 'framework', 'library', 'agent framework', 'rag pipeline', 'vector database',
    'inference api', 'developer tool', 'developer platform', 'ai playground',
    'langchain', 'llamaindex', 'vllm', 'ollama', 'litellm', 'copilot', 'assistant',
  ];
  return toolKeywords.some((kw) => content.includes(kw));
}
