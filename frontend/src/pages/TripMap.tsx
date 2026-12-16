import {
  ArrowLeft,
  CalendarClock,
  Lock,
  MapPin,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ActivityForm } from "@/components/itinerary/ActivityForm";
import { MapControls } from "@/components/maps/MapControls";
import { MapLegend } from "@/components/maps/MapLegend";
import { NearbyAttractionsPanel } from "@/components/maps/NearbyAttractionsPanel";
import { PlaceGeocoderInput } from "@/components/maps/PlaceGeocoderInput";
import { TravelMap } from "@/components/maps/TravelMap";
import { RouteInstructions } from "@/components/routes/RouteInstructions";
import { RouteSelector } from "@/components/routes/RouteSelector";
import { RouteSummary } from "@/components/routes/RouteSummary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useActivityMutations } from "@/hooks/useActivityMutations";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useRoute } from "@/hooks/useRoute";
import { useTripMap } from "@/hooks/useTripMap";
import { getSupabaseClient } from "@/integrations/supabase/client";
import type { ActivityUpsertInput } from "@/types/itinerary";
import type {
  GeocodingCandidate,
  MapMarkerItem,
  NearbyAttractionItem,
} from "@/types/map";
import { mapAuthError } from "@/utils/errorMapper";

export function TripMapPage() {
  const { id: tripId } = useParams<{ id: string }>();
  const [selectedDate, setSelectedDate] = useState<string | "all">("all");
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [centerOnUserTrigger, setCenterOnUserTrigger] = useState(0);
  const [nearbyPins, setNearbyPins] = useState<MapMarkerItem[]>([]);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [activityDraft, setActivityDraft] =
    useState<NearbyAttractionItem | null>(null);

  const {
    trip,
    days,
    activities,
    markers: baseMarkers,
    routeStops,
    missingActivityCoordsCount,
    destinationCoords,
    isLoading,
    error,
    refetch,
  } = useTripMap(tripId, selectedDate);

  const { createActivity, reorderDayActivities } = useActivityMutations(tripId);
  const {
    position: userPosition,
    locating,
    error: geoError,
    locateMe,
    clearLocation,
  } = useGeolocation();

  const {
    capabilities,
    routeResult,
    isCalculating,
    calculate,
    proposedOrder,
    isOptimizing,
    optimizationError,
    proposeOptimization,
    clearProposedOrder,
    clearRoute,
  } = useRoute();

  useEffect(() => {
    if (userPosition) {
      setCenterOnUserTrigger((n) => n + 1);
    }
  }, [userPosition]);

  const combinedMarkers = useMemo(
    () => [...baseMarkers, ...nearbyPins],
    [baseMarkers, nearbyPins]
  );

  const selectedMarker = useMemo(
    () => combinedMarkers.find((m) => m.id === selectedMarkerId) ?? null,
    [combinedMarkers, selectedMarkerId]
  );

  if (isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading your trip map..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-12">
        <ErrorState
          title="Unable to load trip map"
          message={mapAuthError(error)}
          onRetry={refetch}
        />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={Lock}
            title="Trip map unavailable or access restricted"
            description="This private trip map is accessible only to the trip owner and authorized members."
            action={
              <Button asChild>
                <Link to="/my-trips">Back to My Trips</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const isOwner = trip.userRole === "owner";
  const canEdit = trip.userRole === "owner" || trip.userRole === "editor";

  const nearbyCenter = selectedMarker
    ? {
        label: selectedMarker.title,
        lat: selectedMarker.latitude,
        lng: selectedMarker.longitude,
      }
    : destinationCoords
      ? {
          label: trip.destination?.name ?? "Trip Destination",
          lat: destinationCoords.latitude,
          lng: destinationCoords.longitude,
        }
      : userPosition
        ? {
            label: "Your Current Location",
            lat: userPosition.latitude,
            lng: userPosition.longitude,
          }
        : { label: "", lat: null, lng: null };

  const handlePinNearby = (item: NearbyAttractionItem) => {
    const marker: MapMarkerItem = {
      id: `nearby-${item.id}`,
      type: "attraction",
      title: item.name,
      subtitle: `${item.categoryLabel} (${item.distanceMeters} m)`,
      description: `Source: ${item.sourceAttribution}`,
      latitude: item.latitude,
      longitude: item.longitude,
      category: item.categoryLabel,
    };

    setNearbyPins((prev) =>
      prev.some((m) => m.id === marker.id) ? prev : [...prev, marker]
    );
    setSelectedMarkerId(marker.id);
  };

  const handleSaveStartCoords = async (candidate: GeocodingCandidate) => {
    try {
      const supabase = getSupabaseClient();
      const { error: updateErr } = await supabase
        .from("trips")
        .update({
          start_latitude: candidate.latitude,
          start_longitude: candidate.longitude,
        })
        .eq("id", trip.id)
        .eq("user_id", trip.user_id);

      if (updateErr) throw updateErr;
      setBanner({
        type: "success",
        message: `Saved starting coordinates for "${trip.starting_location}" (${candidate.latitude.toFixed(4)}, ${candidate.longitude.toFixed(4)}).`,
      });
      refetch();
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
    }
  };

  const handleApplyProposedOrder = async (orderedStopIds: string[]) => {
    if (selectedDate === "all") return;
    const dayActivityIds = new Set(
      activities
        .filter((a) => a.activity_date === selectedDate)
        .map((a) => a.id)
    );
    const filteredOrder = orderedStopIds.filter((id) => dayActivityIds.has(id));
    if (filteredOrder.length < 2) return;

    try {
      await reorderDayActivities({
        activityDate: selectedDate,
        orderedIds: filteredOrder,
      });
      clearProposedOrder();
      setBanner({
        type: "success",
        message: "Applied optimized stop sequence to this day's itinerary.",
      });
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
    }
  };

  const handleSaveDraftActivity = async (input: ActivityUpsertInput) => {
    await createActivity(input);
    setBanner({
      type: "success",
      message: `Added "${input.activity_name}" with verified coordinates to your itinerary.`,
    });
  };

  return (
    <div className="container space-y-6 py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to={`/trips/${trip.id}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Trip Overview
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/trips/${trip.id}/itinerary`}>
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              Day-wise Itinerary
            </Link>
          </Button>
        </div>

        <MapControls
          onFitAll={() => setFitTrigger((n) => n + 1)}
          onLocateMe={locateMe}
          onClearLocation={clearLocation}
          hasUserLocation={Boolean(userPosition)}
          locating={locating}
          hasMarkers={combinedMarkers.length > 0}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{trip.trip_name}</Badge>
          {!canEdit && <Badge variant="outline">Viewer (Read-only)</Badge>}
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Your Trip Map
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Visualize your destination, starting location, day-wise activities,
          multi-stop routes, and nearby attractions.
        </p>
      </div>

      {banner && <ErrorMessage variant={banner.type} message={banner.message} />}
      <ErrorMessage message={geoError} />

      {missingActivityCoordsCount > 0 && (
        <ErrorMessage
          variant="info"
          message={`${missingActivityCoordsCount} itinerary activit${missingActivityCoordsCount === 1 ? "y has" : "ies have"} no coordinates yet. Edit them in your Itinerary to display them on the map.`}
        />
      )}

      {/* Day Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedDate("all");
            clearRoute();
          }}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            selectedDate === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          All Trip Locations
        </button>

        {days.map((day) => (
          <button
            key={day.date}
            type="button"
            onClick={() => {
              setSelectedDate(day.date);
              clearRoute();
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedDate === day.date
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Day {day.dayNumber} ({day.activities.length})
          </button>
        ))}
      </div>

      {/* Main Map + Synchronized Stops Sidebar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <TravelMap
            markers={combinedMarkers}
            selectedMarkerId={selectedMarkerId}
            onSelectMarker={(m) => setSelectedMarkerId(m.id)}
            userPosition={userPosition}
            routeResult={routeResult}
            fitTrigger={fitTrigger}
            centerOnUserTrigger={centerOnUserTrigger}
            tripIdForActivityLinks={trip.id}
          />
          <MapLegend
            types={[
              "starting_location",
              "destination",
              "accommodation",
              "activity",
              "restaurant",
              "attraction",
              ...(userPosition ? (["user_location"] as const) : []),
            ]}
          />
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                Mappable Locations ({combinedMarkers.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-72 space-y-2 overflow-y-auto text-xs">
              {combinedMarkers.length === 0 ? (
                <p className="text-muted-foreground">
                  No locations with valid coordinates are present for this
                  selection.
                </p>
              ) : (
                combinedMarkers.map((marker) => (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={() => setSelectedMarkerId(marker.id)}
                    className={`flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors ${
                      selectedMarkerId === marker.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {marker.orderNumber !== undefined
                          ? `${marker.orderNumber}. `
                          : ""}
                        {marker.title}
                      </p>
                      {marker.subtitle && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {marker.subtitle}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                      {marker.type.replace("_", " ")}
                    </Badge>
                  </button>
                ))
              )}
            </CardContent>
          </Card>

          {isOwner && trip.start_latitude === null && (
            <PlaceGeocoderInput
              label={`Add Coordinates for Starting Location ("${trip.starting_location}")`}
              placeholder={`Search "${trip.starting_location}"...`}
              onSelectCandidate={(candidate) =>
                void handleSaveStartCoords(candidate)
              }
            />
          )}
        </div>
      </div>

      {/* Route Planning & Nearby Discovery */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <RouteSelector
            stops={routeStops}
            capabilities={capabilities}
            isCalculating={isCalculating}
            isOptimizing={isOptimizing}
            proposedOrder={proposedOrder}
            optimizationError={optimizationError}
            canApplyOrder={canEdit && selectedDate !== "all"}
            onCalculateRoute={(stops, mode) => void calculate(stops, mode)}
            onProposeOptimization={(stops, mode) =>
              void proposeOptimization(stops, mode)
            }
            onApplyProposedOrder={(ids) => void handleApplyProposedOrder(ids)}
            onDismissProposal={clearProposedOrder}
            onClearRoute={clearRoute}
            hasActiveRoute={Boolean(routeResult)}
          />

          <RouteSummary routeResult={routeResult} />
          <RouteInstructions instructions={routeResult?.instructions ?? []} />
        </div>

        <div className="lg:col-span-6">
          <NearbyAttractionsPanel
            centerLabel={nearbyCenter.label}
            centerLatitude={nearbyCenter.lat}
            centerLongitude={nearbyCenter.lng}
            canAddToItinerary={canEdit}
            onAddAttractionMarker={handlePinNearby}
            onAddToItinerary={(item) => setActivityDraft(item)}
          />
        </div>
      </div>

      {/* Add Nearby Attraction Directly to Itinerary */}
      {activityDraft && (
        <ActivityForm
          open={Boolean(activityDraft)}
          mode="create"
          tripId={trip.id}
          destinationId={trip.destination_id}
          tripStartDate={trip.start_date}
          tripEndDate={trip.end_date}
          currency={trip.currency}
          days={days}
          existingActivities={activities}
          initialDate={selectedDate !== "all" ? selectedDate : trip.start_date}
          initialActivity={{
            id: "",
            trip_id: trip.id,
            destination_id: trip.destination_id,
            activity_name: activityDraft.name,
            activity_description: `Discovered via ${activityDraft.sourceAttribution}`,
            activity_date:
              selectedDate !== "all" ? selectedDate : trip.start_date,
            start_time: null,
            end_time: null,
            location_name: activityDraft.name,
            latitude: activityDraft.latitude,
            longitude: activityDraft.longitude,
            estimated_cost: 0,
            display_order: 0,
            category: activityDraft.activityCategory,
            is_manual_order: false,
            created_at: "",
            updated_at: "",
          }}
          onSave={handleSaveDraftActivity}
          onClose={() => setActivityDraft(null)}
        />
      )}
    </div>
  );
}

