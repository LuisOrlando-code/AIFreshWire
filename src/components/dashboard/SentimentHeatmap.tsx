import * as React from "react"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs"

export function SentimentHeatmap() {
  return (
    <DashboardCard 
      title="Sentiment Heatmap" 
      action={<span className="text-[10px] text-foreground-muted">Updated: 2m ago</span>}
      className="col-span-1"
    >
      <Tabs defaultValue="global" className="w-full h-full flex flex-col">
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="global" className="text-[10px] sm:text-xs">Global</TabsTrigger>
          <TabsTrigger value="markets" className="text-[10px] sm:text-xs">Markets</TabsTrigger>
          <TabsTrigger value="news" className="text-[10px] sm:text-xs">News</TabsTrigger>
          <TabsTrigger value="social" className="text-[10px] sm:text-xs">Social</TabsTrigger>
        </TabsList>
        <div className="flex-1 flex flex-col justify-center gap-4">
          <div className="w-full h-32 rounded-lg bg-gradient-to-r from-signal-red via-background-secondary to-signal-green opacity-80 border border-border-subtle p-4 relative overflow-hidden">
             <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.05)_50%,transparent_75%)] bg-[length:10px_10px]" />
             
             <div className="absolute top-0 bottom-0 left-[65%] w-px bg-foreground shadow-[0_0_10px_#fff]">
               <div className="absolute -top-1 -left-1 h-2 w-2 rounded-full bg-foreground" />
               <div className="absolute -bottom-1 -left-1 h-2 w-2 rounded-full bg-foreground" />
             </div>
          </div>
          <div className="flex justify-between text-[10px] uppercase font-bold text-foreground-muted">
            <span className="text-signal-red">Negative</span>
            <span className="text-foreground">Neutral</span>
            <span className="text-signal-green">Positive</span>
          </div>
        </div>
      </Tabs>
    </DashboardCard>
  )
}
