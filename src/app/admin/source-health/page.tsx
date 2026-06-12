export const dynamic = 'force-dynamic';

import { supabaseAdmin } from '@/lib/supabase/client';
import { Database, AlertTriangle, CheckCircle } from 'lucide-react';
import { Metadata } from 'next';
import { requireAdminUser } from '@/lib/admin/auth';
import { AdminSignOutButton } from '@/components/admin/AdminSignOutButton';
import { RunIngestButton } from './RunIngestButton';

export const metadata: Metadata = {
  title: 'Source Health - AIFreshWire Admin',
  robots: {
    index: false,
    follow: false,
  },
};

type FetchRunRow = {
  id: string;
  provider: string;
  status: string;
  articles_fetched: number;
  articles_inserted: number;
  articles_updated: number;
  error_message: string | null;
  started_at: string;
  completed_at: string;
};

type FetchRunsClient = {
  from: (table: 'ai_fetch_runs') => {
    select: (columns: string) => {
      order: (column: string, options: { ascending: boolean }) => {
        limit: (count: number) => Promise<{ data: FetchRunRow[] | null }>;
      };
    };
  };
};

export default async function AdminSourceHealth() {
  await requireAdminUser();
  const db = supabaseAdmin as unknown as FetchRunsClient;
  
  const { data: runsData } = await db
    .from('ai_fetch_runs')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(50);
    
  const runs = (runsData || []) as FetchRunRow[];

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Ingestion Health QA</h1>
          <p className="text-foreground-secondary mt-2">Live fetch runs and pipeline status</p>
        </div>
        <div className="flex items-center gap-4">
          <RunIngestButton />
          <AdminSignOutButton />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-surface border border-border-subtle rounded-xl p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-2">Total Runs (Top 50)</div>
          <div className="text-3xl font-bold text-foreground">{runs.length}</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-2">Failed Runs</div>
          <div className={`text-3xl font-bold ${runs.some(h => h.status === 'error') ? 'text-amber-500' : 'text-emerald-500'}`}>
            {runs.filter(h => h.status === 'error').length}
          </div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-2">Total Fetched</div>
          <div className="text-3xl font-bold text-signal-cyan">
            {runs.reduce((acc, h) => acc + h.articles_fetched, 0)}
          </div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-2">Total Inserted</div>
          <div className="text-3xl font-bold text-foreground">
            {runs.reduce((acc, h) => acc + h.articles_inserted, 0)}
          </div>
        </div>
      </div>

      <div className="bg-surface border border-border-subtle rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-elevated text-foreground-muted text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">Time</th>
                <th className="px-6 py-4 font-bold">Provider</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Fetched</th>
                <th className="px-6 py-4 font-bold">Inserted</th>
                <th className="px-6 py-4 font-bold">Updated</th>
                <th className="px-6 py-4 font-bold max-w-xs">Error Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {runs.map((run) => {
                const isError = run.status === 'error';
                const isPartial = run.status === 'partial';

                return (
                  <tr key={run.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="px-6 py-4 text-foreground-secondary text-xs whitespace-nowrap">
                      {new Date(run.started_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground flex items-center gap-2">
                      <Database className="w-4 h-4 text-signal-cyan" />
                      <span className="uppercase">{run.provider}</span>
                    </td>
                    <td className="px-6 py-4">
                      {isError ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-500 bg-amber-500/10 px-2 py-1 rounded">
                          <AlertTriangle className="w-3 h-3" /> Error
                        </span>
                      ) : isPartial ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-500 bg-orange-500/10 px-2 py-1 rounded">
                          <AlertTriangle className="w-3 h-3" /> Partial
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">
                          <CheckCircle className="w-3 h-3" /> Success
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono">{run.articles_fetched}</td>
                    <td className="px-6 py-4 font-mono text-signal-green">{run.articles_inserted}</td>
                    <td className="px-6 py-4 font-mono text-signal-cyan">{run.articles_updated}</td>
                    <td className="px-6 py-4 text-xs text-amber-500 max-w-xs truncate" title={run.error_message || ''}>
                      {run.error_message || '-'}
                    </td>
                  </tr>
                );
              })}
              {runs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-foreground-muted italic">
                    No run logs found. Click &quot;Run Ingestion Now&quot; to start the pipeline.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
