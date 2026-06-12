import * as React from "react"
import Link from "next/link"
import { ArrowRight, Radio, ShieldCheck, Sparkles } from "lucide-react"

import { AiNewsCategory } from "@/lib/types/ai-news"

type FeedPageShellProps = {
  eyebrow: string
  title: string
  description: string
  category?: AiNewsCategory
  articleCount: number
  children: React.ReactNode
}

const CATEGORY_LINKS: { label: string; href: string; value: AiNewsCategory | "all" }[] = [
  { label: "Latest", href: "/latest", value: "all" },
  { label: "Models", href: "/models", value: "models" },
  { label: "Companies", href: "/companies", value: "companies" },
  { label: "Research", href: "/research", value: "research" },
  { label: "Tools", href: "/tools", value: "tools" },
  { label: "Policy", href: "/policy", value: "policy" },
  { label: "Funding", href: "/funding", value: "funding" },
]

export function FeedPageShell({
  eyebrow,
  title,
  description,
  category,
  articleCount,
  children,
}: FeedPageShellProps) {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[420px] border-b border-border-subtle bg-[radial-gradient(circle_at_20%_0%,rgba(0,229,255,0.16),transparent_34%),radial-gradient(circle_at_82%_18%,rgba(16,185,129,0.12),transparent_32%),linear-gradient(180deg,rgba(10,13,16,0.96),rgba(5,6,8,0.98))]" />

      <div className="container mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        <header className="grid gap-8 border-b border-border-subtle pb-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-signal-cyan/25 bg-signal-cyan/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-signal-cyan">
              <Radio className="h-3.5 w-3.5" />
              {eyebrow}
            </div>
            <h1 className="max-w-4xl text-4xl font-bold leading-[0.96] text-foreground sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-foreground-secondary sm:text-lg">
              {description}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="glass-panel rounded-lg p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">Wire Depth</span>
                <Sparkles className="h-4 w-4 text-signal-cyan" />
              </div>
              <p className="mt-3 text-3xl font-bold text-foreground">{articleCount}</p>
              <p className="mt-1 text-xs text-foreground-secondary">source-backed briefs loaded</p>
            </div>
            <div className="glass-panel rounded-lg p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">Trust Layer</span>
                <ShieldCheck className="h-4 w-4 text-signal-green" />
              </div>
              <p className="mt-3 text-3xl font-bold text-foreground">Live</p>
              <p className="mt-1 text-xs text-foreground-secondary">Signal Score plus Confidence Score</p>
            </div>
            <Link
              href="/briefing"
              className="group glass-panel flex items-center justify-between rounded-lg p-4 text-sm font-bold text-foreground transition-colors hover:border-signal-cyan/40 hover:text-signal-cyan"
            >
              Read Today&apos;s AI Brief
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </header>

        <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-6 md:mx-0 md:px-0" aria-label="AI news categories">
          {CATEGORY_LINKS.map((item) => {
            const isActive = category ? item.value === category : item.value === "all"
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? "border-signal-cyan bg-signal-cyan text-background"
                    : "border-border-subtle bg-surface/70 text-foreground-secondary hover:border-signal-cyan/40 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {children}
      </div>
    </div>
  )
}
