import * as React from "react"
import { confidenceScores } from "@/lib/data/metrics"
import { MetricBar } from "@/components/cards/MetricBar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Activity } from "lucide-react"

export function ConfidenceScores() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border-subtle">
        <CardTitle className="text-sm font-bold flex items-center gap-2 text-foreground">
          <Activity className="h-4 w-4 text-signal-cyan" />
          AI Confidence Scores
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-5 flex-1 flex flex-col justify-between">
        <div className="flex flex-col gap-5">
          {confidenceScores.map((item, i) => (
            <MetricBar 
              key={i} 
              label={item.topic} 
              score={item.score} 
              variant={item.confidence === "High" ? "cyan" : "amber"} 
            />
          ))}
        </div>
        <p className="mt-6 text-[11px] leading-relaxed text-foreground-muted border-t border-border-subtle pt-3">
          Confidence scores reflect AI assessment based on source reliability, corroboration, and historical accuracy.
        </p>
      </CardContent>
    </Card>
  )
}
