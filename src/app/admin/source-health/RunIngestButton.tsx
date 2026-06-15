'use client';

import { useState } from 'react';
import { Play, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

type RunState = 'idle' | 'running' | 'success' | 'error';

export function RunIngestButton() {
  const [state, setState] = useState<RunState>('idle');
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleRun = async () => {
    setState('running');
    setMessage('');

    try {
      const response = await fetch('/api/admin/ingest/run', { method: 'POST' });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Unable to queue ingestion');
      }

      setState('success');
      setMessage('Ingestion queued. Refresh in about 2 minutes for new run results.');
      router.refresh();
    } catch (err) {
      setState('error');
      setMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setTimeout(() => {
        setState('idle');
        setMessage('');
      }, 6000);
    }
  };

  const isRunning = state === 'running';

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleRun}
        disabled={isRunning}
        className="flex items-center gap-2 px-4 py-2 bg-signal-cyan text-background font-bold uppercase tracking-wider text-xs rounded hover:bg-signal-cyan/90 transition-colors disabled:opacity-50"
      >
        {isRunning
          ? <Loader2 className="w-4 h-4 animate-spin" />
          : state === 'success'
          ? <CheckCircle2 className="w-4 h-4" />
          : state === 'error'
          ? <XCircle className="w-4 h-4" />
          : <Play className="w-4 h-4" />}
        {isRunning ? 'Queueing...' : 'Run Ingestion Now'}
      </button>
      {message && (
        <p className={`text-xs ${state === 'error' ? 'text-amber-400' : 'text-emerald-400'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
