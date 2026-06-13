// Search Page

import { Metadata } from 'next';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { searchArticles } from '@/lib/search/searchArticles';
import { SearchResultCard } from '@/components/search/SearchResultCard';
import { SearchClientShell } from '@/components/search/SearchClientShell';
import { NewsletterSignup } from '@/components/forms/NewsletterSignup';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Search AI News | AIFreshWire',
  description: 'Search source-backed AI intelligence across model releases, research, policy, tools, funding, and companies on AIFreshWire.',
  robots: { index: false, follow: true },
};

const SUGGESTED_SEARCHES = [
  'OpenAI', 'Anthropic', 'Claude 4', 'Gemini', 'Llama',
  'AI agents', 'AI policy', 'Nvidia', 'open-source models', 'funding',
];

async function SearchResults({
  query,
  category,
  sourceType,
  verificationStatus,
  sort,
}: {
  query: string;
  category?: string;
  sourceType?: string;
  verificationStatus?: string;
  sort?: string;
}) {
  const articles = await searchArticles({
    query,
    category,
    sourceType,
    verificationStatus,
    sort,
    limit: 60,
  });

  if (articles.length === 0) {
    return (
      <div className="py-20 text-center rounded-2xl border border-border-subtle bg-surface/40 mt-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-elevated mb-6">
          <Search className="h-8 w-8 text-foreground-muted" />
        </div>
        <h2 className="text-2xl font-bold font-display text-foreground mb-2">
          No signals found{query ? ` for "${query}"` : ' matching those filters'}
        </h2>
        <p className="text-foreground-secondary max-w-md mx-auto mb-8 text-sm">
          AIFreshWire tracks hundreds of sources. Try a broader term, a specific company name, or browse the live feed.
        </p>
        <div className="flex flex-wrap justify-center gap-2 mb-10 max-w-2xl mx-auto">
          {SUGGESTED_SEARCHES.map((s) => (
            <Link
              key={s}
              href={`/search?q=${encodeURIComponent(s)}`}
              className="px-3 py-1.5 rounded-full border border-border-subtle bg-surface hover:border-signal-cyan/60 hover:text-signal-cyan transition-colors text-sm font-medium"
            >
              {s}
            </Link>
          ))}
        </div>
        <Link
          href="/latest"
          className="inline-flex items-center gap-2 rounded-lg border border-signal-cyan/40 bg-signal-cyan/10 px-5 py-2.5 text-sm font-semibold text-signal-cyan hover:bg-signal-cyan/20 transition-colors"
        >
          Browse latest AI news →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-foreground-muted mb-5 font-medium">
        {articles.length} signal{articles.length !== 1 ? 's' : ''} found
        {query ? <> for <span className="text-foreground font-semibold">&quot;{query}&quot;</span></> : ''}
      </p>
      <div className="grid grid-cols-1 gap-3">
        {articles.map((article) => (
          <SearchResultCard key={article.id} article={article} query={query} />
        ))}
      </div>
    </div>
  );
}

function SearchLoadingSkeleton() {
  return (
    <div className="space-y-3 mt-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border-subtle bg-surface p-5 animate-pulse">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-5 w-16 rounded-full bg-surface-elevated" />
            <div className="h-4 w-32 rounded bg-surface-elevated" />
          </div>
          <div className="h-5 w-3/4 rounded bg-surface-elevated mb-2" />
          <div className="h-4 w-full rounded bg-surface-elevated mb-1" />
          <div className="h-4 w-2/3 rounded bg-surface-elevated" />
        </div>
      ))}
    </div>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawQuery = params.q;
  const query = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  const category = typeof params.category === 'string' ? params.category : undefined;
  const sourceType = typeof params.sourceType === 'string' ? params.sourceType : undefined;
  const verificationStatus = typeof params.verificationStatus === 'string' ? params.verificationStatus : undefined;
  const sort = typeof params.sort === 'string' ? params.sort : undefined;

  const hasParams = query || category || sourceType || verificationStatus;

  return (
    <div className="container mx-auto px-4 py-10 md:px-8 max-w-4xl">
      {/* Header */}
      <header className="mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal-cyan mb-3">Intelligence Terminal</p>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-display mb-2">
          Search AI News
        </h1>
        <p className="text-foreground-secondary text-base mb-8 max-w-xl mx-auto">
          Source-backed intelligence across model releases, research, policy, tools, funding, and companies.
        </p>
        <SearchClientShell />
      </header>

      {/* Results or empty state */}
      {hasParams ? (
        <Suspense key={JSON.stringify(params)} fallback={<SearchLoadingSkeleton />}>
          <SearchResults
            query={query}
            category={category}
            sourceType={sourceType}
            verificationStatus={verificationStatus}
            sort={sort}
          />
        </Suspense>
      ) : (
        <div className="space-y-10">
          {/* Suggested */}
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground-muted mb-4">
              Suggested Searches
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTED_SEARCHES.map((s) => (
                <Link
                  key={s}
                  href={`/search?q=${encodeURIComponent(s)}`}
                  className="px-4 py-2 rounded-full border border-border-subtle bg-surface hover:border-signal-cyan/60 hover:text-signal-cyan transition-colors text-sm font-medium"
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsletter nudge */}
          <div className="mx-auto max-w-md rounded-xl border border-border-subtle bg-surface/50 p-6 text-left">
            <h3 className="text-sm font-bold text-foreground mb-1">Get the daily AI brief</h3>
            <p className="text-sm text-foreground-secondary leading-relaxed mb-4">
              What changed in AI today — ranked, verified, and summarized in under 3 minutes.
            </p>
            <NewsletterSignup sourcePage="search_empty" compact />
          </div>
        </div>
      )}
    </div>
  );
}
