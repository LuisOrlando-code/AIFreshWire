import { NextResponse } from 'next/server';
import { triggerIngestionAfterResponse } from '@/lib/data/triggerIngestion';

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

  return NextResponse.json(triggerIngestionAfterResponse('cron'), { status: 202 });
}
