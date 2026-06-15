import { NextResponse } from 'next/server';
import { requireAdminUser } from '@/lib/admin/auth';
import { triggerIngestionAfterResponse } from '@/lib/data/triggerIngestion';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function POST() {
  try {
    await requireAdminUser();
    return NextResponse.json(triggerIngestionAfterResponse('admin-manual'), { status: 202 });
  } catch (error) {
    console.error('[Admin Ingest] Failed to queue ingestion:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to queue ingestion' },
      { status: 500 },
    );
  }
}
