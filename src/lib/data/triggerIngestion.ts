import { after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { runIngestionPipeline } from './ingest';

export type IngestionTriggerSource = 'admin-manual' | 'cron' | 'api';

export function triggerIngestionAfterResponse(source: IngestionTriggerSource) {
  const acceptedAt = new Date().toISOString();

  after(async () => {
    const startedAt = new Date().toISOString();
    console.log(`[Ingest:${source}] background run started`, { acceptedAt, startedAt });

    try {
      const result = await runIngestionPipeline();
      revalidatePath('/');
      revalidatePath('/latest');
      revalidatePath('/admin/source-health');
      console.log(`[Ingest:${source}] background run completed`, {
        fetched: result.fetched,
        inserted: result.inserted,
        updated: result.updated,
        duplicates: result.duplicates,
        errors: result.errors.length,
      });
    } catch (error) {
      console.error(`[Ingest:${source}] background run failed`, error);
    }
  });

  return {
    accepted: true,
    status: 'queued',
    source,
    acceptedAt,
    message: 'Ingestion accepted. The pipeline is running in the background.',
  };
}
