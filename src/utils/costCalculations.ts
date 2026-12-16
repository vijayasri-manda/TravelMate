import type {
  GeneratedItineraryDay,
  ItineraryActivity,
  ItineraryCostSummary,
} from "@/types/itinerary";

function toMinorUnits(amount: number | null | undefined): number {
  const n = Number(amount ?? 0);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round((n + Number.EPSILON) * 100);
}

function fromMinorUnits(cents: number): number {
  return Math.round(cents) / 100;
}

/**
 * Sums estimated activity costs using integer minor units to prevent
 * floating-point rounding drift.
 */
export function sumEstimatedCosts(activities: ItineraryActivity[]): number {
  const totalCents = activities.reduce(
    (sum, item) => sum + toMinorUnits(item.estimated_cost),
    0
  );
  return fromMinorUnits(totalCents);
}

export function calculateItineraryCostSummary(
  days: GeneratedItineraryDay[],
  allActivities: ItineraryActivity[]
): ItineraryCostSummary {
  const totalCents = allActivities.reduce(
    (sum, item) => sum + toMinorUnits(item.estimated_cost),
    0
  );
  const totalEstimatedCost = fromMinorUnits(totalCents);
  const totalActivities = allActivities.length;
  const averageActivityCost =
    totalActivities > 0
      ? fromMinorUnits(Math.round(totalCents / totalActivities))
      : 0;

  let mostExpensiveActivity: ItineraryActivity | null = null;
  for (const activity of allActivities) {
    if (
      !mostExpensiveActivity ||
      toMinorUnits(activity.estimated_cost) >
        toMinorUnits(mostExpensiveActivity.estimated_cost)
    ) {
      mostExpensiveActivity = activity;
    }
  }

  const dailyBreakdown = days.map((day) => ({
    dayNumber: day.dayNumber,
    date: day.date,
    totalCost: day.totalEstimatedCost,
    activityCount: day.activities.length,
  }));

  return {
    totalEstimatedCost,
    totalActivities,
    averageActivityCost,
    mostExpensiveActivity:
      mostExpensiveActivity && toMinorUnits(mostExpensiveActivity.estimated_cost) > 0
        ? mostExpensiveActivity
        : null,
    dailyBreakdown,
  };
}

