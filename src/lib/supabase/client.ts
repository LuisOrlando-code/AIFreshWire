import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database';

// Used for ingestion and background tasks where RLS needs to be bypassed.
export const supabaseAdmin = createClient<Database>(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'mock_key'
);

// Used for client-side or server components reading data (respects RLS).
export const supabasePublic = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || 'https://mock.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || 'mock_key'
);
