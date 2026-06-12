'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Suspense } from 'react';

const CATEGORIES = ["All", "Models", "Companies", "Research", "Tools", "Policy", "Funding", "Open Source", "Chips", "Safety"];
const SOURCES = ["All Sources", "Official", "Research", "Newsroom", "Developer", "Community", "Regulatory"];
const VERIFICATIONS = ["All Verification", "Verified", "Corroborated", "Single Source", "Developing", "Community Signal", "Low Confidence", "Stale"];
const SORTS = ["Most Relevant", "Latest", "Highest Signal", "Highest Confidence", "Most Verified"];

function SearchFiltersInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const getParam = (key: string, defaultValue: string) => searchParams?.get(key) || defaultValue;

  const currentCategory = getParam('category', 'All');
  const currentSource = getParam('sourceType', 'All Sources');
  const currentVerification = getParam('verificationStatus', 'All Verification');
  const currentSort = getParam('sort', 'Most Relevant');

  const updateFilter = (key: string, value: string) => {
    const currentUrlParams = new URLSearchParams(Array.from(searchParams?.entries() || []));
    if (value.startsWith('All') || value === 'Most Relevant') {
      currentUrlParams.delete(key);
    } else {
      currentUrlParams.set(key, value);
    }
    router.replace(`${pathname}?${currentUrlParams.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col md:flex-row gap-3 mb-6 w-full max-w-4xl">
      {/* Category Filter */}
      <select 
        value={currentCategory}
        onChange={(e) => updateFilter('category', e.target.value)}
        className="h-10 px-3 rounded-md border border-border-subtle bg-surface text-sm text-foreground focus:outline-none focus:border-signal-cyan transition-colors"
      >
        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Source Type Filter */}
      <select 
        value={currentSource}
        onChange={(e) => updateFilter('sourceType', e.target.value)}
        className="h-10 px-3 rounded-md border border-border-subtle bg-surface text-sm text-foreground focus:outline-none focus:border-signal-cyan transition-colors"
      >
        {SOURCES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Verification Filter */}
      <select 
        value={currentVerification}
        onChange={(e) => updateFilter('verificationStatus', e.target.value)}
        className="h-10 px-3 rounded-md border border-border-subtle bg-surface text-sm text-foreground focus:outline-none focus:border-signal-cyan transition-colors"
      >
        {VERIFICATIONS.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Sort Filter */}
      <select 
        value={currentSort}
        onChange={(e) => updateFilter('sort', e.target.value)}
        className="h-10 px-3 rounded-md border border-border-strong bg-surface-elevated text-sm font-medium text-foreground focus:outline-none focus:border-signal-cyan transition-colors"
      >
        {SORTS.map(c => <option key={c} value={c}>{c === 'Most Relevant' ? 'Sort: Most Relevant' : c}</option>)}
      </select>
    </div>
  );
}

export function SearchFilters() {
  return (
    <Suspense fallback={<div className="h-10 animate-pulse bg-surface rounded-md w-full mb-6"></div>}>
      <SearchFiltersInner />
    </Suspense>
  );
}
