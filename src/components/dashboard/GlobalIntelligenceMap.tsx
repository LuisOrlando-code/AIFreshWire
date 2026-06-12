import * as React from "react"
import Link from "next/link"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { Map } from "lucide-react"

export function GlobalIntelligenceMap() {
  return (
    <DashboardCard 
      title="Global Intelligence Map" 
      action={<Link href="/latest" className="inline-flex h-7 items-center text-xs text-signal-cyan"><Map className="mr-2 h-3 w-3" />Explore</Link>}
      className="col-span-1 lg:col-span-2 relative min-h-[300px]"
      contentClassName="p-0 relative"
    >
      <div className="absolute inset-0 bg-background-secondary flex items-center justify-center overflow-hidden">
        <div className="relative w-full h-full opacity-40">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          
          <div className="absolute top-[30%] left-[20%] flex items-center justify-center">
            <span className="absolute h-4 w-4 animate-ping rounded-full bg-signal-cyan opacity-75"></span>
            <span className="relative h-2 w-2 rounded-full bg-signal-cyan shadow-[0_0_8px_rgba(0,229,255,1)]"></span>
          </div>
          <div className="absolute top-[40%] right-[30%] flex items-center justify-center">
            <span className="absolute h-6 w-6 animate-ping rounded-full bg-signal-amber opacity-75" style={{ animationDuration: '3s' }}></span>
            <span className="relative h-2 w-2 rounded-full bg-signal-amber shadow-[0_0_8px_rgba(245,158,11,1)]"></span>
          </div>
          <div className="absolute bottom-[20%] left-[50%] flex items-center justify-center">
            <span className="absolute h-3 w-3 animate-ping rounded-full bg-signal-cyan opacity-75" style={{ animationDuration: '2.5s' }}></span>
            <span className="relative h-1.5 w-1.5 rounded-full bg-signal-cyan shadow-[0_0_8px_rgba(0,229,255,1)]"></span>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-4 left-4 flex gap-4">
        <div className="rounded-md border border-border-subtle bg-surface-elevated/80 backdrop-blur-md px-3 py-2 text-xs">
          <div className="flex items-center gap-2 text-foreground-muted mb-1">
            <span className="h-2 w-2 rounded-full bg-signal-cyan" /> High Signal Activity
          </div>
          <div className="flex items-center gap-2 text-foreground-muted">
            <span className="h-2 w-2 rounded-full bg-signal-amber" /> Emerging Risk
          </div>
        </div>
      </div>
    </DashboardCard>
  )
}
