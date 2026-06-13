'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';

const CATEGORIES = ['All', 'Models', 'Companies', 'Research', 'Tools', 'Policy', 'Funding', 'Open-Source', 'Chips', 'Safety'];
const SORTS = ['Most Relevant', 'Latest', 'Highest Signal', 'Highest Confidence', 'Most Verified'];

function SearchInputInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const initialQuery = searchParams?.get('q') || '';

  const [inputValue, setInputValue] = useState(initialQuery);
  const [showFilters, setShowFilters] = useState(false);
  const debouncedQuery = useDebounce(inputValue, 280);
  const isFirstRender = useRef(true);
  const lastPushedQuery = useRef(initialQuery);

  // Sync back from URL on browser nav
  useEffect(() => {
    const q = searchParams?.get('q') || '';
    if (q !== lastPushedQuery.current) {
      lastPushedQuery.current = q;
      setInputValue(q);
    }
  }, [searchParams]);

  // Debounced URL push
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const currentUrlParams = new URLSearchParams(Array.from(searchParams?.entries() || []));
    const newQuery = debouncedQuery.trim();
    if (newQuery !== lastPushedQuery.current) {
      lastPushedQuery.current = newQuery;
      if (newQuery === '') {
        currentUrlParams.delete('q');
      } else {
        currentUrlParams.set('q', newQuery);
      }
      router.replace(`${pathname}?${currentUrlParams.toString()}`, { scroll: false });
    }
  }, [debouncedQuery, router, pathname, searchParams]);

  const updateFilter = (key: string, value: string) => {
    const currentUrlParams = new URLSearchParams(Array.from(searchParams?.entries() || []));
    if (!value || value.startsWith('All') || value === 'Most Relevant') {
      currentUrlParams.delete(key);
    } else {
      currentUrlParams.set(key, value);
    }
    router.replace(`${pathname}?${currentUrlParams.toString()}`, { scroll: false });
  };

  const getParam = (key: string, def: string) => searchParams?.get(key) || def;
  const currentCategory = getParam('category', 'All');
  const currentSort = getParam('sort', 'Most Relevant');

  const activeFilterCount = [
    currentCategory !== 'All' ? 1 : 0,
    currentSort !== 'Most Relevant' ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="relative max-w-3xl mx-auto w-full mb-2">
      {/* Search input */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <Search className="h-5 w-5 text-foreground-muted group-focus-within:text-signal-cyan transition-colors" />
        </div>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search AI companies, models, research, policy, tools..."
          className="block w-full rounded-2xl border-2 border-border-subtle bg-surface-elevated/90 pl-11 pr-24 py-4 text-base md:text-lg text-foreground placeholder:text-foreground-muted focus:border-signal-cyan focus:outline-none focus:ring-4 focus:ring-signal-cyan/20 transition-all shadow-sm"
          autoComplete="off"
          autoFocus
        />
        <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-3">
          {inputValue && (
            <button
              onClick={() => setInputValue('')}
              className="p-1.5 rounded-lg text-foreground-muted hover:text-foreground hover:bg-surface-elevated transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium ${
              showFilters || activeFilterCount > 0
                ? 'text-signal-cyan bg-signal-cyan/10 hover:bg-signal-cyan/20'
                : 'text-foreground-muted hover:text-foreground hover:bg-surface-elevated'
            }`}
            aria-label="Toggle filters"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeFilterCount > 0 && (
              <span className="text-[10px] font-bold bg-signal-cyan text-black rounded-full h-4 w-4 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Inline filter panel */}
      {showFilters && (
        <div className="mt-2 rounded-xl border border-border-subtle bg-background/95 backdrop-blur shadow-lg p-3 flex flex-wrap gap-2 items-center">
          <div className="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
            <label className="text-xs font-semibold text-foreground-muted uppercase tracking-wider shrink-0">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => updateFilter('category', cat)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    currentCategory === cat
                      ? 'border-signal-cyan bg-signal-cyan/15 text-signal-cyan'
                      : 'border-border-subtle bg-surface text-foreground-muted hover:border-signal-cyan/40 hover:text-foreground'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">Sort</label>
            <select
              value={currentSort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="h-8 px-2 rounded-lg border border-border-subtle bg-surface text-xs text-foreground focus:outline-none focus:border-signal-cyan"
            >
              {SORTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

export function SearchClientShell() {
  return (
    <Suspense
      fallback={
        <div className="relative max-w-3xl mx-auto w-full mb-2">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Search className="h-5 w-5 text-foreground-muted" />
            </div>
            <input
              type="text"
              disabled
              placeholder="Loading search..."
              className="block w-full rounded-2xl border-2 border-border-subtle bg-surface-elevated/90 pl-11 pr-12 py-4 text-lg"
            />
          </div>
        </div>
      }
    >
      <SearchInputInner />
    </Suspense>
  );
}
