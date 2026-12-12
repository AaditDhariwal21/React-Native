import { createClient, SupabaseClient } from '@supabase/supabase-js';

// EXPO_PUBLIC_* variables are inlined into the app bundle at build time.
// Only the PUBLISHABLE key belongs here — it is safe to ship because grants + RLS
// decide what it can do. Never put the secret/service-role key or DB password in the app.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// A readable message instead of a crash when .env is missing or incomplete.
export const supabaseConfigError: string | null =
  !supabaseUrl || !supabaseKey
    ? 'Supabase is not configured. Copy .env.example to .env, fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart Expo.'
    : null;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        // Public read-only catalogue: no login, so no session to store or refresh.
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    : null;
