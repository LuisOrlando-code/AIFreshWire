'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';

function SearchInputInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const initialQuery = searchParams?.get('q') || '';

  const [inputValue, setInputValue] = useState(initialQuery);
  const debouncedQuery = useDebounce(inputValue, 300);
  const isFirstRender = useRef(true);
  const lastPushedQuery = useRef(initialQuery);

  // Sync back from URL if user navigates back/forward (but not when we just pushed)
  useEffect(() => {
    const q = searchParams?.get('q') || '';
    if (q !== lastPushedQuery.current) {
      lastPushedQuery.current = q;
      setInputValue(q);
    }
  }, [searchParams]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const currentUrlParams = new URLSearchParams(Array.from(searchParams?.entries() || []));
    const newQuery = debouncedQuery.trim();
    
    // Only push if the debounced query is different from what we last pushed
    if (newQuery !== lastPushedQuery.current) {
      lastPushedQuery.current = newQuery;

      if (newQuery === '') {
        currentUrlParams.delete('q');
      } else {
        currentUrlParams.set('q', newQuery);
      }

      // Update URL without adding to history spam and without scrolling
      const newUrl = `${pathname}?${currentUrlParams.toString()}`;
      router.replace(newUrl, { scroll: false });
    }
  }, [debouncedQuery, router, pathname, searchParams]);

  const handleClear = () => {
    setInputValue('');
  };

  return (
    <div className="relative max-w-3xl mx-auto w-full mb-8">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <Search className="h-6 w-6 text-foreground-muted group-focus-within:text-signal-cyan transition-colors" />
        </div>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search AI companies, models, policy, tools..."
          className="block w-full rounded-2xl border-2 border-border-subtle bg-surface-elevated/80 pl-12 pr-12 py-4 text-lg text-foreground placeholder:text-foreground-muted focus:border-signal-cyan focus:outline-none focus:ring-4 focus:ring-signal-cyan/20 transition-all shadow-sm"
          autoComplete="off"
          autoFocus
        />
        {inputValue && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 flex items-center pr-4 text-foreground-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function SearchClientShell() {
  return (
    <Suspense fallback={
      <div className="relative max-w-3xl mx-auto w-full mb-8">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <Search className="h-6 w-6 text-foreground-muted" />
          </div>
          <input
            type="text"
            disabled
            placeholder="Loading search..."
            className="block w-full rounded-2xl border-2 border-border-subtle bg-surface-elevated/80 pl-12 pr-12 py-4 text-lg"
          />
        </div>
      </div>
    }>
      <SearchInputInner />
    </Suspense>
  );
}
