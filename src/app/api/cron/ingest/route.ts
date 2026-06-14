import { NextResponse } from 'next/server';
import { runIngestionPipeline } from '@/lib/data/ingest';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function isAuthorizedCron(request: Request) {
  const expectedSecret = process.env.CRON_SECRET || process.env.INGEST_SECRET;
  const authHeader = request.headers.get('authorization');

  if (expectedSecret && authHeader === `Bearer ${expectedSecret}`) {
    return true;
  }

  const userAgent = request.headers.get('user-agent') || '';
  return process.env.VERCEL_ENV === 'production' && userAgent.toLowerCase().includes('vercel-cron');
}

export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runIngestionPipeline();
    return NextResponse.json({
      success: true,
      source: 'vercel-cron',
      ...result,
    });
  } catch (error) {
    console.error('[Cron Ingest] Pipeline failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Cron ingestion failed' },
      { status: 500 },
    );
  }
}
