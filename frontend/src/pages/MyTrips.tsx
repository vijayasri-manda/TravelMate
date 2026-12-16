import { ChevronLeft, ChevronRight, Compass, Luggage, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { TripFilters } from "@/components/trips/TripFilters";
import { TripGrid } from "@/components/trips/TripGrid";
import { TripList } from "@/components/trips/TripList";
import { TripSummary } from "@/components/trips/TripSummary";
import { Button } from "@/components/ui/button";
import { useTrips } from "@/hooks/useTrips";
import type { TripFiltersState, TripWithRelations } from "@/types/trip";
import { mapAuthError } from "@/utils/errorMapper";
import { calculateTripStats } from "@/utils/tripHelpers";

const TRIPS_PAGE_SIZE = 9;

export function MyTripsPage() {
  const {
    trips,
    isLoading,
    error,
    refetch,
    cancelTrip,
    isCancellingTrip,
    deleteTrip,
    isDeletingTrip,
  } = useTrips();

  const [filters, setFilters] = useState<TripFiltersState>({
    search: "",
    status: "all",
    sortBy: "created_desc",
    viewMode: "grid",
  });
  const [page, setPage] = useState(1);

  const [tripToCancel, setTripToCancel] = useState<TripWithRelations | null>(null);
  const [tripToDelete, setTripToDelete] = useState<TripWithRelations | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const stats = useMemo(() => calculateTripStats(trips), [trips]);

  const filteredTrips = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const matched = trips.filter((trip) => {
      if (filters.status !== "all" && trip.effectiveStatus !== filters.status) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        trip.trip_name,
        trip.starting_location,
        trip.destination?.name,
        trip.destination?.country,
        trip.destination?.city,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    return [...matched].sort((a, b) => {
      if (filters.sortBy === "departure_asc") {
        return a.start_date.localeCompare(b.start_date);
      }
      if (filters.sortBy === "departure_desc") {
        return b.start_date.localeCompare(a.start_date);
      }
      return b.created_at.localeCompare(a.created_at);
    });
  }, [trips, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTrips.length / TRIPS_PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedTrips = filteredTrips.slice(
    (safePage - 1) * TRIPS_PAGE_SIZE,
    safePage * TRIPS_PAGE_SIZE
  );

  const handleFilterChange = (patch: Partial<TripFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    if (patch.search !== undefined || patch.status !== undefined || patch.sortBy !== undefined) {
      setPage(1);
    }
  };

  const handleCopyLink = async (tripId: string) => {
    const url = `${window.location.origin}/trips/${tripId}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast({
        type: "success",
        message:
          "Trip link copied! Only you and authorized trip members can view this private trip.",
      });
    } catch {
      setToast({
        type: "error",
        message: "Unable to access clipboard. Copy the trip URL from your browser address bar.",
      });
    }
  };

  const handleConfirmCancel = async () => {
    if (!tripToCancel) return;
    try {
      await cancelTrip(tripToCancel.id);
      setToast({
        type: "success",
        message: `"${tripToCancel.trip_name}" has been marked as cancelled. Trip history is preserved.`,
      });
      setTripToCancel(null);
    } catch (err) {
      setToast({ type: "error", message: mapAuthError(err) });
    }
  };

  const handleConfirmDelete = async () => {
    if (!tripToDelete) return;
    try {
      await deleteTrip(tripToDelete.id);
      setToast({
        type: "success",
        message: `"${tripToDelete.trip_name}" and its linked records were permanently deleted.`,
      });
      setTripToDelete(null);
    } catch (err) {
      setToast({ type: "error", message: mapAuthError(err) });
    }
  };

  return (
    <div className="container space-y-8 py-10 md:py-12">
      <SectionHeader
        title="My Trips"
        description="Organize your journeys, manage your plans, and make every trip memorable."
        actions={
          <Button variant="accent" asChild>
            <Link to="/trips/create">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create New Trip
            </Link>
          </Button>
        }
      />

      {toast && (
        <ErrorMessage
          variant={toast.type}
          message={toast.message}
        />
      )}

      {isLoading ? (
        <LoadingSpinner label="Loading your trips..." />
      ) : error ? (
        <ErrorState
          title="Unable to load trips"
          message={mapAuthError(error)}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <TripSummary stats={stats} />

          <TripFilters filters={filters} onChange={handleFilterChange} />

          {trips.length === 0 ? (
            <EmptyState
              icon={Luggage}
              title="You haven't planned any trips yet"
              description="Start by choosing a destination and setting your travel dates, budget, and preferences."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button variant="accent" asChild>
                    <Link to="/trips/create">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Create New Trip
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/explore">
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      Explore Destinations
                    </Link>
                  </Button>
                </div>
              }
            />
          ) : filteredTrips.length === 0 ? (
            <EmptyState
              icon={Luggage}
              title="No matching trips"
              description="Try clearing your search term or switching to the All Trips tab."
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    handleFilterChange({ search: "", status: "all" })
                  }
                >
                  Show All Trips
                </Button>
              }
            />
          ) : (
            <>
              {filters.viewMode === "grid" ? (
                <TripGrid
                  trips={paginatedTrips}
                  onCancelRequest={setTripToCancel}
                  onDeleteRequest={setTripToDelete}
                  onCopyLink={(id) => void handleCopyLink(id)}
                />
              ) : (
                <TripList
                  trips={paginatedTrips}
                  onCancelRequest={setTripToCancel}
                  onDeleteRequest={setTripToDelete}
                  onCopyLink={(id) => void handleCopyLink(id)}
                />
              )}

              {filteredTrips.length > TRIPS_PAGE_SIZE && (
                <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                  <span>
                    Page {safePage} of {totalPages} ({filteredTrips.length} trips)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(tripToCancel)}
        variant="warning"
        title="Cancel this trip?"
        description={`"${tripToCancel?.trip_name ?? ""}" will be marked as cancelled. All itinerary items, expenses, and photos will be preserved in your trip history.`}
        confirmLabel="Cancel Trip"
        cancelLabel="Keep Trip Active"
        isPending={isCancellingTrip}
        onCancel={() => setTripToCancel(null)}
        onConfirm={() => void handleConfirmCancel()}
      />

      <ConfirmDialog
        open={Boolean(tripToDelete)}
        variant="destructive"
        title="Permanently delete trip?"
        description={`Deleting "${tripToDelete?.trip_name ?? ""}" is irreversible and will permanently remove its member links, itinerary activities, expenses, and travel photos.`}
        confirmLabel="Delete Permanently"
        cancelLabel="Keep Trip"
        isPending={isDeletingTrip}
        onCancel={() => setTripToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

