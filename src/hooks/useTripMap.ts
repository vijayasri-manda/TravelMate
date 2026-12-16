import { useMemo } from "react";
import { useItinerary } from "@/hooks/useItinerary";
import { useItineraryDays } from "@/hooks/useItineraryDays";
import { useTripDetails } from "@/hooks/useTripDetails";
import type { MapMarkerItem } from "@/types/map";
import type { RouteStop } from "@/types/route";
import { isValidCoordinatePair } from "@/utils/coordinateValidation";
import { formatActivityTimeRange } from "@/utils/itineraryHelpers";
import { mapActivityCategoryToMarkerType } from "@/utils/mapHelpers";

export function useTripMap(
  tripId: string | undefined,
  selectedDate: string | "all" = "all"
) {
  const {
    trip,
    isLoading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useTripDetails(tripId);

  const itineraryQuery = useItinerary(tripId);
  const activities = itineraryQuery.data ?? [];
  const { days } = useItineraryDays(trip, activities);

  const mapData = useMemo(() => {
    const markers: MapMarkerItem[] = [];
    const routeStops: RouteStop[] = [];
    let missingActivityCoordsCount = 0;

    if (!trip) {
      return {
        markers,
        routeStops,
        missingActivityCoordsCount,
        destinationCoords: null as { latitude: number; longitude: number } | null,
      };
    }

    let destinationCoords: { latitude: number; longitude: number } | null =
      null;

    // 1. Starting location marker when coordinates are saved
    if (isValidCoordinatePair(trip.start_latitude, trip.start_longitude)) {
      const startMarker: MapMarkerItem = {
        id: `start-${trip.id}`,
        type: "starting_location",
        title: trip.starting_location,
        subtitle: "Trip Starting Location",
        latitude: trip.start_latitude!,
        longitude: trip.start_longitude!,
      };
      markers.push(startMarker);
      routeStops.push({
        id: startMarker.id,
        label: `Start: ${trip.starting_location}`,
        latitude: startMarker.latitude,
        longitude: startMarker.longitude,
      });
    }

    // 2. Itinerary activity markers (filtered by day or all days)
    const relevantDays =
      selectedDate === "all"
        ? days
        : days.filter((d) => d.date === selectedDate);

    let stopNumber = 1;
    for (const day of relevantDays) {
      for (const act of day.activities) {
        if (!isValidCoordinatePair(act.latitude, act.longitude)) {
          missingActivityCoordsCount += 1;
          continue;
        }

        const markerType = mapActivityCategoryToMarkerType(act.category);
        const timeRange = formatActivityTimeRange(act.start_time, act.end_time);

        markers.push({
          id: act.id,
          activityId: act.id,
          type: markerType,
          title: act.activity_name,
          subtitle: act.location_name || `Day ${day.dayNumber}`,
          description: act.activity_description ?? undefined,
          latitude: act.latitude!,
          longitude: act.longitude!,
          orderNumber: stopNumber,
          category: act.category,
          date: act.activity_date,
          timeRange,
          estimatedCost: act.estimated_cost,
          currency: trip.currency,
        });

        routeStops.push({
          id: act.id,
          label: `${stopNumber}. ${act.activity_name}`,
          latitude: act.latitude!,
          longitude: act.longitude!,
          orderNumber: stopNumber,
        });

        stopNumber += 1;
      }
    }

    // 3. Trip destination marker
    if (
      trip.destination &&
      isValidCoordinatePair(
        trip.destination.latitude,
        trip.destination.longitude
      )
    ) {
      destinationCoords = {
        latitude: trip.destination.latitude,
        longitude: trip.destination.longitude,
      };
      markers.push({
        id: `dest-${trip.destination.id}`,
        destinationId: trip.destination.id,
        type: "destination",
        title: trip.destination.name,
        subtitle: `${trip.destination.city ? `${trip.destination.city}, ` : ""}${trip.destination.country}`,
        category: trip.destination.category,
        dailyBudget: trip.destination.estimated_daily_budget,
        imageUrl: trip.destination.image_url,
        latitude: trip.destination.latitude,
        longitude: trip.destination.longitude,
      });

      routeStops.push({
        id: `dest-${trip.destination.id}`,
        label: `Destination: ${trip.destination.name}`,
        latitude: trip.destination.latitude,
        longitude: trip.destination.longitude,
      });
    }

    return {
      markers,
      routeStops,
      missingActivityCoordsCount,
      destinationCoords,
    };
  }, [trip, days, selectedDate]);

  return {
    trip,
    days,
    activities,
    ...mapData,
    isLoading: tripLoading || itineraryQuery.isLoading,
    error: tripError ?? itineraryQuery.error,
    refetch: () => {
      void refetchTrip();
      void itineraryQuery.refetch();
    },
  };
}

