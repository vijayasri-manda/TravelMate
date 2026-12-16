import { differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import type { TripStatus } from "@/types/database.types";
import type { EffectiveTripStatus } from "@/types/trip";

/**
 * Computes the effective trip status using the local calendar date (`yyyy-MM-dd`).
 *
 * Strategy:
 * - `'cancelled'` is stored in PostgreSQL and is sticky: automatic date-based
 *   rules never overwrite an explicit cancellation.
 * - Non-cancelled trips derive `'upcoming'`, `'ongoing'`, or `'completed'`
 *   deterministically at query/render time from `start_date` and `end_date`
 *   so statuses stay accurate even as calendar days pass without database writes.
 */
export function computeTripStatus(
  startDate: string,
  endDate: string,
  storedStatus?: TripStatus | string | null,
  referenceDate: Date = new Date()
): EffectiveTripStatus {
  if (storedStatus === "cancelled") {
    return "cancelled";
  }

  const todayIso = format(referenceDate, "yyyy-MM-dd");

  if (todayIso < startDate) {
    return "upcoming";
  }

  if (todayIso > endDate) {
    return "completed";
  }

  return "ongoing";
}

/**
 * Returns inclusive trip duration in calendar days (minimum 1).
 */
export function getTripDurationDays(startDate: string, endDate: string): number {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  if (!isValid(start) || !isValid(end)) {
    return 1;
  }
  return Math.max(1, differenceInCalendarDays(end, start) + 1);
}

