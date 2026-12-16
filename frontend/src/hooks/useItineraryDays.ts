import { useMemo } from "react";
import type { ItineraryActivity } from "@/types/itinerary";
import type { TripWithRelations } from "@/types/trip";
import { calculateItineraryCostSummary } from "@/utils/costCalculations";
import { generateTripDays } from "@/utils/itineraryHelpers";

export function useItineraryDays(
  trip: TripWithRelations | null,
  activities: ItineraryActivity[]
) {
  return useMemo(() => {
    if (!trip) {
      return {
        days: [],
        outOfRangeActivities: [],
        costSummary: calculateItineraryCostSummary([], []),
      };
    }

    const { days, outOfRangeActivities } = generateTripDays(
      trip.start_date,
      trip.end_date,
      activities
    );

    const costSummary = calculateItineraryCostSummary(days, activities);

    return {
      days,
      outOfRangeActivities,
      costSummary,
    };
  }, [trip, activities]);
}

