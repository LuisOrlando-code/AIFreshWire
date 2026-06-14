export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { requireAdminUser } from "@/lib/admin/auth";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { supabaseAdmin } from "@/lib/supabase/client";
import { mapArticleRow } from "@/lib/data/fetchFromSupabase";
import { siteMetadata } from "@/lib/seo/siteMetadata";

export const metadata: Metadata = {
  title: "Social Queue - AIFreshWire Admin",
  robots: { index: false, follow: false },
};

type ArticleQaClient = {
  from: (table: "ai_articles") => {
    select: (columns: string) => {
      gte: (column: string, value: number) => {
        order: (column: string, options: { ascending: boolean }) => {
          limit: (count: number) => Promise<{ data: unknown[] | null }>;
        };
      };
    };
  };
};

export default async function SocialQueuePage() {
  await requireAdminUser();

  const db = supabaseAdmin as unknown as ArticleQaClient;
  const { data } = await db
    .from("ai_articles")
    .select("*")
    .gte("ai_relevance_score", 80)
    .order("published_at", { ascending: false })
    .limit(30);

  const articles = (data || []).map(mapArticleRow);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Social Editorial Queue</h1>
          <p className="mt-2 text-sm text-foreground-secondary">
            Review and manually post the highest-signal AI news directly to your social timelines. Cost: $0.00.
          </p>
        </div>
        <AdminSignOutButton />
      </div>

      <div className="grid gap-6">
        {articles.map((article) => {
          const articleUrl = `${siteMetadata.url}/news/${article.slug}`;
          
          let insightText = '';
          if (article.whyItMatters && article.whyItMatters.length > 0) {
            insightText = article.whyItMatters[0];
          } else {
            insightText = article.summary || article.dek || 'Breaking AI news tracked by AIFreshWire.';
          }

          const tweetText = `🚨 ${article.title}\n\n${insightText}\n\n${articleUrl}`;
          const encodedTweet = encodeURIComponent(tweetText);
          const encodedUrl = encodeURIComponent(articleUrl);

          const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodedTweet}`;
          // Facebook's sharer primarily uses the URL to fetch OpenGraph tags (which our platform handles perfectly).
          const facebookSharerUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;

          return (
            <div key={article.id} className="rounded-xl border border-border-subtle bg-surface p-6 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                
                <div className="flex-1 space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="rounded bg-signal-cyan/10 px-2 py-0.5 text-xs font-bold text-signal-cyan">
                        Score: {article.aiRelevanceScore}
                      </span>
                      <span className="text-xs text-foreground-muted">
                        {new Date(article.publishedAt).toLocaleString()}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-foreground leading-snug">
                      {article.title}
                    </h2>
                  </div>

                  <div className="rounded-lg bg-surface-elevated p-4 border border-border-subtle">
                    <p className="text-sm font-mono text-foreground-secondary whitespace-pre-wrap">
                      🚨 {article.title}{"\n\n"}
                      {insightText}{"\n\n"}
                      {articleUrl}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 min-w-[200px]">
                  <a
                    href={twitterIntentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-bold text-background transition-transform hover:scale-105 active:scale-95"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    Post to X
                  </a>
                  
                  <a
                    href={facebookSharerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#1877F2] px-4 py-2 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                    </svg>
                    Share to Facebook
                  </a>
                </div>

              </div>
            </div>
          );
        })}

        {articles.length === 0 && (
          <div className="rounded-xl border border-border-subtle bg-surface p-12 text-center text-foreground-secondary">
            No highly relevant articles found yet.
          </div>
        )}
      </div>
    </div>
  );
}
