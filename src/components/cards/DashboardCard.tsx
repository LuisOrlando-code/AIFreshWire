import * as React from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { cn } from "@/lib/utils"

interface DashboardCardProps {
  title?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  contentClassName?: string
}

export function DashboardCard({ title, action, children, className, contentClassName }: DashboardCardProps) {
  return (
    <Card className={cn("flex h-full flex-col overflow-hidden", className)}>
      {title && (
        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border-subtle bg-surface/50 px-5 py-4">
          <CardTitle className="text-sm font-bold text-foreground">{title}</CardTitle>
          {action && <div>{action}</div>}
        </CardHeader>
      )}
      <CardContent className={cn("flex-1 p-5", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  )
}
