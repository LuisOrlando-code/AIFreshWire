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

    const prompt = `You are a world-class SEO strategist. Based on the following news articles, generate the single best, high-volume search keyword or keyphrase (2-5 words) that this blog post should target to rank on Google. 

Do not include quotes, markdown, or any conversational text. Reply with ONLY the keyword.

Articles:
${contextText}`;

    const model = process.env.OPENROUTER_SEO_MODEL || "google/gemma-4-26b-a4b-it:free";

    const result = await callOpenRouter({
      model,
      fallbackModels: ["nvidia/nemotron-3-ultra-550b-a55b:free"],
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
      max_tokens: 20,
      timeoutMs: 15000,
    });

    const keyword = result?.trim().replace(/["']/g, "") || "AI News";

    return NextResponse.json({ success: true, keyword });
  } catch (error: any) {
    console.error("generate-keyword error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate keyword" }, { status: 500 });
  }
}
