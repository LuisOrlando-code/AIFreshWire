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

  return {
    title: `${article.title} | AIFreshWire`,
    description,
    openGraph: {
      title: `${article.title} | AIFreshWire`,
      description,
      type: 'article',
      url: `/article/${article.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${article.title} | AIFreshWire`,
      description,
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
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-10">
            
            <section>
              <SourceEvidencePanel article={article} />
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
                  <p className="text-foreground-secondary leading-relaxed">
                    {article.summary || "This story was detected and logged. Read the original source for full details."}
                  </p>
                )}
              </div>
            </section>

            {/* Why it Matters Section */}
            {article.whyItMatters && article.whyItMatters.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-display font-bold text-foreground border-l-4 border-signal-cyan pl-3">Why It Matters</h2>
                <ul className="space-y-3 pl-4">
                  {article.whyItMatters.map((point, i) => (
                    <li key={i} className="text-foreground-secondary flex items-start gap-3">
                      <span className="text-signal-cyan shrink-0 mt-1.5 h-1.5 w-1.5 rounded-full bg-signal-cyan"></span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Still Developing Section */}
            {article.isSpeculative && (
               <section className="space-y-4">
                 <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
                   <Clock className="w-5 h-5 text-amber-500" />
                   Still Developing
                 </h2>
                 <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/50 rounded-xl p-6">
                   <p className="text-amber-800 dark:text-amber-300 leading-relaxed text-sm">
                     The details of this story are still emerging. Claims have not been fully corroborated by official sources or benchmarks. We will update this brief as more verified evidence becomes available.
                   </p>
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

            {(article.relatedCompanies?.length > 0 || article.relatedModels?.length > 0) && (
              <div className="rounded-lg border border-border-subtle bg-surface p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground-muted mb-4">Related Entities</h3>
                <div className="flex flex-wrap gap-2">
                  {article.relatedCompanies?.map(company => (
                    <span key={company} className="inline-flex items-center rounded border border-border-subtle bg-background px-2.5 py-1 text-xs font-medium text-foreground-secondary capitalize">
                      {company}
                    </span>
                  ))}
                  {article.relatedModels?.map(model => (
                    <span key={model} className="inline-flex items-center rounded border border-signal-cyan/20 bg-signal-cyan/5 px-2.5 py-1 text-xs font-medium text-signal-cyan capitalize">
                      {model}
                    </span>
                  ))}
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
