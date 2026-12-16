import { reportClientError } from "@/utils/errorMonitoring";

/**
 * Maps raw Supabase Auth, PostgreSQL, Storage, and network errors into
 * user-friendly messages without leaking internal tokens, SQL details, or stack traces.
 */
export function mapAuthError(error: unknown): string {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : "An unexpected error occurred. Please try again.";

  reportClientError(rawMessage, { scope: "errorMapper" });

  const msg = rawMessage.toLowerCase();

  if (msg.includes("invalid login credentials")) {
    return "Incorrect email or password. Please check your credentials and try again.";
  }
  if (msg.includes("email not confirmed")) {
    return "Please verify your email address before signing in. Check your inbox or request a new verification link.";
  }
  if (
    msg.includes("user already registered") ||
    msg.includes("already been registered")
  ) {
    return "An account with this email address already exists. Try signing in instead.";
  }
  if (
    msg.includes("profiles_username") ||
    (msg.includes("duplicate key") && msg.includes("username"))
  ) {
    return "That username is already taken. Please choose another username.";
  }
  if (
    msg.includes("reviews_user_destination") ||
    (msg.includes("duplicate key") && msg.includes("reviews"))
  ) {
    return "You have already submitted a review for this destination. You can edit your existing review instead.";
  }
  if (
    msg.includes("favorites") &&
    msg.includes("duplicate key")
  ) {
    return "This destination is already saved in your favourites.";
  }
  if (
    msg.includes("password should be at least") ||
    msg.includes("weak password")
  ) {
    return "Your password is too weak. Use at least 8 characters with uppercase, lowercase, numbers, and symbols.";
  }
  if (
    msg.includes("expired") ||
    msg.includes("otp_expired") ||
    msg.includes("token has expired")
  ) {
    return "This verification or recovery link has expired. Please request a new one.";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return "Too many attempts. Please wait a minute before trying again.";
  }
  if (
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed")
  ) {
    return "Unable to reach the server. Check your internet connection and try again.";
  }
  if (msg.includes("supabase is not configured")) {
    return "Supabase environment variables are not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.";
  }
  if (msg.includes("row-level security") || msg.includes("permission denied")) {
    return "You do not have permission to perform this action.";
  }
  if (msg.includes("payload too large") || msg.includes("file size")) {
    return "The selected file exceeds the maximum allowed size.";
  }
  if (
    msg.includes("schema cache") ||
    msg.includes("could not find the function") ||
    msg.includes("could not find the table")
  ) {
    return "Required Supabase database migrations are not applied yet (or the API schema cache is stale). Run SQL migrations 001 through 013 in your Supabase SQL Editor and reload the schema cache.";
  }

  // Prevent exposing internal PostgreSQL schema details, JWTs, or stack traces
  if (
    msg.includes("relation \"") ||
    msg.includes("syntax error at or near") ||
    msg.includes("postgres") ||
    msg.includes("pgrst") ||
    msg.includes("jwt") ||
    rawMessage.includes("\n    at ")
  ) {
    return "A server request could not be completed. Please try again shortly.";
  }

  return rawMessage;
}
