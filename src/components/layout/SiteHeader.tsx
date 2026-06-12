"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { SearchBar } from "@/components/ui/SearchBar"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/latest", label: "Latest" },
  { href: "/models", label: "Models" },
  { href: "/companies", label: "Companies" },
  { href: "/research", label: "Research" },
  { href: "/tools", label: "Tools" },
  { href: "/policy", label: "Policy" },
  { href: "/funding", label: "Funding" },
  { href: "/briefing", label: "Briefing" },
]

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)
  const pathname = usePathname()

  // Close menu when route changes
  React.useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-bold tracking-tight shrink-0">
              <span className="text-foreground">AI</span>
              <span className="text-signal-cyan drop-shadow-[0_0_10px_rgba(0,229,255,0.45)]">Fresh</span>
              <span className="text-signal-green">Wire</span>
            </Link>
            
            <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-foreground-secondary">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "transition-colors hover:text-signal-cyan",
                    pathname === link.href && "text-signal-cyan"
                  )}
                >
                  {link.label}
                </Link>
              ))}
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

            <button
              type="button"
              className="xl:hidden flex h-10 w-10 items-center justify-center rounded-md border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-elevated hover:text-signal-cyan"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile/Tablet Dropdown Menu */}
      {isMenuOpen && (
        <div className="xl:hidden fixed inset-0 top-16 z-40 w-full bg-background border-t border-border-subtle overflow-y-auto">
          <nav className="container mx-auto flex flex-col px-6 py-8 h-full">
            <div className="flex flex-col gap-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    "text-2xl font-display font-bold tracking-tight transition-colors",
                    pathname === link.href ? "text-signal-cyan" : "text-foreground hover:text-signal-cyan"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            
            <div className="mt-auto pt-8 pb-12 sm:hidden flex flex-col gap-4">
              <div className="w-full h-[1px] bg-border-subtle mb-4" />
              <Link
                href="/briefing"
                onClick={() => setIsMenuOpen(false)}
                className="flex h-14 w-full items-center justify-center rounded-md bg-signal-cyan px-4 text-base font-bold tracking-wide text-background transition-colors hover:bg-signal-cyan-soft shadow-[0_0_20px_rgba(0,229,255,0.3)]"
              >
                Read Today&apos;s AI Brief
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
