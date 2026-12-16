/**
 * Client-safe runtime environment inspection and privacy-preserving error
 * telemetry utilities. Never logs or transmits credentials, tokens, or PII.
 */

export interface EnvironmentDiagnostic {
  isSupabaseReady: boolean;
  routingProvider: string;
  warnings: string[];
}

const SENSITIVE_KEY_PATTERN = /(secret|service_role|private_key|password|token)/i;
const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const JWT_PATTERN = /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/g;

export function sanitizeTelemetryMessage(raw: string): string {
  return raw
    .replace(JWT_PATTERN, "[REDACTED_TOKEN]")
    .replace(EMAIL_PATTERN, "[REDACTED_EMAIL]");
}

export function validateFrontendEnvironment(
  env: Record<string, string | boolean | undefined> = import.meta.env
): EnvironmentDiagnostic {
  const warnings: string[] = [];

  for (const key of Object.keys(env)) {
    if (key.startsWith("VITE_") && SENSITIVE_KEY_PATTERN.test(key)) {
      warnings.push(
        `Potentially sensitive environment key "${key}" detected in VITE_ client namespace.`
      );
    }
  }

  const supabaseUrl = String(env.VITE_SUPABASE_URL ?? "").trim();
  const supabaseKey = String(
    env.VITE_SUPABASE_ANON_KEY ?? env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ""
  ).trim();
  const routingProvider = String(env.VITE_ROUTING_PROVIDER ?? "none").trim() || "none";

  const isSupabaseReady =
    Boolean(supabaseUrl) &&
    Boolean(supabaseKey) &&
    supabaseUrl !== "https://your-project-id.supabase.co" &&
    supabaseKey !== "your-public-anon-key";

  if (!isSupabaseReady) {
    warnings.push(
      "Supabase environment variables are missing or still set to placeholders."
    );
  }

  if (
    routingProvider === "openrouteservice" &&
    !String(env.VITE_ORS_API_KEY ?? "").trim()
  ) {
    warnings.push(
      "VITE_ROUTING_PROVIDER=openrouteservice requires VITE_ORS_API_KEY."
    );
  }

  if (
    routingProvider === "osrm" &&
    !String(env.VITE_ROUTING_BASE_URL ?? "").trim()
  ) {
    warnings.push(
      "VITE_ROUTING_PROVIDER=osrm requires VITE_ROUTING_BASE_URL."
    );
  }

  return {
    isSupabaseReady,
    routingProvider,
    warnings,
  };
}

export function reportClientError(
  error: unknown,
  context: { scope: string; route?: string }
): void {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Unknown application error";

  const safeMessage = sanitizeTelemetryMessage(rawMessage);

  if (import.meta.env.DEV) {
    console.error(`[TravelMate:${context.scope}]`, safeMessage);
  }
}

