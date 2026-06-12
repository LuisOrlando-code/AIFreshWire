'use server';

import { revalidatePath } from 'next/cache';
import { runIngestionPipeline } from '@/lib/data/ingest';
import { requireAdminUser } from '@/lib/admin/auth';

export async function runIngestionAction() {
  await requireAdminUser();
  const result = await runIngestionPipeline();
  revalidatePath('/admin/source-health');
  revalidatePath('/');
  return result;
}
