import * as React from "react"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { Activity, TrendingUp } from "lucide-react"

export function RisingEntities({ entities }: { entities: { name: string; type: string; velocity: string; count: number; reason?: string }[] }) {

  return (
    <DashboardCard className="border-border-subtle h-full">
      <div className="p-4 sm:p-5 flex flex-col h-full gap-4">
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-signal-cyan" />
            Rising Entities
          </h3>
          <span className="text-xs text-foreground-muted flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> 24h Velocity
          </span>
        </div>

        <div className="flex flex-col gap-3 mt-2">
          {entities.map((entity, idx) => {
            const vel = parseInt(entity.velocity);
            const isHighVelocity = vel > 40;
            const percentage = Math.min(Math.max(vel / 2, 5), 100); // Scale for visual bar
            
            return (
              <div key={idx} className="flex flex-col gap-1.5 group">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isHighVelocity ? 'text-foreground' : 'text-foreground-secondary'}`}>
                    {entity.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isHighVelocity && <TrendingUp className="w-3 h-3 text-signal-green" />}
                    <span className={`text-[10px] font-mono ${isHighVelocity ? 'text-signal-green' : 'text-foreground-muted'}`}>
                      {entity.velocity}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-4 text-foreground-muted">
                  {entity.reason || `${entity.name} is rising from source-backed AI coverage.`}
                </p>
                {/* Velocity Bar */}
                <div className="w-full h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${isHighVelocity ? 'bg-signal-green shadow-[0_0_8px_rgba(0,255,157,0.4)]' : 'bg-border-subtle'}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
          {entities.length === 0 && (
            <p className="text-sm text-foreground-muted text-center py-4">No trending entities detected yet.</p>
          )}
        </div>
      </div>
    </DashboardCard>
  )
}
