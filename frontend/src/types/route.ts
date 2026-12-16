export type RouteTravelMode = "driving" | "walking" | "cycling";

export type RoutingProviderKind = "openrouteservice" | "osrm" | "none";

export interface RouteStop {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  orderNumber?: number;
}

export interface RouteStepInstruction {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface CalculatedRouteResult {
  status: "success" | "unavailable" | "error";
  provider: RoutingProviderKind;
  mode: RouteTravelMode;
  coordinates: [number, number][]; // [lat, lng] pairs for Leaflet Polyline
  distanceMeters: number | null;
  durationSeconds: number | null;
  straightLineKm: number;
  instructions: RouteStepInstruction[];
  message?: string;
}

export interface RoutingCapabilities {
  configured: boolean;
  provider: RoutingProviderKind;
  supportedModes: RouteTravelMode[];
  supportsOptimization: boolean;
  reason?: string;
}

export interface ProposedRouteOrder {
  orderedStopIds: string[];
  distanceMeters: number;
  durationSeconds: number;
  provider: RoutingProviderKind;
}

