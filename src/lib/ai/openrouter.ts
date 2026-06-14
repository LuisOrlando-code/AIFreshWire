/**
 * OpenRouter API client
 * Keeping the logic server-side to ensure OPENROUTER_API_KEY is not exposed to the client.
 */

/**
 * OpenRouter API client
 * Keeping the logic server-side to ensure OPENROUTER_API_KEY is not exposed to the client.
 */

export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OpenRouterOptions {
  model: string;
  fallbackModels?: string[];
  messages: OpenRouterMessage[];
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  response_format?: { type: "json_object" };
  timeoutMs?: number;
  tools?: Array<{
    type: "openrouter:web_search";
    parameters?: {
      engine?: "auto" | "native" | "exa" | "firecrawl" | "parallel" | "perplexity";
      max_results?: number;
      max_total_results?: number;
      search_context_size?: "low" | "medium" | "high";
      allowed_domains?: string[];
      excluded_domains?: string[];
    };
  }>;
}

function cleanHeaderEnvValue(value: string | undefined, fallback = "") {
  return (value || fallback)
    .replace(/^\uFEFF/, "")
    .replace(/\uFEFF/g, "")
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/[\r\n]/g, "");
}

export async function callOpenRouter(options: OpenRouterOptions): Promise<any> {
  const apiKey = cleanHeaderEnvValue(process.env.OPENROUTER_API_KEY);
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set.");
  }
  const referer = cleanHeaderEnvValue(process.env.AIFRESHWIRE_BASE_URL, "https://www.aifreshwire.com");

  const fallback = options.fallbackModels || [
    "meta-llama/llama-3.3-70b-instruct:free",
    "qwen/qwen3-coder:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free"
  ];
  const modelsToTry = [options.model, ...fallback];
  let lastError: Error | null = null;
  let allRateLimited = true;

  for (const currentModel of modelsToTry) {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": referer,
          "X-Title": "AIFreshWire Editorial Engine",
        },
        signal: AbortSignal.timeout(options.timeoutMs ?? 55000),
        body: JSON.stringify({
          model: currentModel,
          messages: options.messages,
          temperature: options.temperature,
          top_p: options.top_p,
          max_tokens: options.max_tokens,
          // Only send response_format if the model supports it (skip for fallbacks)
          ...(currentModel === options.model && options.response_format
            ? { response_format: options.response_format }
            : {}),
          tools: options.tools,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        // 404 means the model doesn't exist — skip it
        if (response.status === 404) {
          console.warn(`Model ${currentModel} not found (404), skipping.`);
          allRateLimited = false;
          lastError = new Error(`Model ${currentModel} not found.`);
          continue;
        }
        // 429 means rate limited — track it and keep trying
        if (response.status === 429) {
          console.warn(`Rate limited on model ${currentModel}, trying next fallback.`);
          lastError = new Error(`Rate limit reached for all AI models. Please try again in a few minutes.`);
          continue;
        }
        allRateLimited = false;
        throw new Error(`OpenRouter API error (${response.status}) for model ${currentModel}: ${errorText}`);
      }

      allRateLimited = false;
      const data = await response.json();
      if (!data.choices || data.choices.length === 0) {
        throw new Error(`No choices returned from OpenRouter for model ${currentModel}.`);
      }

      const content = data.choices[0].message?.content;
      if (content === null || content === undefined) {
        console.error(`OpenRouter returned null/undefined content for model ${currentModel}:`, JSON.stringify(data, null, 2));
      }

      return content;
    } catch (error: any) {
      // Don't overwrite our clean rate-limit message with raw API errors
      if (!error.message.includes("Rate limit reached")) {
        allRateLimited = false;
      }
      console.warn(`Failed with model ${currentModel}:`, error.message);
      lastError = error;
    }
  }

  if (allRateLimited) {
    throw new Error("Rate limit reached for all AI models. Please try again in a few minutes, or add credits at openrouter.ai.");
  }

  throw lastError || new Error("All OpenRouter models failed.");
}
