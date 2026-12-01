import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured =
  typeof SUPABASE_URL === 'string' &&
  SUPABASE_URL.startsWith('http') &&
  typeof SUPABASE_PUBLISHABLE_KEY === 'string' &&
  SUPABASE_PUBLISHABLE_KEY.length > 0;

// Safe fallback URL/key prevents runtime crash when deployed as a standalone static demo without .env
const SAFE_URL = isSupabaseConfigured ? SUPABASE_URL : 'https://demo-placeholder.supabase.co';
const SAFE_KEY = isSupabaseConfigured ? SUPABASE_PUBLISHABLE_KEY : 'demo-placeholder-key';

export const supabase = createClient<Database>(SAFE_URL, SAFE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
