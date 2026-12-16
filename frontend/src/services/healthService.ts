import { getSupabaseClient, isSupabaseConfigured } from "@/integrations/supabase/client";

export interface DatabaseHealthResult {
  configured: boolean;
  connected: boolean;
  destinationCount: number | null;
  error: string | null;
}

/**
 * Verifies live connectivity to Supabase PostgreSQL by counting public destinations.
 * Never returns synthetic success when unconfigured or unreachable.
 */
export async function checkDatabaseHealth(): Promise<DatabaseHealthResult> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      destinationCount: null,
      error: "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env",
    };
  }

  try {
    const supabase = getSupabaseClient();
    const { count, error } = await supabase
      .from("destinations")
      .select("id", { count: "exact", head: true });

    if (error) {
      return {
        configured: true,
        connected: false,
        destinationCount: null,
        error: error.message,
      };
    }

    return {
      configured: true,
      connected: true,
      destinationCount: count ?? 0,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      destinationCount: null,
      error: err instanceof Error ? err.message : "Unknown database error",
    };
  }
}

