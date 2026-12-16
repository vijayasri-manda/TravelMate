import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  ""
);

const PLACEHOLDER_URL = "https://your-project-id.supabase.co";
const PLACEHOLDER_KEY = "your-public-anon-key";

export function isSupabaseConfigured(
  url: string = supabaseUrl,
  anonKey: string = supabaseAnonKey
): boolean {
  if (!url || !anonKey) return false;
  if (url === PLACEHOLDER_URL || anonKey === PLACEHOLDER_KEY) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

let cachedClient: SupabaseClient<Database> | null = null;

/**
 * Returns the singleton typed Supabase browser client.
 * Supports both legacy `VITE_SUPABASE_ANON_KEY` and Supabase `sb_publishable_*`
 * keys (`VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY`).
 */
export function getSupabaseClient(): SupabaseClient<Database> {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase is not configured. Copy .env.example to .env and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY)."
    );
  }

  if (!cachedClient) {
    cachedClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return cachedClient;
}
