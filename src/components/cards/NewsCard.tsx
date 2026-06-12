import * as React from "react"
import { Badge } from "@/components/ui/Badge"
import { Card, CardContent } from "@/components/ui/Card"

interface NewsCardProps {
  headline: string
  timestamp: string
  category: string
  badge?: string
}

export function NewsCard({ headline, timestamp, category, badge }: NewsCardProps) {
  return (
    <Card className="overflow-hidden bg-surface transition-all hover:bg-surface-elevated cursor-pointer group rounded-lg">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex gap-2 items-center">
            {badge && (
              <Badge variant={badge === "Breaking" ? "red" : badge === "Market Move" ? "amber" : "cyan"}>
                {badge}
              </Badge>
            )}
            <span className="text-xs font-medium text-signal-cyan">{category}</span>
          </div>
          <span className="text-xs text-foreground-muted">{timestamp}</span>
        </div>
        <h4 className="text-sm font-semibold leading-snug text-foreground group-hover:text-signal-cyan transition-colors">
          {headline}
        </h4>
      </CardContent>
    </Card>
  )
}
