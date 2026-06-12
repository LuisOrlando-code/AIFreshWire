"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"

function SearchInput() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialQuery = searchParams?.get("q") || ""
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const searchQuery = formData.get('q')?.toString().trim()
    if (searchQuery && searchQuery.length > 0) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  return (
    <form 
      onSubmit={handleSubmit} 
      className="hidden relative md:flex items-center"
      role="search"
    >
      <label htmlFor="global-search" className="sr-only">
        Search AIFreshWire
      </label>
      <Search className="absolute left-2.5 h-4 w-4 text-foreground-muted pointer-events-none" aria-hidden="true" />
      <input
        id="global-search"
        name="q"
        type="search"
        defaultValue={initialQuery}
        placeholder="Search latest AI news..."
        className="h-9 w-64 rounded-md border border-border-subtle bg-surface-elevated pl-9 pr-4 text-sm text-foreground placeholder:text-foreground-muted focus:border-signal-cyan focus:outline-none focus:ring-1 focus:ring-signal-cyan transition-all"
        autoComplete="off"
      />
    </form>
  )
}

export function SearchBar() {
  return (
    <React.Suspense fallback={
      <div className="hidden relative md:flex items-center">
        <Search className="absolute left-2.5 h-4 w-4 text-foreground-muted pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          placeholder="Search latest AI news..."
          className="h-9 w-64 rounded-md border border-border-subtle bg-surface-elevated pl-9 pr-4 text-sm text-foreground placeholder:text-foreground-muted focus:border-signal-cyan focus:outline-none focus:ring-1 focus:ring-signal-cyan transition-all"
          disabled
        />
      </div>
    }>
      <SearchInput />
    </React.Suspense>
  )
}
