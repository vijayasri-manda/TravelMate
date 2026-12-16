import { TripMapPage } from "@/pages/TripMap";

/**
 * Dedicated itinerary map route (`/trips/:id/itinerary/map`) reusing the
 * synchronized day-wise itinerary map, markers, and route planner.
 */
export function ItineraryMapPage() {
  return <TripMapPage />;
}

