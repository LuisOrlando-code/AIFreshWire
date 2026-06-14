export const dynamic = 'force-dynamic';

import { supabaseAdmin } from '@/lib/supabase/client';
import { Database, AlertTriangle, CheckCircle } from 'lucide-react';
import { Metadata } from 'next';
import { requireAdminUser } from '@/lib/admin/auth';
import { AdminSignOutButton } from '@/components/admin/AdminSignOutButton';
import { RunIngestButton } from './RunIngestButton';
import { mapArticleRow } from '@/lib/data/fetchFromSupabase';
import { canRenderOnHomepage } from '@/lib/signal/sourceEvidence';
import { PROVIDERS } from '@/lib/ingest/providers';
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
  normalized_count: number | null;
  duplicate_count: number | null;
  rejected_low_relevance: number | null;
  rejected_missing_source: number | null;
  rejected_invalid_url: number | null;
  rejected_missing_date: number | null;
  rejected_truth_audit: number | null;
  developer_signals_routed: number | null;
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

type ArticleQaRow = ReturnType<typeof mapArticleRow>;

type ArticleQaClient = {
  from: (table: 'ai_articles') => {
    select: (columns: string) => {
      not: (column: string, operator: string, value: null) => {
        order: (column: string, options: { ascending: boolean }) => {
          limit: (count: number) => Promise<{ data: unknown[] | null }>;
        };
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
  const articleDb = supabaseAdmin as unknown as ArticleQaClient;

  const { data: articleQaData } = await articleDb
    .from('ai_articles')
    .select('*')
    .not('source_url', 'is', null)
    .order('published_at', { ascending: false })
    .limit(60);

  const articleQaRows: ArticleQaRow[] = (articleQaData || []).map(mapArticleRow);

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

      {/* Pipeline Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        <div className="bg-surface border border-border-subtle rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-1">Runs</div>
          <div className="text-2xl font-bold text-foreground">{runs.length}</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-1">Errors</div>
          <div className={`text-2xl font-bold ${runs.some(h => h.status === 'error') ? 'text-amber-500' : 'text-emerald-500'}`}>
            {runs.filter(h => h.status === 'error').length}
          </div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-1">Fetched</div>
          <div className="text-2xl font-bold text-signal-cyan">{runs.reduce((acc, h) => acc + h.articles_fetched, 0)}</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-1">Normalized</div>
          <div className="text-2xl font-bold text-foreground">{runs.reduce((acc, h) => acc + (h.normalized_count ?? 0), 0)}</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-1">Inserted</div>
          <div className="text-2xl font-bold text-signal-green">{runs.reduce((acc, h) => acc + h.articles_inserted, 0)}</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-1">Low Relevance ↓</div>
          <div className="text-2xl font-bold text-amber-400">{runs.reduce((acc, h) => acc + (h.rejected_low_relevance ?? 0), 0)}</div>
        </div>
      </div>
      {/* Provider Health Panel */}
      <div className="mb-8 bg-surface border border-border-subtle rounded-xl overflow-hidden">
        <div className="border-b border-border-subtle px-6 py-4">
          <h2 className="text-lg font-bold text-foreground">Provider Health</h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Operational state of each ingestion provider.
          </p>
        </div>
        <div className="overflow-x-auto border-b border-border-subtle">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-elevated text-xs uppercase tracking-wider text-foreground-muted">
              <tr>
                <th className="px-6 py-4 font-bold">Provider</th>
                <th className="px-6 py-4 font-bold">Enabled</th>
                <th className="px-6 py-4 font-bold">Key</th>
                <th className="px-6 py-4 font-bold">Production</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Fetched</th>
                <th className="px-6 py-4 font-bold">Inserted</th>
                <th className="px-6 py-4 font-bold">Rejected</th>
                <th className="px-6 py-4 font-bold">Errors</th>
                <th className="px-6 py-4 font-bold">Last Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {PROVIDERS.map((provider) => {
                const providerRuns = runs.filter(r => r.provider === provider.id);
                const lastRun = providerRuns[0];
                const fetched = providerRuns.reduce((sum, r) => sum + r.articles_fetched, 0);
                const inserted = providerRuns.reduce((sum, r) => sum + r.articles_inserted, 0);
                const rejected = providerRuns.reduce((sum, r) => sum + ((r.rejected_low_relevance || 0) + (r.rejected_missing_source || 0) + (r.rejected_truth_audit || 0) + (r.rejected_invalid_url || 0) + (r.rejected_missing_date || 0)), 0);
                const errorCount = providerRuns.filter(r => r.status === 'error').length;
                
                let status = 'Healthy';
                let statusColor = 'text-emerald-400 bg-emerald-500/10';
                
                if (!provider.enabled) {
                  status = 'Disabled';
                  statusColor = 'text-foreground-muted bg-surface-elevated';
                } else if (provider.requiresApiKey && !provider.hasApiKey) {
                  status = 'Missing Key';
                  statusColor = 'text-amber-400 bg-amber-500/10';
                } else if (!provider.productionAllowed && process.env.NODE_ENV !== 'development') {
                  status = 'Licensing Blocked';
                  statusColor = 'text-rose-400 bg-rose-500/10';
                } else if (errorCount > 0) {
                  status = 'Failing';
                  statusColor = 'text-rose-400 bg-rose-500/10';
                } else if (lastRun?.error_message?.toLowerCase().includes('rate limit')) {
                  status = 'Rate Limited';
                  statusColor = 'text-amber-400 bg-amber-500/10';
                } else if (lastRun && lastRun.articles_fetched === 0) {
                  status = 'No Results';
                  statusColor = 'text-foreground-secondary bg-surface-elevated';
                } else if (lastRun && lastRun.articles_fetched > 0 && lastRun.articles_inserted === 0) {
                  status = 'Rejected by Scoring';
                  statusColor = 'text-amber-400 bg-amber-500/10';
                }
                
                return (
                  <tr key={provider.id} className="transition-colors hover:bg-surface-elevated/50">
                    <td className="px-6 py-4 font-medium text-foreground">{provider.label}</td>
                    <td className="px-6 py-4">{provider.enabled ? 'Yes' : 'No'}</td>
                    <td className="px-6 py-4">{provider.requiresApiKey ? (provider.hasApiKey ? 'Yes' : 'No') : 'N/A'}</td>
                    <td className="px-6 py-4">{provider.productionAllowed ? 'Yes' : 'No'}</td>
                    <td className="px-6 py-4">
                      <span className={`whitespace-nowrap rounded px-2 py-1 text-xs font-bold ${statusColor}`}>{status}</span>
                    </td>
                    <td className="px-6 py-4 font-mono">{fetched}</td>
                    <td className="px-6 py-4 font-mono">{inserted}</td>
                    <td className="px-6 py-4 font-mono">{rejected}</td>
                    <td className="px-6 py-4 font-mono">{errorCount}</td>
                    <td className="px-6 py-4 text-xs text-rose-400 truncate max-w-xs" title={provider.productionBlockReason || lastRun?.error_message || ''}>
                      {provider.productionBlockReason || lastRun?.error_message || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pipeline Funnel Explainer */}
      <div className="mb-8 bg-surface border border-border-subtle rounded-xl p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-foreground-muted mb-3">Pipeline Funnel (Last 50 Runs)</h2>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between border-b border-border-subtle pb-2">
            <span className="text-foreground">Raw Fetched:</span>
            <strong className="text-signal-cyan">{runs.reduce((acc, h) => acc + h.articles_fetched, 0)}</strong>
          </div>
          <div className="flex justify-between border-b border-border-subtle py-2">
            <span className="text-foreground">Normalized:</span>
            <strong className="text-foreground">{runs.reduce((acc, h) => acc + (h.normalized_count ?? 0), 0)}</strong>
          </div>
          <div className="flex justify-between border-b border-border-subtle py-2">
            <span className="text-foreground">Duplicates Handled:</span>
            <strong className="text-foreground-secondary">{runs.reduce((acc, h) => acc + (h.duplicate_count ?? 0), 0)}</strong>
          </div>
          <div className="flex justify-between border-b border-border-subtle py-2">
            <span className="text-foreground">Developer Signals Routed:</span>
            <strong className="text-signal-cyan">{runs.reduce((acc, h) => acc + (h.developer_signals_routed ?? 0), 0)}</strong>
          </div>
          <div className="flex justify-between border-b border-border-subtle py-2">
            <span className="text-foreground">Publishable Articles Inserted:</span>
            <strong className="text-signal-green">{runs.reduce((acc, h) => acc + h.articles_inserted, 0)}</strong>
          </div>
          <div className="pt-2">
            <span className="text-foreground-muted text-xs font-bold uppercase tracking-wider mb-2 block">Rejections</span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className="text-foreground-secondary text-xs block">Low Relevance</span>
                <strong className="text-amber-400">{runs.reduce((acc, h) => acc + (h.rejected_low_relevance ?? 0), 0)}</strong>
              </div>
              <div>
                <span className="text-foreground-secondary text-xs block">Missing Source</span>
                <strong className="text-amber-400">{runs.reduce((acc, h) => acc + (h.rejected_missing_source ?? 0), 0)}</strong>
              </div>
              <div>
                <span className="text-foreground-secondary text-xs block">Truth Audit</span>
                <strong className="text-amber-400">{runs.reduce((acc, h) => acc + (h.rejected_truth_audit ?? 0), 0)}</strong>
              </div>
              <div>
                <span className="text-foreground-secondary text-xs block">Invalid/Missing Date</span>
                <strong className="text-amber-400">{runs.reduce((acc, h) => acc + (h.rejected_invalid_url ?? 0) + (h.rejected_missing_date ?? 0), 0)}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface border border-border-subtle rounded-xl overflow-hidden">
        <div className="border-b border-border-subtle px-6 py-4">
          <h2 className="text-lg font-bold text-foreground">Content Relevance QA</h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Shows whether each recent article is eligible for homepage rendering and why weaker stories are suppressed.
          </p>
        </div>
        <div className="overflow-x-auto border-b border-border-subtle">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-elevated text-xs uppercase tracking-wider text-foreground-muted">
              <tr>
                <th className="px-6 py-4 font-bold">Headline</th>
                <th className="px-6 py-4 font-bold">Source</th>
                <th className="px-6 py-4 font-bold">Category</th>
                <th className="px-6 py-4 font-bold">AI Relevance</th>
                <th className="px-6 py-4 font-bold">Signal</th>
                <th className="px-6 py-4 font-bold">Confidence</th>
                <th className="px-6 py-4 font-bold">Verification</th>
                <th className="px-6 py-4 font-bold">Origin</th>
                <th className="px-6 py-4 font-bold">Homepage</th>
                <th className="px-6 py-4 font-bold">Reason If Hidden</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {articleQaRows.map((article) => {
                const decision = canRenderOnHomepage(article);

                return (
                  <tr key={article.id} className="transition-colors hover:bg-surface-elevated/50">
                    <td className="max-w-sm px-6 py-4 font-medium text-foreground">{article.title}</td>
                    <td className="px-6 py-4 text-foreground-secondary">{article.sourceName}</td>
                    <td className="px-6 py-4 text-xs uppercase tracking-wider text-signal-cyan">{article.category}</td>
                    <td className="px-6 py-4 font-mono">{article.aiRelevanceScore}</td>
                    <td className="px-6 py-4 font-mono">{article.signalScore}</td>
                    <td className="px-6 py-4 font-mono">{article.confidenceScore}</td>
                    <td className="px-6 py-4 text-xs text-foreground-secondary">{article.verificationStatus || 'unverified'}</td>
                    <td className="px-6 py-4 text-xs text-foreground-secondary">{article.contentOrigin}</td>
                    <td className="px-6 py-4">
                      <span className={`rounded px-2 py-1 text-xs font-bold ${decision.canRender ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {decision.canRender ? 'Rendered' : 'Hidden'}
                      </span>
                    </td>
                    <td className="max-w-md px-6 py-4 text-xs leading-5 text-foreground-muted">
                      {decision.canRender ? '-' : decision.reason}
                    </td>
                  </tr>
                );
              })}
              {articleQaRows.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-6 py-8 text-center text-foreground-muted italic">
                    No article QA rows found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto">
          <div className="border-b border-border-subtle px-6 py-4">
            <h2 className="text-lg font-bold text-foreground">Fetch Run Logs</h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-elevated text-foreground-muted text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">Time</th>
                <th className="px-4 py-3 font-bold">Provider</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Fetched</th>
                <th className="px-4 py-3 font-bold">Normalized</th>
                <th className="px-4 py-3 font-bold">Dupes</th>
                <th className="px-4 py-3 font-bold text-signal-green">Inserted</th>
                <th className="px-4 py-3 font-bold">Updated</th>
                <th className="px-4 py-3 font-bold text-amber-400">Low Rel.</th>
                <th className="px-4 py-3 font-bold max-w-xs">Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {runs.map((run) => {
                const isError = run.status === 'error';
                const isPartial = run.status === 'partial';

                return (
                  <tr key={run.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="px-4 py-3 text-foreground-secondary text-xs whitespace-nowrap">
                      {new Date(run.started_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      <span className="flex items-center gap-2"><Database className="w-3 h-3 text-signal-cyan" /><span className="uppercase text-xs">{run.provider}</span></span>
                    </td>
                    <td className="px-4 py-3">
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
                          <CheckCircle className="w-3 h-3" /> OK
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{run.articles_fetched}</td>
                    <td className="px-4 py-3 font-mono text-xs">{run.normalized_count ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground-secondary">{run.duplicate_count ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-signal-green font-bold">{run.articles_inserted}</td>
                    <td className="px-4 py-3 font-mono text-xs text-signal-cyan">{run.articles_updated}</td>
                    <td className="px-4 py-3 font-mono text-xs text-amber-400">{run.rejected_low_relevance ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-amber-500 max-w-xs truncate" title={run.error_message || ''}>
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
