import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
)?.trim();

function isValidSupabaseUrl(value: string | undefined): boolean {
  if (!value) return false;
  if (
    value.includes('your-project-ref') ||
    value.includes('YOUR_') ||
    value.includes('MY_')
  ) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidAnonKey(value: string | undefined): boolean {
  if (!value) return false;
  return (
    value.length >= 20 &&
    !value.includes('your-supabase-anon-key') &&
    !value.includes('YOUR_') &&
    !value.includes('MY_')
  );
}

let client: SupabaseClient | null = null;
if (isValidSupabaseUrl(supabaseUrl) && isValidAnonKey(supabaseAnonKey)) {
  try {
    client = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch {
    client = null;
  }
}

export const isSupabaseConfigured = client !== null;
export const supabase: SupabaseClient | null = client;
