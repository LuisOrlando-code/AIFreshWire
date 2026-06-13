"use server";

import { revalidatePath, unstable_noStore as noStore } from "next/cache";
import { requireAdminUser } from "./auth";
import { supabaseAdmin } from "../supabase/client";
import { getLatestArticles } from "../data/fetchFromSupabase";

export async function toggleArticleFeatured(id: string, isFeatured: boolean) {
  // Ensure the user is an admin
  await requireAdminUser();

  if (isFeatured) {
    // Ensure only ONE article can be featured at a time
    await supabaseAdmin
      .from("ai_articles")
      .update({ is_featured: false })
      .eq("is_featured", true);
  }

  const { error } = await supabaseAdmin
    .from("ai_articles")
    .update({ is_featured: isFeatured })
    .eq("id", id);

  if (error) {
    console.error("Error toggling featured status:", error);
    throw new Error("Failed to update featured status.");
  }

  // Revalidate both the home page (for the Hero Feed) and the admin page
  revalidatePath("/");
  revalidatePath("/admin");

  return { success: true };
}

export async function createSponsoredSignal(formData: FormData) {
  await requireAdminUser();

  const title = formData.get("title") as string;
  const url = formData.get("url") as string;
  const sponsorName = formData.get("sponsorName") as string;
  const category = formData.get("category") as string;

  if (!title || !url || !sponsorName || !category) {
    throw new Error("Missing required fields");
  }

  const id = crypto.randomUUID();
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "") + "-" + id.split("-")[0];

  const payload = {
    id,
    slug,
    title,
    url,
    source_name: sponsorName,
    source_domain: new URL(url).hostname.replace(/^www\./, ""),
    source_url: url,
    source_type: "official",
    category,
    published_at: new Date().toISOString(),
    raw_provider: "rss",
    content_origin: "manual-seed",
    confidence_score: 50,
    impact_score: 0,
    signal_score: 0,
    is_sponsored: true,
    sponsor_name: sponsorName,
    sponsorship_disclosure: "Partner Placement. Paid placement can buy visibility, not fake authority. Signal Score and Confidence Score remain editorial/truth-layer fields.",
    ai_relevance_score: 50,
    ai_relevance_reason: "Partner placement requires editorial review before it can qualify as a main-feed AI story.",
    homepage_visibility_reason: "Hidden from main feed until manually reviewed for AI relevance.",
    is_ai_first: false,
    is_featured: false,
  };

  const { error } = await supabaseAdmin.from("ai_articles").insert(payload);

  if (error) {
    console.error("Error creating sponsored signal:", error);
    throw new Error("Failed to create sponsored signal.");
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return { success: true };
}

export async function generateNewsletter() {
  noStore();
  await requireAdminUser();

  const articles = await getLatestArticles(5);

  if (!articles || articles.length === 0) {
    throw new Error("No articles found to generate newsletter");
  }

  const date = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  let markdown = `# AIFreshWire Briefing - ${date}\n\n`;
  markdown += `Here are the top signals crossing the wire today:\n\n`;

  let html = `
    <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #050505; color: #a1a1aa; padding: 32px 16px; line-height: 1.6; max-width: 600px; margin: 0 auto;">
      <div style="border-bottom: 1px solid #27272a; padding-bottom: 24px; margin-bottom: 32px;">
        <h1 style="color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: 0.05em; margin: 0 0 8px 0;">
          AIFresh<span style="color: #00ff9d;">Wire</span>
        </h1>
        <p style="color: #a1a1aa; font-size: 14px; margin: 0; text-transform: uppercase; letter-spacing: 0.05em;">Intelligence Briefing &bull; ${date}</p>
      </div>
      <p style="color: #ffffff; font-size: 16px; font-weight: 500; margin-bottom: 32px;">Here are the top signals crossing the wire today:</p>
  `;

  articles.forEach((article, index) => {
    // Markdown
    markdown += `## ${index + 1}. [${article.title}](${article.url})\n`;
    if (article.dek) markdown += `*${article.dek}*\n\n`;
    markdown += `**Source:** ${article.sourceName} | **Category:** ${article.category.toUpperCase()}\n\n`;
    if (article.whyItMatters && article.whyItMatters.length > 0) {
      markdown += `**Why It Matters:**\n`;
      article.whyItMatters.forEach(point => { markdown += `- ${point}\n`; });
      markdown += `\n`;
    }
    markdown += `---\n\n`;

    // HTML
    html += `
      <div style="margin-bottom: 40px;">
        <div style="display: flex; align-items: baseline; margin-bottom: 12px;">
          <span style="color: #00ff9d; font-family: monospace; font-size: 16px; font-weight: 700; margin-right: 12px;">0${index + 1}</span>
          <h2 style="margin: 0; font-size: 18px; line-height: 1.4;">
            <a href="${article.url}" style="color: #ffffff; text-decoration: none; font-weight: 700;">${article.title}</a>
          </h2>
        </div>
    `;

    if (article.dek) {
      html += `<p style="color: #d4d4d8; font-size: 15px; margin: 0 0 16px 0;">${article.dek}</p>`;
    }

    html += `
        <div style="margin-bottom: 16px;">
          <span style="background-color: #18181b; border: 1px solid #27272a; color: #a1a1aa; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; padding: 4px 8px; border-radius: 4px; margin-right: 8px;">${article.sourceName}</span>
          <span style="background-color: #00ff9d15; border: 1px solid #00ff9d40; color: #00ff9d; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; padding: 4px 8px; border-radius: 4px;">${article.category}</span>
        </div>
    `;

    if (article.whyItMatters && article.whyItMatters.length > 0) {
      html += `
        <div style="background-color: #0a0a0a; border-left: 2px solid #00ff9d; padding: 12px 16px; margin-top: 16px;">
          <p style="color: #ffffff; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 8px 0;">Why It Matters</p>
          <ul style="margin: 0; padding-left: 20px; color: #a1a1aa; font-size: 14px;">
      `;
      article.whyItMatters.forEach(point => {
        html += `<li style="margin-bottom: 4px;">${point}</li>`;
      });
      html += `</ul></div>`;
    }

    html += `</div>`;
    if (index < articles.length - 1) {
      html += `<hr style="border: none; border-top: 1px solid #27272a; margin: 0 0 40px 0;" />`;
    }
  });

  markdown += `\n*Stay ahead of the curve.*\n[Read more on AIFreshWire](https://aifreshwire.com)\n`;
  html += `
      <div style="margin-top: 48px; padding-top: 24px; border-top: 1px solid #27272a; text-align: center;">
        <p style="color: #71717a; font-size: 12px; margin: 0 0 8px 0;">Stay ahead of the curve.</p>
        <a href="https://aifreshwire.com" style="color: #00ff9d; text-decoration: none; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em;">Read more on AIFreshWire &rarr;</a>
      </div>
    </div>
  `;

  return { markdown, html };
}
