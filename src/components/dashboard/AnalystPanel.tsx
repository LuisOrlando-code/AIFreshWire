import * as React from "react"
import Link from "next/link"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { Cpu, MessageSquare } from "lucide-react"

export function AnalystPanel() {
  return (
    <DashboardCard title="AI Analyst Panel" className="col-span-1 lg:col-span-2 bg-gradient-to-br from-surface to-surface-elevated relative overflow-hidden">
      {/* Decorative background grid */}
      <div className="absolute right-0 top-0 w-1/2 h-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_14px] [mask-image:linear-gradient(to_left,white,transparent)] pointer-events-none"></div>

      <div className="flex h-full flex-col sm:flex-row gap-6 items-center relative z-10 p-2">
        <div className="relative shrink-0 flex h-24 w-24 items-center justify-center rounded-2xl bg-background-secondary border border-signal-cyan/30 glow-cyan">
          <div className="absolute inset-0 rounded-2xl overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--color-signal-cyan)_0%,transparent_70%)] opacity-20 animate-pulse" style={{ animationDuration: '3s' }}></div>
          </div>
          <Cpu className="h-10 w-10 text-signal-cyan drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]" />
        </div>
        
        <div className="flex-1 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-foreground font-display">SAGE-7</span>
            <span className="rounded-full bg-signal-cyan/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-signal-cyan border border-signal-cyan/20">
              Geopolitics & Markets
            </span>
          </div>
          
          <div className="rounded-lg border border-border-subtle bg-background-secondary/80 p-4 relative backdrop-blur-sm">
            <div className="absolute hidden sm:block -left-2 top-6 w-0 h-0 border-y-8 border-r-8 border-transparent border-r-border-subtle"></div>
            <div className="absolute hidden sm:block -left-[7px] top-[25px] w-0 h-0 border-y-[7px] border-r-[7px] border-transparent border-r-background-secondary/80 z-10"></div>
            
            <p className="text-sm text-foreground-secondary leading-relaxed">
              &quot;Good morning. I&apos;ve analyzed 2,847 new data points overnight. Here are the top developments you need to know regarding the EU AI push and Asian market open.&quot;
            </p>
          </div>
          
          <div className="mt-2 flex self-stretch sm:self-start">
            <Link href="/briefing" className="inline-flex h-8 w-full items-center justify-center gap-2 rounded-md bg-signal-cyan px-3 text-xs font-medium text-background shadow-[0_0_12px_rgba(0,229,255,0.4)] transition-colors hover:bg-signal-cyan-soft sm:w-auto">
              <MessageSquare className="h-3.5 w-3.5" />
              Start Analysis
            </Link>
          </div>
        </div>
      </div>
    </DashboardCard>
  )
}
