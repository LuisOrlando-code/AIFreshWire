import * as React from "react"
import Link from "next/link"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import { trends } from "@/lib/data/trends"
import { ArrowRight } from "lucide-react"

export function TrendingPanel() {
  return (
    <DashboardCard title="Trending Now" className="col-span-1">
      <Tabs defaultValue="geopolitics" className="w-full h-full flex flex-col">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="geopolitics" className="text-[10px] sm:text-xs">Geopolitics</TabsTrigger>
          <TabsTrigger value="technology" className="text-[10px] sm:text-xs">Technology</TabsTrigger>
          <TabsTrigger value="finance" className="text-[10px] sm:text-xs">Finance</TabsTrigger>
        </TabsList>
        
        <div className="flex flex-col gap-3 flex-1 justify-center">
          {trends.map((trend, i) => (
            <div key={trend.id} className="flex items-center justify-between border-b border-border-subtle pb-2 last:border-0 last:pb-0 group cursor-pointer">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-foreground-muted group-hover:text-signal-cyan transition-colors">0{i + 1}</span>
                <span className="text-sm font-medium text-foreground group-hover:text-signal-cyan transition-colors truncate max-w-[150px] sm:max-w-[180px]">{trend.title}</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${trend.impact.includes("High") ? "bg-signal-cyan/10 text-signal-cyan" : "bg-signal-amber/10 text-signal-amber"}`}>
                {trend.impact}
              </span>
            </div>
          ))}
        </div>
        
        <Link href="/latest" className="inline-flex w-full mt-4 text-xs h-8 items-center justify-center text-foreground-secondary hover:text-signal-cyan group">
          View All Trends <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-1" />
        </Link>
      </Tabs>
    </DashboardCard>
  )
}
