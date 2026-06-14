import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

import { callOpenRouter } from '../lib/ai/openrouter';

async function testGemma() {
  const model = process.env.OPENROUTER_BLOG_MODEL || "google/gemini-2.5-flash";
  console.log(`Testing ${model}...`);
  
  const article = {
    title: "OpenAI Launches Next-Gen Reasoning Model 'Strawberry'",
    summary: "OpenAI has officially launched its heavily rumored 'Strawberry' project, introducing a new class of models designed for advanced reasoning, complex mathematics, and coding tasks.",
    category: "models",
    primaryEntity: "OpenAI"
  };

  const prompt = `You are a senior AI intelligence analyst. Read the following AI news update and explain 'Why it matters' in 1-2 sharp, insightful sentences. Focus on the strategic, technical, or market implications. No fluff, no generic statements.

Title: ${article.title}
Summary: ${article.summary}
Category: ${article.category}
Entity: ${article.primaryEntity}`;

  try {
    const response = await callOpenRouter({
       model,
       messages: [
         { role: "system", content: "You write sharp, concise AI intelligence briefings." },
         { role: "user", content: prompt }
       ]
    });
    
    console.log("==========================================");
    console.log("ARTICLE TITLE:", article.title);
    console.log("==========================================");
    console.log("GEMMA 'WHY IT MATTERS':");
    console.log(response);
    console.log("==========================================");
  } catch (e) {
    console.error("Error calling OpenRouter:", e);
  }
}

testGemma();
