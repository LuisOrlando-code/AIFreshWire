import * as React from "react"
import { DashboardCard } from "@/components/cards/DashboardCard"
import { Database, CheckCircle2, AlertTriangle, Clock } from "lucide-react"

interface SourceHealthData {
  officialSourcesActive: number;
  researchApisActive: number;
  developerFeedsActive: number;
  newsroomFeedsActive: number;
  failedProviders: number;
  lastSuccessfulIngest: string;
}

export function SourceHealth({ healthData, renderedAt }: { healthData: SourceHealthData, renderedAt: string }) {
  const timeAgo = (dateStr: string) => {
    const diff = new Date(renderedAt).getTime() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return 'stale data';
  };

  return (
    <DashboardCard className="border-border-subtle h-full">
      <div className="p-4 sm:p-5 flex flex-col h-full gap-4">
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
            <Database className="w-4 h-4 text-signal-cyan" />
            Source Health
          </h3>
          {healthData.failedProviders === 0 ? (
            <span className="flex items-center gap-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3 h-3" /> All Systems Nominal
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs font-medium text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
              <AlertTriangle className="w-3 h-3" /> {healthData.failedProviders} Failed
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-surface rounded-lg p-3 border border-border-subtle flex flex-col justify-between">
            <span className="text-foreground-muted text-xs mb-1">Official Sources</span>
            <span className="text-foreground font-bold text-lg">{healthData.officialSourcesActive}</span>
          </div>
          <div className="bg-surface rounded-lg p-3 border border-border-subtle flex flex-col justify-between">
            <span className="text-foreground-muted text-xs mb-1">Research APIs</span>
            <span className="text-foreground font-bold text-lg">{healthData.researchApisActive}</span>
          </div>
          <div className="bg-surface rounded-lg p-3 border border-border-subtle flex flex-col justify-between">
            <span className="text-foreground-muted text-xs mb-1">Dev Feeds</span>
            <span className="text-foreground font-bold text-lg">{healthData.developerFeedsActive}</span>
          </div>
          <div className="bg-surface rounded-lg p-3 border border-border-subtle flex flex-col justify-between">
            <span className="text-foreground-muted text-xs mb-1">Newsrooms</span>
            <span className="text-foreground font-bold text-lg">{healthData.newsroomFeedsActive}</span>
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-border-subtle flex items-center justify-between text-xs">
          <span className="text-foreground-muted">Last Successful Ingest</span>
          <span className="text-foreground-secondary flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeAgo(healthData.lastSuccessfulIngest)}
          </span>
        </div>
      </div>
    </DashboardCard>
  )
}
