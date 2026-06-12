import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "cyan" | "amber" | "red" | "green"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-signal-cyan focus:ring-offset-2",
        {
          "border-border-subtle bg-surface-elevated text-foreground": variant === "default",
          "border-signal-cyan/50 bg-signal-cyan/10 text-signal-cyan": variant === "cyan",
          "border-signal-amber/50 bg-signal-amber/10 text-signal-amber": variant === "amber",
          "border-signal-red/50 bg-signal-red/10 text-signal-red": variant === "red",
          "border-signal-green/50 bg-signal-green/10 text-signal-green": variant === "green",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
