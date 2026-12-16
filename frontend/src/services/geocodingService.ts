import type { GeocodingCandidate } from "@/types/map";
import { isValidCoordinatePair } from "@/utils/coordinateValidation";

const geocodingCache = new Map<string, GeocodingCandidate[]>();

export const geocodingService = {
  async searchPlaces(query: string): Promise<GeocodingCandidate[]> {
    const clean = query.trim();
    if (clean.length < 3) return [];

    const cacheKey = clean.toLowerCase();
    const cached = geocodingCache.get(cacheKey);
    if (cached) return cached;

    const endpoint = (
      import.meta.env.VITE_GEOCODING_URL ??
      "https://nominatim.openstreetmap.org/search"
    ).trim();

    const url = new URL(endpoint);
    url.searchParams.set("q", clean);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "5");

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(
        `Geocoding provider returned HTTP ${response.status}. You can enter coordinates manually.`
      );
    }

    const raw = (await response.json()) as {
      place_id?: number | string;
      display_name?: string;
      lat?: string;
      lon?: string;
    }[];

    const candidates: GeocodingCandidate[] = [];
    for (const item of raw) {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (!item.display_name || !isValidCoordinatePair(lat, lng)) continue;

      candidates.push({
        id: String(item.place_id ?? `${lat},${lng}`),
        displayName: item.display_name,
        latitude: lat,
        longitude: lng,
        attribution: "© OpenStreetMap contributors (Nominatim)",
      });
    }

    geocodingCache.set(cacheKey, candidates);
    return candidates;
  },
};

