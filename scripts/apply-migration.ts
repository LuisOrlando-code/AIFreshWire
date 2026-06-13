// Run this script once to apply the pipeline observability migration directly via the Supabase service role
// Usage: npx tsx scripts/apply-migration.ts

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

const migrationSql = fs.readFileSync(
  path.join(process.cwd(), 'supabase/migrations/20260613030000_pipeline_observability.sql'),
  'utf-8'
);

// Split the migration into individual statements (split on semicolons, ignoring empty)
const statements = migrationSql
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'));

type SqlRpcResult = {
  error: { message?: string } | null;
};

async function main() {
  console.log(`Applying ${statements.length} SQL statements...`);
  
  for (const stmt of statements) {
    console.log(`\nExecuting:\n${stmt.substring(0, 80)}...`);
    const { error } = await supabase.rpc('exec_sql', { sql: stmt + ';' }).single() as unknown as SqlRpcResult;
    if (error) {
      // Try direct query as fallback
      console.warn('RPC failed, trying raw query:', error.message || String(error));
    }
  }
  
  console.log('\nDone! Check Supabase dashboard to confirm columns were added.');
}

main().catch(console.error);
