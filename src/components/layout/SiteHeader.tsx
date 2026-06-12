import * as React from "react"
import Link from "next/link"
import { SearchBar } from "@/components/ui/SearchBar"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold tracking-tight">
            <span className="text-foreground">AI</span>
            <span className="text-signal-cyan drop-shadow-[0_0_10px_rgba(0,229,255,0.45)]">Fresh</span>
            <span className="text-signal-green">Wire</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex text-foreground-secondary">
            <Link href="/latest" className="text-foreground transition-colors hover:text-signal-cyan">Latest</Link>
            <Link href="/models" className="transition-colors hover:text-signal-cyan">Models</Link>
            <Link href="/companies" className="transition-colors hover:text-signal-cyan">Companies</Link>
            <Link href="/research" className="transition-colors hover:text-signal-cyan">Research</Link>
            <Link href="/tools" className="transition-colors hover:text-signal-cyan">Tools</Link>
            <Link href="/policy" className="transition-colors hover:text-signal-cyan">Policy</Link>
            <Link href="/funding" className="transition-colors hover:text-signal-cyan">Funding</Link>
            <Link href="/briefing" className="transition-colors hover:text-signal-cyan">Briefing</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/briefing"
            className="hidden h-8 items-center justify-center rounded-md bg-signal-cyan px-3 text-xs font-bold tracking-wide text-background transition-colors hover:bg-signal-cyan-soft sm:inline-flex"
          >
            Read Today&apos;s AI Brief
          </Link>
          <SearchBar />
          <Link href="/admin" className="hidden text-sm font-medium text-foreground-secondary hover:text-foreground md:block">
            Login
          </Link>
          <Link
            href="/latest"
            className="inline-flex h-8 items-center justify-center rounded-md bg-signal-cyan px-3 text-xs font-medium text-background transition-colors hover:bg-signal-cyan-soft"
          >
            Latest AI News
          </Link>
        </div>
      </div>
      <nav className="container mx-auto flex gap-4 overflow-x-auto border-t border-border-subtle px-4 py-2 text-xs font-medium text-foreground-secondary md:hidden">
        <Link href="/latest" className="shrink-0 text-foreground hover:text-signal-cyan">Latest</Link>
        <Link href="/models" className="shrink-0 hover:text-signal-cyan">Models</Link>
        <Link href="/companies" className="shrink-0 hover:text-signal-cyan">Companies</Link>
        <Link href="/research" className="shrink-0 hover:text-signal-cyan">Research</Link>
        <Link href="/tools" className="shrink-0 hover:text-signal-cyan">Tools</Link>
        <Link href="/policy" className="shrink-0 hover:text-signal-cyan">Policy</Link>
        <Link href="/funding" className="shrink-0 hover:text-signal-cyan">Funding</Link>
        <Link href="/briefing" className="shrink-0 hover:text-signal-cyan">Briefing</Link>
      </nav>
    </header>
  )
}
