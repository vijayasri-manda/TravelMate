import { ArrowLeft, List, Map as MapIcon, RotateCcw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { MapDestinationList } from "@/components/destinations/MapDestinationList";
import { MapControls } from "@/components/maps/MapControls";
import { MapLegend } from "@/components/maps/MapLegend";
import { TravelMap } from "@/components/maps/TravelMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import { useDestinationMap } from "@/hooks/useDestinationMap";
import { useGeolocation } from "@/hooks/useGeolocation";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import {
  DESTINATION_CATEGORIES,
  type DestinationCategory,
} from "@/types/database.types";
import type { DestinationMapFilters, MapMarkerItem } from "@/types/map";
import { CATEGORY_META } from "@/utils/destinationHelpers";
import { mapAuthError } from "@/utils/errorMapper";

export function ExploreMapPage() {
  const configured = isSupabaseConfigured();
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);

  const [category, setCategory] = useState<DestinationCategory | "">("");
  const [country, setCountry] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [centerOnUserTrigger, setCenterOnUserTrigger] = useState(0);
  const [mobilePane, setMobilePane] = useState<"map" | "list">("map");

  const filters: DestinationMapFilters = {
    search: debouncedSearch,
    category,
    country,
    maxBudget,
  };

  const mapQuery = useDestinationMap(filters);
  const {
    position: userPosition,
    locating,
    error: geoError,
    locateMe,
    clearLocation,
  } = useGeolocation();

  useEffect(() => {
    if (userPosition) {
      setCenterOnUserTrigger((n) => n + 1);
    }
  }, [userPosition]);

  const markers = mapQuery.data?.markers ?? [];
  const countries = mapQuery.data?.countries ?? [];
  const invalidCount = mapQuery.data?.invalidCoordinateCount ?? 0;

  const hasFilters =
    searchInput !== "" ||
    category !== "" ||
    country !== "" ||
    maxBudget !== "";

  const handleClearFilters = () => {
    setSearchInput("");
    setCategory("");
    setCountry("");
    setMaxBudget("");
    setSelectedMarkerId(null);
  };

  const handleSelectMarker = (marker: MapMarkerItem) => {
    setSelectedMarkerId(marker.id);
  };

  return (
    <div className="container space-y-6 py-8 md:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/explore">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Grid Explorer
          </Link>
        </Button>

        <MapControls
          onFitAll={() => setFitTrigger((n) => n + 1)}
          onLocateMe={locateMe}
          onClearLocation={clearLocation}
          hasUserLocation={Boolean(userPosition)}
          locating={locating}
          hasMarkers={markers.length > 0}
        />
      </div>

      <div className="space-y-2">
        <Badge variant="secondary">Interactive OpenStreetMap Explorer</Badge>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Explore Destinations on the Map
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Discover amazing places around the world and explore your next
          destination.
        </p>
      </div>

      {!configured && (
        <ErrorMessage
          variant="info"
          message="Supabase is not configured in .env yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to load destination markers."
        />
      )}

      <ErrorMessage message={geoError} />

      {invalidCount > 0 && (
        <ErrorMessage
          variant="info"
          message={`${invalidCount} destination record(s) were omitted from the map because valid geographic coordinates are not available.`}
        />
      )}

      {/* Search & Filters Bar */}
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search destination, city, or country..."
            aria-label="Search destinations on map"
            className="pl-9"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter map by category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as DestinationCategory | "")
            }
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Categories</option>
            {DESTINATION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_META[cat].label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            aria-label="Filter map by country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <Input
            type="number"
            min={0}
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="Max $/day"
            aria-label="Maximum daily budget"
          />
        </div>

        <div className="md:col-span-1">
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleClearFilters}
              aria-label="Clear map filters"
              className="w-full"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Map / List Switch */}
      <div className="flex items-center justify-between lg:hidden">
        <span className="text-xs font-medium text-muted-foreground">
          {markers.length} mappable destination{markers.length === 1 ? "" : "s"}
        </span>
        <div className="inline-flex rounded-lg border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setMobilePane("map")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
              mobilePane === "map"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Map
          </button>
          <button
            type="button"
            onClick={() => setMobilePane("list")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
              mobilePane === "list"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            List ({markers.length})
          </button>
        </div>
      </div>

      {configured && mapQuery.isLoading ? (
        <LoadingSpinner label="Loading destination coordinates..." />
      ) : mapQuery.error ? (
        <ErrorState
          title="Unable to load destination map"
          message={mapAuthError(mapQuery.error)}
          onRetry={() => void mapQuery.refetch()}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div
            className={`space-y-3 lg:col-span-4 ${
              mobilePane === "list" ? "block" : "hidden lg:block"
            }`}
          >
            <p className="hidden text-xs font-medium text-muted-foreground lg:block">
              {markers.length} destination{markers.length === 1 ? "" : "s"} on
              map — click a card to focus
            </p>
            <MapDestinationList
              markers={markers}
              selectedMarkerId={selectedMarkerId}
              onSelectMarker={(marker) => {
                handleSelectMarker(marker);
                setMobilePane("map");
              }}
            />
          </div>

          <div
            className={`space-y-3 lg:col-span-8 ${
              mobilePane === "map" ? "block" : "hidden lg:block"
            }`}
          >
            <TravelMap
              markers={markers}
              selectedMarkerId={selectedMarkerId}
              onSelectMarker={handleSelectMarker}
              userPosition={userPosition}
              fitTrigger={fitTrigger}
              centerOnUserTrigger={centerOnUserTrigger}
            />
            <MapLegend
              types={
                userPosition
                  ? ["destination", "user_location"]
                  : ["destination"]
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

