import { CalendarClock, Luggage, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { TripStatusBadge } from "@/components/trips/TripStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTrips } from "@/hooks/useTrips";
import { mapAuthError } from "@/utils/errorMapper";
import { formatTripDateRange } from "@/utils/tripHelpers";

export function ItineraryIndexPage() {
  const { trips, isLoading, error, refetch } = useTrips();

  return (
    <div className="container space-y-6 py-10 md:py-12">
      <SectionHeader
        title="Day-wise Itineraries"
        description="Select a trip to build, edit, reorder, or print its day-by-day activity schedule."
        actions={
          <Button variant="accent" size="sm" asChild>
            <Link to="/trips/create">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create New Trip
            </Link>
          </Button>
        }
      />

      {isLoading ? (
        <LoadingSpinner label="Loading your trips..." />
      ) : error ? (
        <ErrorState
          title="Unable to load trips"
          message={mapAuthError(error)}
          onRetry={() => void refetch()}
        />
      ) : trips.length === 0 ? (
        <EmptyState
          icon={Luggage}
          title="No trips yet"
          description="Create a trip first, then build a structured day-by-day itinerary for every day of your journey."
          action={
            <Button variant="accent" asChild>
              <Link to="/trips/create">Create Your First Trip</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <Card key={trip.id} className="flex flex-col justify-between">
              <CardContent className="space-y-4 p-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <TripStatusBadge status={trip.effectiveStatus} />
                    <span className="text-xs text-muted-foreground">
                      {trip.destination?.country ?? ""}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold">
                    {trip.trip_name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {trip.destination?.name ?? "Destination"} &bull;{" "}
                    {formatTripDateRange(trip.start_date, trip.end_date)}
                  </p>
                </div>

                <Button variant="default" size="sm" className="w-full" asChild>
                  <Link to={`/trips/${trip.id}/itinerary`}>
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    Open Itinerary Planner
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

