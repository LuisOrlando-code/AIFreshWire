import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdminUser } from "@/lib/admin/auth";
import { callOpenRouter } from "@/lib/ai/openrouter";

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();

    const body = await request.json();
    const { articles } = body;

    if (!articles || !Array.isArray(articles) || articles.length === 0) {
      return NextResponse.json({ error: "Missing articles" }, { status: 400 });
    }

    const contextText = articles.map((a: any) => `Title: ${a.title}\nSummary: ${a.dek}`).join("\n\n");

    const systemPrompt = "You are a rigid, automated SEO keyword extraction API. Your ONLY output must be the final 2-5 word keyword phrase. Do not write full sentences. Do not acknowledge the prompt.";
    const userPrompt = `Identify the single highest-volume 2-5 word SEO keyword phrase for a blog post about the following articles.

Example 1:
Articles:
Title: OpenAI releases GPT-4.5
Summary: The new model is faster and cheaper.
Output: OpenAI GPT-4.5 release

Example 2:
Articles:
Title: How to fix Next.js hydration errors
Summary: A guide to debugging React mismatch errors.
Output: Next.js hydration errors

Your Turn:
Articles:
${contextText}

Output:`;

    const model = process.env.OPENROUTER_SEO_MODEL || "google/gemma-4-26b-a4b-it:free";

    const result = await callOpenRouter({
      model,
      fallbackModels: ["nvidia/nemotron-3-ultra-550b-a55b:free"],
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.1,
      max_tokens: 15,
      timeoutMs: 15000,
    });

    let keyword = result?.trim() || "AI News";
    
    // Clean up common conversational prefixes if the model ignores instructions
    keyword = keyword.replace(/^Output:\s*/i, "")
      .replace(/^Keyword:\s*/i, "")
      .replace(/^Here is the.*?keyword.*?:/i, "")
      .replace(/^The best.*?keyword.*?is/i, "")
      .replace(/^["'](.*)["']$/, "$1") // remove surrounding quotes
      .replace(/\.$/, "") // remove trailing period
      .trim();

    return NextResponse.json({ success: true, keyword });
  } catch (error: any) {
    console.error("generate-keyword error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate keyword" }, { status: 500 });
  }
}
