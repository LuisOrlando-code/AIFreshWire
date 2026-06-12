"use client"

import Link from "next/link"
import { AlertTriangle, Home, ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <main className="container mx-auto flex min-h-[70vh] flex-col items-center justify-center px-4 py-16">
      <div className="relative w-full max-w-lg">
        {/* Glow effect */}
        <div className="absolute -inset-1 rounded-2xl bg-signal-error/10 blur-2xl"></div>
        
        {/* Terminal panel */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-signal-error/30 bg-background/95 p-8 text-center shadow-[0_0_60px_rgba(255,87,87,0.1)] sm:p-12">
          
          {/* Terminal Header */}
          <div className="absolute left-0 top-0 w-full border-b border-border-subtle bg-surface-elevated/50 px-4 py-3">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest text-foreground">
              <span className="h-2 w-2 rounded-full bg-signal-error"></span>
              ERROR: 404
            </div>
          </div>

          <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-full border border-signal-error/20 bg-signal-error/10">
            <AlertTriangle className="h-8 w-8 text-signal-error" />
          </div>
          
          <h1 className="mt-6 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Signal Lost
          </h1>
          
          <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground-secondary">
            The trajectory you requested could not be resolved. This endpoint might have been moved, deleted, or never existed in our database.
          </p>

          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
            <Link 
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-signal-cyan px-6 py-2.5 text-sm font-bold text-background transition-colors hover:bg-signal-cyan/90 focus:outline-none focus:ring-2 focus:ring-signal-cyan focus:ring-offset-2 focus:ring-offset-background"
            >
              <Home className="h-4 w-4" />
              Return Home
            </Link>
            <button 
              onClick={() => window.history.back()}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-border-subtle bg-surface px-6 py-2.5 text-sm font-bold text-foreground transition-colors hover:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-signal-cyan focus:ring-offset-2 focus:ring-offset-background"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
          </div>

          {/* Terminal Footer Info */}
          <div className="mt-12 w-full border-t border-border-subtle pt-6">
            <div className="flex items-center justify-center gap-4 font-mono text-[10px] text-foreground-muted">
              <span>SYS.ERR_NOT_FOUND</span>
              <span>•</span>
              <span>CONNECTION_REFUSED</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
