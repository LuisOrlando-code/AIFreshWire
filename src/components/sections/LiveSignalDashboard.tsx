import * as React from "react"
import { Radio, TrendingUp, Clock, AlertTriangle } from "lucide-react"
import Link from 'next/link';
import { Card } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"

interface LiveSignalDashboardProps {
  metrics: {
    lastUpdated: string;
    sourcesScanned: number | null;
    trackedToday: number | null;
    newLastHour: number | null;
  };
  topics: string[];
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return 'stale data';
}

export function LiveSignalDashboard({ metrics, topics }: LiveSignalDashboardProps) {
  // eslint-disable-next-line react-hooks/purity
  const isStale = Date.now() - new Date(metrics.lastUpdated).getTime() > 60 * 60 * 1000;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {/* Live Status */}
      <Card className="p-5 flex flex-col gap-4 border-signal-cyan/20 bg-surface-elevated/50 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-signal-cyan">
            <Radio className="h-4 w-4 animate-pulse" />
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider">Freshwire Live</h3>
          </div>
          {isStale && (
            <Badge variant="default" className="bg-signal-orange/20 text-signal-orange border-signal-orange/50">
              Delayed
            </Badge>
          )}
        </div>
        
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-foreground-muted flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Last updated</span>
            <span className="font-mono text-foreground">{timeAgo(metrics.lastUpdated)}</span>
          </div>
          {metrics.sourcesScanned !== null && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-foreground-muted">Sources scanned</span>
              <span className="font-mono text-foreground">{metrics.sourcesScanned}</span>
            </div>
          )}
          {metrics.trackedToday !== null && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-foreground-muted">Stories today</span>
              <span className="font-mono text-foreground">{metrics.trackedToday}</span>
            </div>
          )}
          {metrics.newLastHour !== null && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-foreground-muted">New (last hour)</span>
              <span className="font-mono text-signal-cyan">+{metrics.newLastHour}</span>
            </div>
          )}
        </div>
        {isStale && (
          <div className="mt-2 text-xs text-signal-orange flex items-start gap-1.5 p-2 bg-signal-orange/10 rounded">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>Live news delayed -- showing latest verified cache.</span>
          </div>
        )}
      </Card>

      {/* Rising Topics */}
      <Card className="p-5 flex flex-col gap-4 bg-surface-elevated/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-foreground">
          <TrendingUp className="h-4 w-4 text-signal-blue" />
          <h3 className="font-mono text-sm font-bold uppercase tracking-wider">Rising AI Topics</h3>
        </div>
        <div className="flex flex-wrap gap-2 mt-1">
          {topics.map((topic, i) => (
            <Link key={i} href={`/search?q=${encodeURIComponent(topic)}`}>
              <Badge variant="default" className="bg-background text-xs cursor-pointer hover:bg-signal-blue/10 hover:text-signal-blue transition-colors border-border-subtle">
                {topic}
              </Badge>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}
