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
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold tracking-tight shrink-0">
            <span className="text-foreground">AI</span>
            <span className="text-signal-cyan drop-shadow-[0_0_10px_rgba(0,229,255,0.45)]">Fresh</span>
            <span className="text-signal-green">Wire</span>
          </Link>
          
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-foreground-secondary">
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
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-md border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-elevated hover:text-signal-cyan"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle Menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Dropdown Menu */}
      {isMenuOpen && (
        <div className="lg:hidden absolute top-16 left-0 w-full border-b border-border-subtle bg-surface-elevated/95 backdrop-blur-xl shadow-xl">
          <nav className="container mx-auto flex flex-col px-4 py-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center border-b border-border-subtle/50 py-4 text-sm font-bold tracking-wide transition-colors last:border-0",
                  pathname === link.href ? "text-signal-cyan" : "text-foreground hover:text-signal-cyan"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-6 sm:hidden">
               <Link
                href="/briefing"
                className="flex h-12 w-full items-center justify-center rounded-md bg-signal-cyan px-3 text-sm font-bold tracking-wide text-background transition-colors hover:bg-signal-cyan-soft"
              >
                Read Today&apos;s AI Brief
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
