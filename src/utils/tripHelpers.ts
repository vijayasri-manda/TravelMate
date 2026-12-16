import { format, isValid, parseISO } from "date-fns";
import type { Json } from "@/types/database.types";
import type {
  EffectiveTripStatus,
  TripPreferencesData,
  TripStatsSummary,
  TripWithRelations,
} from "@/types/trip";

/**
 * Rounds monetary values to 2 decimal places using integer minor units
 * before formatting to avoid floating-point display drift.
 */
export function roundCurrencyAmount(value: number): number {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function formatTripCurrency(
  amount: number | null | undefined,
  currency: string = "USD"
): string {
  const numeric = roundCurrencyAmount(Number(amount ?? 0));
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(numeric);
  } catch {
    return `${currency} ${numeric.toFixed(2)}`;
  }
}

export function formatTripDate(isoDate: string): string {
  const parsed = parseISO(isoDate);
  if (!isValid(parsed)) return isoDate;
  return format(parsed, "MMM d, yyyy");
}

export function formatTripDateRange(startDate: string, endDate: string): string {
  return `${formatTripDate(startDate)} – ${formatTripDate(endDate)}`;
}

export function parseTripPreferences(raw: Json | null | undefined): TripPreferencesData {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { tags: [], budgetNotes: "", specialRequirements: "" };
  }

  const record = raw as Record<string, unknown>;
  const tags = Array.isArray(record.tags)
    ? record.tags.filter((item): item is string => typeof item === "string")
    : [];
  const budgetNotes =
    typeof record.budgetNotes === "string" ? record.budgetNotes : "";
  const specialRequirements =
    typeof record.specialRequirements === "string"
      ? record.specialRequirements
      : "";

  return { tags, budgetNotes, specialRequirements };
}

export function calculateTripStats(
  trips: TripWithRelations[]
): TripStatsSummary {
  return trips.reduce<TripStatsSummary>(
    (acc, trip) => {
      acc.total += 1;
      acc[trip.effectiveStatus] += 1;
      return acc;
    },
    { total: 0, upcoming: 0, ongoing: 0, completed: 0, cancelled: 0 }
  );
}

export const TRIP_STATUS_LABELS: Record<EffectiveTripStatus, string> = {
  upcoming: "Upcoming",
  ongoing: "Ongoing",
  completed: "Completed",
  cancelled: "Cancelled",
};

