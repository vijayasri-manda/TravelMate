import L from "leaflet";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Link } from "react-router-dom";
import type { UserGeoPosition } from "@/hooks/useGeolocation";
import type { MapMarkerItem } from "@/types/map";
import type { CalculatedRouteResult } from "@/types/route";
import { formatDailyBudget } from "@/utils/destinationHelpers";
import {
  MARKER_VISUAL_CONFIG,
  clusterMapMarkers,
  createClusterMarkerIcon,
  createTravelMarkerIcon,
} from "@/utils/mapHelpers";
import { formatTripCurrency } from "@/utils/tripHelpers";

interface TravelMapProps {
  markers: MapMarkerItem[];
  selectedMarkerId?: string | null;
  onSelectMarker?: (marker: MapMarkerItem) => void;
  userPosition?: UserGeoPosition | null;
  routeResult?: CalculatedRouteResult | null;
  fitTrigger?: number;
  centerOnUserTrigger?: number;
  heightClassName?: string;
  tripIdForActivityLinks?: string;
}

interface MapControllerProps {
  markers: MapMarkerItem[];
  selectedMarker: MapMarkerItem | null;
  userPosition?: UserGeoPosition | null;
  fitTrigger: number;
  centerOnUserTrigger: number;
  onZoomChange: (zoom: number) => void;
}

function MapController({
  markers,
  selectedMarker,
  userPosition,
  fitTrigger,
  centerOnUserTrigger,
  onZoomChange,
}: MapControllerProps) {
  const map = useMap();

  useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    },
  });

  // Fit bounds when markers change or user clicks Fit All
  useEffect(() => {
    if (markers.length === 0) return;

    if (markers.length === 1) {
      map.setView([markers[0].latitude, markers[0].longitude], 11, {
        animate: true,
      });
      return;
    }

    const bounds = L.latLngBounds(
      markers.map((m) => [m.latitude, m.longitude] as [number, number])
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
  }, [map, markers, fitTrigger]);

  // Focus selected marker
  useEffect(() => {
    if (!selectedMarker) return;
    map.flyTo([selectedMarker.latitude, selectedMarker.longitude], 13, {
      duration: 0.65,
    });
  }, [map, selectedMarker]);

  // Focus user geolocation only when explicitly requested
  useEffect(() => {
    if (!userPosition || centerOnUserTrigger === 0) return;
    map.flyTo([userPosition.latitude, userPosition.longitude], 13, {
      duration: 0.65,
    });
  }, [map, userPosition, centerOnUserTrigger]);

  return null;
}

export function TravelMap({
  markers,
  selectedMarkerId,
  onSelectMarker,
  userPosition,
  routeResult,
  fitTrigger = 0,
  centerOnUserTrigger = 0,
  heightClassName = "h-[460px] lg:h-[560px]",
  tripIdForActivityLinks,
}: TravelMapProps) {
  const [zoom, setZoom] = useState(4);
  const [tileError, setTileError] = useState(false);

  const tileUrl =
    (import.meta.env.VITE_OSM_TILE_URL ?? "").trim() ||
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

  const selectedMarker = useMemo(
    () => markers.find((m) => m.id === selectedMarkerId) ?? null,
    [markers, selectedMarkerId]
  );

  const clusteredNodes = useMemo(
    () => clusterMapMarkers(markers, zoom),
    [markers, zoom]
  );

  const initialCenter: [number, number] =
    markers.length > 0
      ? [markers[0].latitude, markers[0].longitude]
      : [20.5937, 78.9629];

  const routeCoordinates =
    routeResult?.status === "success" ? routeResult.coordinates : [];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-muted shadow-soft">
      {tileError && (
        <div
          role="status"
          className="flex items-center gap-2 border-b border-warning/40 bg-warning/15 px-3 py-2 text-xs text-foreground"
        >
          <AlertTriangle
            className="h-4 w-4 shrink-0 text-warning-foreground"
            aria-hidden="true"
          />
          <span>
            Map tiles could not be loaded (check your connection or tile
            provider URL). Markers and coordinates remain active.
          </span>
        </div>
      )}

      <div className={`w-full ${heightClassName}`}>
        <MapContainer
          center={initialCenter}
          zoom={markers.length === 0 ? 3 : 5}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url={tileUrl}
            eventHandlers={{
              tileerror: () => setTileError(true),
              tileload: () => setTileError(false),
            }}
          />

          <MapController
            markers={markers}
            selectedMarker={selectedMarker}
            userPosition={userPosition}
            fitTrigger={fitTrigger}
            centerOnUserTrigger={centerOnUserTrigger}
            onZoomChange={setZoom}
          />

          {clusteredNodes.map((node) => {
            if (node.kind === "cluster") {
              return (
                <Marker
                  key={node.id}
                  position={[node.latitude, node.longitude]}
                  icon={createClusterMarkerIcon(node.count)}
                >
                  <Popup>
                    <div className="space-y-1 text-xs">
                      <p className="font-bold">
                        {node.count} locations in this area
                      </p>
                      <p className="text-slate-600">
                        Zoom in to inspect individual places.
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            }

            const item = node.marker;
            const isSelected = item.id === selectedMarkerId;
            const icon = createTravelMarkerIcon(item.type, {
              orderNumber: item.orderNumber,
              highlighted: isSelected,
            });

            return (
              <Marker
                key={item.id}
                position={[item.latitude, item.longitude]}
                icon={icon}
                eventHandlers={{
                  click: () => onSelectMarker?.(item),
                }}
              >
                <Popup>
                  <div className="min-w-[200px] max-w-[240px] space-y-2 text-xs text-slate-900">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-24 w-full rounded-md object-cover"
                      />
                    )}
                    <div>
                      <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                        {item.category || MARKER_VISUAL_CONFIG[item.type].label}
                      </span>
                      <h4 className="mt-1 text-sm font-bold leading-snug">
                        {item.title}
                      </h4>
                      {item.subtitle && (
                        <p className="text-[11px] text-slate-600">
                          {item.subtitle}
                        </p>
                      )}
                    </div>

                    {item.timeRange && (
                      <p className="font-medium text-teal-700">
                        {item.date ? `${item.date} • ` : ""}
                        {item.timeRange}
                      </p>
                    )}

                    {item.description && (
                      <p className="line-clamp-2 text-[11px] text-slate-600">
                        {item.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-1.5">
                      {item.rating !== undefined && item.rating > 0 && (
                        <span className="font-semibold">
                          ★ {item.rating.toFixed(1)}
                        </span>
                      )}
                      {item.dailyBudget !== undefined && (
                        <span className="font-semibold">
                          {formatDailyBudget(item.dailyBudget)}
                        </span>
                      )}
                      {item.estimatedCost !== undefined && item.currency && (
                        <span className="font-semibold">
                          Est.{" "}
                          {formatTripCurrency(item.estimatedCost, item.currency)}
                        </span>
                      )}
                    </div>

                    {item.destinationId && (
                      <Link
                        to={`/destinations/${item.destinationId}`}
                        className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                      >
                        View Destination Details
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    )}

                    {item.activityId && tripIdForActivityLinks && (
                      <Link
                        to={`/trips/${tripIdForActivityLinks}/itinerary`}
                        className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                      >
                        Open in Itinerary
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Route polyline when returned by configured routing provider */}
          {routeCoordinates.length >= 2 && (
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color:
                  routeResult?.mode === "walking"
                    ? "#F97316"
                    : routeResult?.mode === "cycling"
                      ? "#0D9488"
                      : "#0F4C81",
                weight: 4,
                opacity: 0.88,
                dashArray: routeResult?.mode === "walking" ? "8 8" : undefined,
              }}
            />
          )}

          {/* Optional browser geolocation marker (local only, never persisted) */}
          {userPosition && (
            <>
              <Marker
                position={[userPosition.latitude, userPosition.longitude]}
                icon={createTravelMarkerIcon("user_location")}
              >
                <Popup>
                  <div className="text-xs text-slate-900">
                    <p className="font-bold">Your Current Location</p>
                    {userPosition.accuracyMeters !== null && (
                      <p className="text-slate-600">
                        Accuracy: ~{userPosition.accuracyMeters} m
                      </p>
                    )}
                    <p className="mt-1 text-[10px] text-slate-500">
                      Private to your browser session.
                    </p>
                  </div>
                </Popup>
              </Marker>
              {userPosition.accuracyMeters !== null && (
                <Circle
                  center={[userPosition.latitude, userPosition.longitude]}
                  radius={Math.min(userPosition.accuracyMeters, 2500)}
                  pathOptions={{
                    color: "#0284C7",
                    fillColor: "#0284C7",
                    fillOpacity: 0.12,
                    weight: 1,
                  }}
                />
              )}
            </>
          )}
        </MapContainer>
      </div>
    </div>
  );
}

