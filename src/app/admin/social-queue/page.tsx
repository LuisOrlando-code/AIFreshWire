export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { requireAdminUser } from "@/lib/admin/auth";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { supabaseAdmin } from "@/lib/supabase/client";
import { mapArticleRow } from "@/lib/data/fetchFromSupabase";
import { siteMetadata } from "@/lib/seo/siteMetadata";
import { SocialShareButtons } from "@/components/admin/SocialShareButtons";
import { InstagramShareKit } from "@/components/admin/InstagramShareKit";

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

                <SocialShareButtons 
                  tweetText={tweetText} 
                  twitterIntentUrl={twitterIntentUrl} 
                  facebookSharerUrl={facebookSharerUrl} 
                />

              </div>
              <div className="mt-5">
                <InstagramShareKit
                  title={article.title}
                  insight={insightText}
                  articleUrl={articleUrl}
                  sourceName={article.sourceName}
                  publishedAt={article.publishedAt}
                  category={article.category}
                  signalScore={article.signalScore}
                  confidenceScore={article.confidenceScore}
                  company={article.company}
                  modelName={article.modelName}
                />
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
