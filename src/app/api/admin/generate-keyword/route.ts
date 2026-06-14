import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdminUser } from "@/lib/admin/auth";
import { callOpenRouter } from "@/lib/ai/openrouter";

type KeywordArticleInput = {
  title?: string;
  dek?: string;
};

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();

    const body = await request.json();
    const { articles } = body;

    if (!articles || !Array.isArray(articles) || articles.length === 0) {
      return NextResponse.json({ error: "Missing articles" }, { status: 400 });
    }

    const contextText = (articles as KeywordArticleInput[])
      .map((article) => `Title: ${article.title || ""}\nSummary: ${article.dek || ""}`)
      .join("\n\n");

    const systemPrompt = "You are a strict SEO keyword API. You must analyze the articles and output ONLY a JSON object with a single key 'keyword' containing a 2-5 word keyword phrase. Example: {\"keyword\": \"Next.js hydration errors\"}";
    const userPrompt = `Articles:\n${contextText}`;

    const model = process.env.OPENROUTER_SEO_MODEL || process.env.OPENROUTER_FREE_MODEL || "google/gemma-4-26b-a4b-it:free";

    const result = await callOpenRouter({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
      max_tokens: 30,
      timeoutMs: 15000,
    });

    let keyword = "AI News";
    try {
      const parsed = JSON.parse(result || "{}");
      if (parsed.keyword) {
        keyword = parsed.keyword;
      }
    } catch {
      console.error("Failed to parse keyword JSON:", result);
      // Fallback cleanup if it failed to output pure JSON
      keyword = (result || "").replace(/^.*?:\s*/i, "").replace(/["'{}]/g, "").trim();
    }

    return NextResponse.json({ success: true, keyword });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate keyword";
    console.error("generate-keyword error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
