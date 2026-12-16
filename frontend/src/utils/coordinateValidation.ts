import type { CoordinatePair } from "@/types/map";

export function isValidLatitude(lat: unknown): lat is number {
  return (
    typeof lat === "number" &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90
  );
}

export function isValidLongitude(lng: unknown): lng is number {
  return (
    typeof lng === "number" &&
    Number.isFinite(lng) &&
    lng >= -180 &&
    lng <= 180
  );
}

export function isValidCoordinatePair(
  lat: unknown,
  lng: unknown
): boolean {
  return isValidLatitude(lat) && isValidLongitude(lng);
}

/**
 * Computes straight-line great-circle distance in kilometers (Haversine formula).
 * NOTE: This is strictly a straight-line reference distance and must NEVER be
 * presented as road/driving distance or travel time.
 */
export function haversineDistanceKm(
  from: CoordinatePair,
  to: CoordinatePair
): number {
  const R = 6371; // Earth mean radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const lat1 = toRad(from.latitude);
  const lat2 = toRad(to.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c * 100) / 100;
}

export function calculateTotalStraightLineKm(points: CoordinatePair[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    total += haversineDistanceKm(points[i], points[i + 1]);
  }
  return Math.round(total * 100) / 100;
}

