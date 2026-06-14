import { notFound } from 'next/navigation';
export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import Link from 'next/link';
import { getArticleBySlug } from '@/lib/data/fetchFromSupabase';
import { SourceEvidencePanel } from '@/components/cards/SourceEvidencePanel';
import { VerificationBadge } from '@/components/cards/VerificationBadge';
import { ScoreBadge } from '@/components/cards/ScoreBadge';
import { ExternalLink, CheckCircle, Clock } from 'lucide-react';
import { NewsletterSignup } from '@/components/forms/NewsletterSignup';
import { buildArticleIntelligence } from '@/lib/intelligence/dailyBriefing';
import { getEntityDefinition } from "@/lib/intelligence/entityGraph";

import { siteMetadata } from '@/lib/seo/siteMetadata';

function formatSummary(text: string | null | undefined) {
  if (!text) return null;
  
  const regex = /(Why it matters:|Behind the scenes:|For the record:|Between the lines:|The big picture:|The bottom line:|Yes, but:|Zoom in:|Zoom out:|Catch up quick:|What they're saying:|By the numbers:)/g;
  const parts = text.split(regex);
  
  if (parts.length === 1) {
    return text.split(/\n+/).filter(p => p.trim().length > 0).map((p, i) => (
      <p key={i} className="text-foreground-secondary leading-relaxed mb-4 last:mb-0">{p.trim()}</p>
    ));
  }
  
  const paragraphs: React.ReactNode[] = [];
  
  if (parts[0] && parts[0].trim().length > 0) {
    paragraphs.push(<p key="intro" className="text-foreground-secondary leading-relaxed mb-4 last:mb-0">{parts[0].trim()}</p>);
  }
  
  for (let i = 1; i < parts.length; i += 2) {
    const header = parts[i];
    const content = parts[i + 1] || "";
    paragraphs.push(
      <p key={i} className="text-foreground-secondary leading-relaxed mb-4 last:mb-0">
        <strong className="text-foreground">{header}</strong> {content.trim()}
      </p>
    );
  }
  
  return <div className="space-y-4">{paragraphs}</div>;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const article = await getArticleBySlug(resolvedParams.slug);

  if (!article) {
    return {
      title: 'AI Brief | AIFreshWire',
      description: 'Read source-backed AI news briefs on AIFreshWire.',
    };
  }

  const description = article.dek || article.summary || 'Source-backed AI news brief from AIFreshWire.';
  
  // Use the article's scraped image, or fallback to the site's default OG image
  const imageUrl = article.imageUrl || `${siteMetadata.url}${siteMetadata.ogImage}`;

  return {
    title: `${article.title} | AIFreshWire`,
    description,
    openGraph: {
      title: `${article.title} | AIFreshWire`,
      description,
      type: 'article',
      url: `${siteMetadata.url}/news/${article.slug}`,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${article.title} | AIFreshWire`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const article = await getArticleBySlug(resolvedParams.slug);

  if (!article) {
    notFound();
  }

  // Ensure fallback logic for `sourceUrl` 
  const sourceUrl = article.sourceUrl || article.url;
  const intelligence = buildArticleIntelligence(article);

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="mb-8">
        <Link href="/" className="text-sm font-medium text-foreground-muted hover:text-signal-cyan transition-colors">
          &larr; Back to AIFreshWire
        </Link>
      </div>

      <article className="space-y-12">
        <header className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-signal-cyan/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-signal-cyan">
              {article.category}
            </span>
            <VerificationBadge status={article.verificationStatus} />
            {article.isSponsored && (
              <span className="inline-flex items-center rounded-full border border-signal-amber/40 bg-signal-amber/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-signal-amber">
                Sponsored
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
            {article.title}
          </h1>

          <p className="text-xl text-foreground-secondary leading-relaxed">
            {article.dek}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <ScoreBadge type="signal" score={article.signalScore} />
            <ScoreBadge type="confidence" score={article.confidenceScore} />
            <div className="inline-flex items-center rounded-md border border-border-subtle bg-surface px-2 py-0.5 text-xs font-medium text-foreground-secondary">
              Claim Status: <span className="ml-1 capitalize text-foreground">{article.verificationStatus?.replace("-", " ") || "single source"}</span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-10">
            
            <section>
              <SourceEvidencePanel article={article} />
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <BriefPanel title="What Changed" body={intelligence.whatChanged.replace(/^What changed:\s*/i, "")} />
              <BriefPanel title="Why It Matters" body={intelligence.whyItMatters} />
            </section>

            {/* Confirmed Facts Section - Using Key Takeaways if available, or just summary */}
            {article.isSponsored && (
              <section className="rounded-xl border border-signal-amber/30 bg-signal-amber/10 p-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-signal-amber">Partner Placement</h2>
                <p className="mt-2 text-sm leading-6 text-foreground-secondary">
                  {article.sponsorshipDisclosure || "This item is a disclosed paid placement. Signal Score and Confidence Score remain editorial/truth-layer fields and are not for sale."}
                </p>
                {article.sponsorName && (
                  <p className="mt-2 text-xs text-foreground-muted">
                    Sponsor: {article.sponsorUrl ? (
                      <a href={article.sponsorUrl} target="_blank" rel="noopener noreferrer" className="text-signal-cyan hover:underline">
                        {article.sponsorName}
                      </a>
                    ) : article.sponsorName}
                  </p>
                )}
              </section>
            )}

            {/* Confirmed Facts Section - Using Key Takeaways if available, or just summary */}
            <section className="space-y-4">
              <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                Confirmed Facts
              </h2>
              <div className="bg-surface border border-border-subtle rounded-xl p-6">
                {article.keyTakeaways && article.keyTakeaways.length > 0 ? (
                  <ul className="space-y-3">
                    {article.keyTakeaways.map((point, i) => (
                      <li key={i} className="text-foreground-secondary flex items-start gap-3">
                        <span className="text-emerald-500 shrink-0 mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  formatSummary(article.summary) || (
                    <p className="text-foreground-secondary leading-relaxed">
                      This story was detected and logged. Read the original source for full details.
                    </p>
                  )
                )}
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <ListPanel title="Who Is Affected" items={intelligence.whoIsAffected} />
              <ListPanel title="What To Watch Next" items={intelligence.whatToWatchNext} />
            </section>

            {/* Still Developing Section */}
            {(article.isSpeculative || intelligence.stillDeveloping.length > 0) && (
               <section className="space-y-4">
                 <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
                   <Clock className="w-5 h-5 text-amber-500" />
                   Still Developing
                 </h2>
                 <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/50 rounded-xl p-6">
                   <ul className="space-y-2 text-sm leading-6 text-amber-800 dark:text-amber-300">
                     {(intelligence.stillDeveloping.length > 0 ? intelligence.stillDeveloping : ["The details of this story are still emerging."]).map((point) => (
                      <li key={point} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span>{point}</span>
                      </li>
                     ))}
                   </ul>
                 </div>
               </section>
            )}

            <div className="pt-6 pb-4">
              <a 
                href={sourceUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-signal-cyan px-8 py-4 text-base font-bold text-background hover:bg-signal-cyan/90 transition-colors shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] w-full sm:w-auto"
              >
                Read Original Source
                <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-xs text-foreground-muted mt-3 text-center sm:text-left">
                You will be redirected to {article.sourceDomain || article.sourceName}.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-1 space-y-8">
            <div className="rounded-lg border border-signal-cyan/20 bg-signal-cyan/10 p-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-signal-cyan">Get the daily AI brief</h3>
              <p className="mt-2 text-xs leading-5 text-foreground-secondary">
                What changed in AI today - ranked, verified, and summarized in under 3 minutes.
              </p>
              <NewsletterSignup sourcePage={`article:${article.slug}`} compact className="mt-4" />
            </div>

            {(article.relatedCompanies?.length > 0 || article.relatedModels?.length > 0 || intelligence.relatedTopics.length > 0) && (
              <div className="rounded-lg border border-border-subtle bg-surface p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground-muted mb-4">Related Entities</h3>
                <div className="flex flex-wrap gap-2">
                  {article.relatedCompanies?.map(company => {
                    const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                    const isEntity = !!getEntityDefinition("company", slug);
                    const classes = "inline-flex items-center rounded border border-border-subtle bg-background px-2.5 py-1 text-xs font-medium text-foreground-secondary capitalize";
                    
                    return isEntity ? (
                      <Link href={`/companies/${slug}`} key={company} className={`${classes} hover:border-signal-cyan/40 hover:text-signal-cyan`}>
                        {company}
                      </Link>
                    ) : (
                      <span key={company} className={classes}>
                        {company}
                      </span>
                    );
                  })}
                  {article.relatedModels?.map(model => {
                    const slug = model.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                    const isEntity = !!getEntityDefinition("model", slug);
                    const classes = "inline-flex items-center rounded border border-signal-cyan/20 bg-signal-cyan/5 px-2.5 py-1 text-xs font-medium text-signal-cyan capitalize";
                    
                    return isEntity ? (
                      <Link href={`/models/${slug}`} key={model} className={`${classes} hover:bg-signal-cyan/10`}>
                        {model}
                      </Link>
                    ) : (
                      <span key={model} className={classes}>
                        {model}
                      </span>
                    );
                  })}
                  {intelligence.relatedTopics.map(topic => {
                    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                    const isEntity = !!getEntityDefinition("topic", slug);
                    const classes = "inline-flex items-center rounded border border-border-subtle bg-background px-2.5 py-1 text-xs font-medium text-foreground-secondary capitalize";
                    
                    return isEntity ? (
                      <Link href={`/topics/${slug}`} key={topic} className={`${classes} hover:border-signal-cyan/40 hover:text-signal-cyan`}>
                        {topic}
                      </Link>
                    ) : (
                      <span key={topic} className={classes}>
                        {topic}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
            
            <div className="rounded-lg border border-border-subtle bg-surface p-5">
               <h3 className="text-sm font-bold uppercase tracking-wider text-foreground-muted mb-4">Source Integrity</h3>
               <p className="text-xs text-foreground-muted leading-relaxed">
                 AIFreshWire tracks the latest AI news with source-bound intelligence. We do not write or host original news content.
                 This brief is synthesized from tracked sources to provide a high-signal overview of what changed.
               </p>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}

function BriefPanel({ title, body }: { title: string; body: string }) {
  return (
    <section className="rounded-xl border border-border-subtle bg-surface p-5">
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-signal-cyan">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-foreground-secondary">{body}</p>
    </section>
  );
}

function ListPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-xl border border-border-subtle bg-surface p-5">
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">{title}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-6 text-foreground-secondary">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-cyan" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
