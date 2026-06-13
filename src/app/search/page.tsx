import { Metadata } from 'next';
import Link from 'next/link';
import { Search, Loader2 } from 'lucide-react';
import { searchArticles } from '@/lib/search/searchArticles';
import { SearchResultCard } from '@/components/search/SearchResultCard';
import { NewsletterSignup } from '@/components/forms/NewsletterSignup';
import { SearchClientShell } from '@/components/search/SearchClientShell';
import { SearchFilters } from '@/components/search/SearchFilters';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Search | AIFreshWire',
  description: 'Search the latest AI news, model releases, research, and policy updates on AIFreshWire.',
  robots: {
    index: false,
    follow: true,
  },
};

const SUGGESTED_SEARCHES = [
  "OpenAI", "Anthropic", "Claude", "Gemini", "Llama", "Mistral",
  "Perplexity", "AI agents", "AI policy", "Nvidia", "Research"
];

async function SearchResults({
  query,
  category,
  sourceType,
  verificationStatus,
  sort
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
    limit: 50
  });

  return (
    <div className="mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <p className="text-sm font-medium text-foreground-muted shrink-0">
          {articles?.length || 0} signals found
        </p>
        <div className="w-full flex justify-end">
          <SearchFilters />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {articles && articles.length > 0 ? (
          articles.map((article) => (
            <SearchResultCard key={article.id} article={article} />
          ))
        ) : (
          <div className="py-16 text-center border border-border-subtle rounded-xl bg-surface/50 mt-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-elevated mb-6">
              <Search className="h-8 w-8 text-foreground-muted" />
            </div>
            <h2 className="text-2xl font-bold font-display text-foreground mb-2">
              No current signals found {query ? `for "${query}"` : 'matching those filters'}
            </h2>
            <p className="text-foreground-secondary max-w-md mx-auto mb-8">
              AIFreshWire did not find a source-backed signal that clears the current filters. You can track the entity, search adjacent topics, or jump back to the latest AI wire.
            </p>
            <div className="mx-auto mb-8 grid max-w-2xl gap-3 sm:grid-cols-3">
              <Link
                href={`/newsletter${query ? `?topic=${encodeURIComponent(query)}` : ""}`}
                className="rounded-lg border border-signal-cyan/30 bg-signal-cyan/10 px-4 py-3 text-sm font-bold text-signal-cyan hover:bg-signal-cyan/15"
              >
                Track this entity
              </Link>
              <Link
                href="/search?q=AI%20agents"
                className="rounded-lg border border-border-subtle bg-surface px-4 py-3 text-sm font-bold text-foreground-secondary hover:border-signal-cyan/40 hover:text-signal-cyan"
              >
                Search adjacent topics
              </Link>
              <Link
                href="/latest"
                className="rounded-lg border border-border-subtle bg-surface px-4 py-3 text-sm font-bold text-foreground-secondary hover:border-signal-cyan/40 hover:text-signal-cyan"
              >
                View latest AI news
              </Link>
            </div>
            <div className="max-w-2xl mx-auto">
              <p className="text-xs font-semibold text-foreground-muted uppercase tracking-wider mb-4">
                Suggested Searches
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_SEARCHES.map((search) => (
                  <Link
                    key={search}
                    href={`/search?q=${encodeURIComponent(search)}`}
                    className="px-3 py-1.5 rounded-md border border-border-subtle bg-surface hover:border-signal-cyan hover:text-signal-cyan transition-colors text-sm font-medium"
                  >
                    {search}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SearchLoadingSkeleton() {
  return (
    <div className="mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div className="h-5 w-24 bg-surface-elevated rounded animate-pulse" />
        <div className="w-full flex justify-end">
          <div className="h-9 w-full md:w-[400px] bg-surface-elevated rounded animate-pulse" />
        </div>
      </div>
      <div className="flex items-center justify-center py-20 text-foreground-muted">
        <Loader2 className="h-8 w-8 animate-spin text-signal-cyan" />
      </div>
    </div>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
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
    <div className="container mx-auto px-4 py-8 md:px-8 max-w-5xl">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-foreground font-display mb-6">
          Intelligence Terminal
        </h1>
        <SearchClientShell />
      </header>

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
        <div className="py-12 text-center border border-border-subtle rounded-xl bg-surface/30">
          <h2 className="text-2xl font-bold font-display text-foreground mb-2">
            What are you looking for?
          </h2>
          <p className="text-foreground-secondary max-w-md mx-auto mb-8">
            Search for specific AI companies, models, research papers, tools, policy, or funding news.
          </p>

          <div className="max-w-2xl mx-auto">
            <p className="text-xs font-semibold text-foreground-muted uppercase tracking-wider mb-4">
              Suggested Searches
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {SUGGESTED_SEARCHES.map((search) => (
                <Link
                  key={search}
                  href={`/search?q=${encodeURIComponent(search)}`}
                  className="px-4 py-2 rounded-md border border-border-subtle bg-surface hover:border-signal-cyan hover:text-signal-cyan transition-colors text-sm font-medium"
                >
                  {search}
                </Link>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-md rounded-lg border border-border-subtle bg-background/50 p-5 text-left">
            <h3 className="text-sm font-bold text-foreground">Get the daily AI brief</h3>
            <p className="mt-2 text-sm leading-6 text-foreground-secondary">
              What changed in AI today - ranked, verified, and summarized in under 3 minutes.
            </p>
            <NewsletterSignup sourcePage="search_empty" compact className="mt-4" />
          </div>
        </div>
      )}
    </div>
  );
}
