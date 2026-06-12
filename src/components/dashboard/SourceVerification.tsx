import * as React from "react"
import Link from "next/link"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { ShieldCheck } from "lucide-react"

export function SourceVerification() {
  return (
    <DashboardCard title="Source Verification" className="col-span-1">
      <div className="flex flex-col items-center justify-center h-full gap-6 py-2">
        <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-surface-elevated glow-cyan shadow-[inset_0_0_20px_rgba(0,229,255,0.1)]">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="transparent"
              stroke="var(--color-signal-green)"
              strokeWidth="6"
              strokeDasharray="289"
              strokeDashoffset="38"
              className="transition-all duration-1000 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]"
            />
          </svg>
          <div className="flex flex-col items-center text-center">
            <span className="text-3xl font-bold tracking-tighter text-foreground">87</span>
            <span className="text-[9px] font-bold uppercase text-signal-green tracking-widest">Verified</span>
          </div>
        </div>
        
        <div className="grid w-full grid-cols-2 gap-x-6 gap-y-3 text-xs w-full">
          <div className="flex justify-between border-b border-border-subtle pb-1">
            <span className="text-foreground-muted">Primary Sources</span>
            <span className="font-mono font-bold text-foreground">92%</span>
          </div>
          <div className="flex justify-between border-b border-border-subtle pb-1">
            <span className="text-foreground-muted">Corroboration</span>
            <span className="font-mono font-bold text-foreground">84%</span>
          </div>
          <div className="flex justify-between border-b border-border-subtle pb-1">
            <span className="text-foreground-muted">Source History</span>
            <span className="font-mono font-bold text-foreground">79%</span>
          </div>
          <div className="flex justify-between border-b border-border-subtle pb-1">
            <span className="text-foreground-muted">Transparency</span>
            <span className="font-mono font-bold text-foreground">90%</span>
          </div>
        </div>
        
        <Link href="/latest" className="inline-flex w-full text-xs h-8 mt-2 items-center justify-center rounded-md border border-border-subtle text-foreground hover:border-signal-green/50 hover:text-signal-green transition-colors">
          <ShieldCheck className="mr-2 h-3.5 w-3.5 text-signal-green" />
          How We Verify
        </Link>
      </div>
    </DashboardCard>
  )
}
