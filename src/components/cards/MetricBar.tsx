import * as React from "react"
import { cn } from "@/lib/utils"

interface MetricBarProps {
  label: string
  score: number
  variant?: "cyan" | "amber" | "green"
  className?: string
}

export function MetricBar({ label, score, variant = "cyan", className }: MetricBarProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex justify-between text-xs font-medium">
        <span className="text-foreground">{label}</span>
        <span className={cn(
          "font-mono font-bold tracking-tight",
          variant === "cyan" ? "text-signal-cyan" : variant === "amber" ? "text-signal-amber" : "text-signal-green"
        )}>
          {score}%
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-background-secondary border border-border-subtle/50">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-1000 ease-out",
            variant === "cyan" ? "bg-signal-cyan shadow-[0_0_8px_rgba(0,229,255,0.6)]" : variant === "amber" ? "bg-signal-amber" : "bg-signal-green"
          )}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}
