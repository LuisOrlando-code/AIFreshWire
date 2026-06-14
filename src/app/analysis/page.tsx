import { Metadata } from 'next';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { FileText, CheckCircle, Clock } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'AI Analysis — Model Releases, Policy, Research & Company Moves | AIFreshWire',
  description: 'Read human-reviewed AIFreshWire analysis on major AI model releases, policy shifts, research breakthroughs, company moves, and market signals.',
  alternates: {
    canonical: 'https://www.aifreshwire.com/analysis',
  },
};

type AnalysisArticle = {
  id: string;
  slug: string | null;
  title: string | null;
  excerpt: string | null;
  updated_at: string | null;
  source_urls: string[] | null;
  image_url?: string | null;
};

export default async function AnalysisIndexPage() {
  const { data: articles, error } = await supabaseAdmin
    .from('blog_drafts')
    .select('*')
    .eq('status', 'published')
    .not('approved_at', 'is', null)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching analysis articles:', error);
  }

  const safeArticles = (articles || []) as unknown as AnalysisArticle[];

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <header className="mb-12 space-y-4">
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground">
          Analysis
        </h1>
        <p className="text-xl text-foreground-secondary leading-relaxed max-w-2xl">
          Source-bound interpretation. What changed, why it matters, and what to watch next.
        </p>
      </header>

      {safeArticles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-subtle bg-surface/50 p-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-foreground-muted mb-3" />
          <p className="text-sm font-medium text-foreground-secondary">
            No analysis published yet.
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            Check back soon for human-reviewed intelligence.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {safeArticles.map((article) => (
            <article
              key={article.id}
              className="group flex flex-col gap-4 rounded-xl border border-border-subtle bg-surface p-6 transition-all hover:border-signal-cyan/40 hover:bg-surface-elevated"
            >
              <div className="flex flex-col sm:flex-row gap-6">
                {article.image_url && (
                  <div className="sm:w-1/3 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={article.image_url} 
                      alt={article.title || 'AIFreshWire analysis'}
                      className="w-full h-48 sm:h-full object-cover rounded-lg border border-border-subtle"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center rounded-full bg-signal-cyan/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-signal-cyan">
                    Editorial Analysis
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                    <CheckCircle className="h-3 w-3" />
                    Human Reviewed
                  </span>
                </div>
                <h2 className="text-2xl font-display font-bold text-foreground group-hover:text-signal-cyan transition-colors">
                  <Link href={`/analysis/${article.slug}`}>
                    {article.title}
                  </Link>
                </h2>
                {article.excerpt && (
                  <p className="text-foreground-secondary line-clamp-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-foreground-muted">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {article.updated_at
                    ? formatDistanceToNow(new Date(article.updated_at), { addSuffix: true })
                    : 'Recently'}
                </span>
                <span>•</span>
                <span>{article.source_urls?.length || 0} Sources Analyzed</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
