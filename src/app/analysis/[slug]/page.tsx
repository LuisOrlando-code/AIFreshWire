import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase/client';
import { format } from 'date-fns';
import { ExternalLink, CheckCircle, Clock } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export const dynamic = 'force-dynamic';

type AnalysisArticle = {
  id: string;
  slug: string | null;
  title: string | null;
  meta_title: string | null;
  meta_description: string | null;
  excerpt: string | null;
  body_markdown: string | null;
  source_urls: string[] | null;
  created_at: string | null;
  updated_at: string | null;
  image_url?: string | null;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  
  const { data: article } = await supabaseAdmin
    .from('blog_drafts')
    .select('*')
    .eq('slug', resolvedParams.slug)
    .eq('status', 'published')
    .single();

  if (!article) {
    return {
      title: 'Analysis | AIFreshWire',
      description: 'Human-reviewed AI analysis from AIFreshWire.',
    };
  }

  const typedArticle = article as unknown as AnalysisArticle;
  const title = typedArticle.meta_title || `${typedArticle.title} | AI Analysis`;
  const description = typedArticle.meta_description || typedArticle.excerpt || 'Source-bound interpretation and analysis of AI developments.';

  return {
    title,
    description,
    alternates: {
      canonical: `https://www.aifreshwire.com/analysis/${typedArticle.slug}`,
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: `/analysis/${typedArticle.slug}`,
      publishedTime: typedArticle.updated_at || typedArticle.created_at || undefined,
      modifiedTime: typedArticle.updated_at || undefined,
      images: typedArticle.image_url ? [typedArticle.image_url] : undefined,
    },
    twitter: {
      card: typedArticle.image_url ? 'summary_large_image' : 'summary',
      title,
      description,
      images: typedArticle.image_url ? [typedArticle.image_url] : undefined,
    },
  };
}

export default async function AnalysisArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  
  const { data: article, error } = await supabaseAdmin
    .from('blog_drafts')
    .select('*')
    .eq('slug', resolvedParams.slug)
    .eq('status', 'published')
    .not('approved_at', 'is', null)
    .single();

  if (error || !article || !article.source_urls || article.source_urls.length === 0) {
    notFound();
  }

  const typedArticle = article as unknown as AnalysisArticle;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: typedArticle.title,
    description: typedArticle.excerpt || typedArticle.meta_description,
    datePublished: typedArticle.created_at,
    dateModified: typedArticle.updated_at,
    author: {
      '@type': 'Organization',
      name: 'AIFreshWire Editorial',
      url: 'https://www.aifreshwire.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'AIFreshWire',
      url: 'https://www.aifreshwire.com',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://www.aifreshwire.com/analysis/${typedArticle.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="mb-8">
          <Link href="/analysis" className="text-sm font-medium text-foreground-muted hover:text-signal-cyan transition-colors">
            &larr; Back to Analysis
          </Link>
        </div>

        <article className="space-y-10">
          <header className="space-y-6 border-b border-border-subtle pb-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-signal-cyan/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-signal-cyan">
                Editorial Analysis
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <CheckCircle className="h-3.5 w-3.5" />
                Human Reviewed
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
              {typedArticle.title}
            </h1>

            {typedArticle.excerpt && (
              <p className="text-xl text-foreground-secondary leading-relaxed">
                {typedArticle.excerpt}
              </p>
            )}

              <div className="flex flex-wrap items-center gap-6 pt-4 text-sm font-medium text-foreground-muted">
                {typedArticle.updated_at && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>
                      Updated {format(new Date(typedArticle.updated_at), 'MMMM d, yyyy')}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span>Source Confidence: High</span>
                </div>
              </div>
            </header>

            {typedArticle.image_url && (
              <figure className="my-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={typedArticle.image_url} 
                  alt={typedArticle.title || 'AIFreshWire analysis'}
                  className="w-full aspect-[21/9] object-cover rounded-2xl border border-border-subtle shadow-lg"
                />
              </figure>
            )}

            <div className="prose prose-invert prose-cyan max-w-none 
            prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight
            prose-a:text-signal-cyan prose-a:no-underline hover:prose-a:underline
            prose-p:leading-loose prose-p:text-foreground-secondary
            prose-li:text-foreground-secondary
            prose-strong:text-foreground prose-strong:font-semibold
            prose-blockquote:border-l-signal-cyan prose-blockquote:bg-surface-elevated/50 prose-blockquote:py-1 prose-blockquote:px-6 prose-blockquote:not-italic prose-blockquote:rounded-r-lg
            prose-img:rounded-xl prose-img:border prose-img:border-border-subtle"
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {typedArticle.body_markdown}
            </ReactMarkdown>
          </div>

          <footer className="mt-16 pt-8 border-t border-border-subtle space-y-8">
            <div className="rounded-xl border border-border-subtle bg-surface p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-foreground-muted mb-4">Source Evidence</h3>
              <ul className="space-y-3">
                {typedArticle.source_urls?.map((url: string, i: number) => {
                  try {
                    const domain = new URL(url).hostname.replace('www.', '');
                    return (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <a 
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-signal-cyan hover:underline truncate"
                          title={url}
                        >
                          {domain} <ExternalLink className="inline h-3 w-3 ml-1" />
                        </a>
                      </li>
                    );
                  } catch {
                    return (
                      <li key={i} className="text-sm text-foreground-muted">
                        {url}
                      </li>
                    );
                  }
                })}
              </ul>
            </div>
            
            <div className="rounded-xl border border-signal-cyan/20 bg-signal-cyan/5 p-6 text-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-signal-cyan mb-2">AIFreshWire Editorial</h3>
              <p className="text-xs text-foreground-secondary leading-relaxed max-w-xl mx-auto">
                This analysis is synthesized from verified sources and human-reviewed for accuracy and strategic context. 
                We separate the signal from the noise so you know what changed and why it matters.
              </p>
            </div>
          </footer>
        </article>
      </div>
    </>
  );
}
