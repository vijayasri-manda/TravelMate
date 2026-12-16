import L from "leaflet";
import type { ActivityCategory } from "@/types/database.types";
import type { MapMarkerItem, MapMarkerType } from "@/types/map";

export interface MarkerVisualConfig {
  label: string;
  color: string;
  badgeText: string;
}

export const MARKER_VISUAL_CONFIG: Record<MapMarkerType, MarkerVisualConfig> = {
  destination: {
    label: "Destination",
    color: "#0F4C81",
    badgeText: "D",
  },
  starting_location: {
    label: "Starting Location",
    color: "#1E293B",
    badgeText: "S",
  },
  accommodation: {
    label: "Accommodation",
    color: "#4F46E5",
    badgeText: "H",
  },
  activity: {
    label: "Itinerary Activity",
    color: "#0D9488",
    badgeText: "A",
  },
  restaurant: {
    label: "Food & Dining",
    color: "#F97316",
    badgeText: "F",
  },
  attraction: {
    label: "Nearby Attraction",
    color: "#059669",
    badgeText: "★",
  },
  user_location: {
    label: "Your Location",
    color: "#0284C7",
    badgeText: "●",
  },
};

export function mapActivityCategoryToMarkerType(
  category: ActivityCategory | string | undefined
): MapMarkerType {
  if (category === "Accommodation") return "accommodation";
  if (category === "Food and Dining") return "restaurant";
  return "activity";
}

export function createTravelMarkerIcon(
  type: MapMarkerType,
  options?: { orderNumber?: number; highlighted?: boolean }
): L.DivIcon {
  const visual = MARKER_VISUAL_CONFIG[type];
  const text =
    options?.orderNumber !== undefined
      ? String(options.orderNumber)
      : visual.badgeText;
  const size = options?.highlighted ? 36 : 30;
  const ring = options?.highlighted
    ? "box-shadow: 0 0 0 4px rgba(249,115,22,0.45), 0 4px 10px rgba(0,0,0,0.3);"
    : "box-shadow: 0 3px 8px rgba(0,0,0,0.28);";

  return L.divIcon({
    className: "travelmate-div-marker",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${visual.color};color:#ffffff;border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;${ring}">${text}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export function createClusterMarkerIcon(count: number): L.DivIcon {
  return L.divIcon({
    className: "travelmate-cluster-marker",
    html: `<div style="width:38px;height:38px;border-radius:9999px;background:#0F4C81;color:#ffffff;border:3px solid #ffffff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;box-shadow:0 4px 12px rgba(15,76,129,0.4);">${count}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
}

export type ClusteredMapNode =
  | { kind: "single"; marker: MapMarkerItem }
  | {
      kind: "cluster";
      id: string;
      latitude: number;
      longitude: number;
      count: number;
      markers: MapMarkerItem[];
    };

/**
 * Lightweight spatial grid clustering for large marker sets at low zoom levels.
 */
export function clusterMapMarkers(
  markers: MapMarkerItem[],
  zoom: number,
  thresholdCount: number = 25
): ClusteredMapNode[] {
  if (markers.length <= thresholdCount || zoom >= 7) {
    return markers.map((marker) => ({ kind: "single", marker }));
  }

  const cellSizeDegrees = zoom <= 3 ? 18 : zoom <= 5 ? 8 : 3;
  const cells = new Map<string, MapMarkerItem[]>();

  for (const marker of markers) {
    const row = Math.floor((marker.latitude + 90) / cellSizeDegrees);
    const col = Math.floor((marker.longitude + 180) / cellSizeDegrees);
    const key = `${row}:${col}`;
    const bucket = cells.get(key) ?? [];
    bucket.push(marker);
    cells.set(key, bucket);
  }

  const nodes: ClusteredMapNode[] = [];
  for (const [key, items] of cells.entries()) {
    if (items.length === 1) {
      nodes.push({ kind: "single", marker: items[0] });
    } else {
      const avgLat =
        items.reduce((sum, item) => sum + item.latitude, 0) / items.length;
      const avgLng =
        items.reduce((sum, item) => sum + item.longitude, 0) / items.length;
      nodes.push({
        kind: "cluster",
        id: `cluster-${key}`,
        latitude: avgLat,
        longitude: avgLng,
        count: items.length,
        markers: items,
      });
    }
  }

  return nodes;
}

