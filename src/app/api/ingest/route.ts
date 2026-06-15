import { NextResponse } from 'next/server';
import { triggerIngestionAfterResponse } from '@/lib/data/triggerIngestion';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function isAuthorized(request: Request) {
  const authHeader = request.headers.get('authorization');
  const expectedSecret = process.env.CRON_SECRET || process.env.INGEST_SECRET;

  if (!expectedSecret) {
    console.warn('CRON_SECRET or INGEST_SECRET is not configured. Failing securely.');
    return false;
  }

  return authHeader === `Bearer ${expectedSecret}`;
}

async function handleIngest(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      ...triggerIngestionAfterResponse('api'),
    }, { status: 202 });
  } catch (error: unknown) {
    console.error('Ingestion endpoint error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handleIngest(request);
}

export async function POST(request: Request) {
  return handleIngest(request);
}
