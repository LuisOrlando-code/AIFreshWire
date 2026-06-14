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

    const systemPrompt = "You are an automated SEO keyword generator API. You MUST output ONLY a single 2-5 word keyword or keyphrase. NEVER output any conversational text, explanations, or quotes. Do not describe what the user wants.";
    const userPrompt = `Generate the single best high-volume search keyword for a blog post covering these articles:\n\n${contextText}\n\nKeyword:`;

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
    keyword = keyword.replace(/^Here is the.*?keyword.*?:/i, "")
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
