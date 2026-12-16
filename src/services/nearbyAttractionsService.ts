import type { ActivityCategory } from "@/types/database.types";
import type {
  NearbyAttractionCategory,
  NearbyAttractionItem,
} from "@/types/map";
import {
  haversineDistanceKm,
  isValidCoordinatePair,
} from "@/utils/coordinateValidation";

const nearbyCache = new Map<string, NearbyAttractionItem[]>();

function mapOsmTagsToCategory(tags: Record<string, string>): {
  label: string;
  activityCategory: ActivityCategory;
} {
  if (tags.amenity === "restaurant" || tags.amenity === "cafe") {
    return { label: "Restaurant / Dining", activityCategory: "Food and Dining" };
  }
  if (tags.natural === "beach") {
    return { label: "Beach", activityCategory: "Nature" };
  }
  if (tags.historic) {
    return { label: "Historical Monument", activityCategory: "Sightseeing" };
  }
  if (tags.tourism === "museum") {
    return { label: "Museum", activityCategory: "Religious and Cultural Visits" };
  }
  if (tags.leisure === "park") {
    return { label: "Park", activityCategory: "Nature" };
  }
  if (tags.shop === "mall" || tags.shop === "department_store") {
    return { label: "Shopping Area", activityCategory: "Shopping" };
  }
  if (tags.amenity === "place_of_worship") {
    return {
      label: "Religious Attraction",
      activityCategory: "Religious and Cultural Visits",
    };
  }
  return { label: "Tourist Attraction", activityCategory: "Sightseeing" };
}

function buildOverpassTagFilters(
  category: NearbyAttractionCategory,
  lat: number,
  lng: number,
  radius: number
): string {
  const around = `(around:${radius},${lat},${lng})`;
  switch (category) {
    case "restaurant":
      return `nwr["amenity"~"restaurant|cafe"]${around};`;
    case "beach":
      return `nwr["natural"="beach"]${around};`;
    case "historic":
      return `nwr["historic"]${around};`;
    case "museum":
      return `nwr["tourism"="museum"]${around};`;
    case "park":
      return `nwr["leisure"="park"]${around};`;
    case "shopping":
      return `nwr["shop"~"mall|department_store"]${around};`;
    case "religious":
      return `nwr["amenity"="place_of_worship"]${around};`;
    case "attraction":
      return `nwr["tourism"="attraction"]${around};`;
    case "all":
    default:
      return [
        `nwr["tourism"~"attraction|museum"]${around};`,
        `nwr["historic"]${around};`,
        `nwr["natural"="beach"]${around};`,
        `nwr["amenity"~"restaurant|place_of_worship"]${around};`,
        `nwr["leisure"="park"]${around};`,
      ].join("\n");
  }
}

export const nearbyAttractionsService = {
  async fetchNearby(
    latitude: number,
    longitude: number,
    category: NearbyAttractionCategory = "all",
    radiusMeters: number = 3000
  ): Promise<NearbyAttractionItem[]> {
    if (!isValidCoordinatePair(latitude, longitude)) {
      throw new Error("Valid coordinates are required to search nearby places.");
    }

    const cacheKey = `${latitude.toFixed(3)},${longitude.toFixed(3)},${category},${radiusMeters}`;
    const cached = nearbyCache.get(cacheKey);
    if (cached) return cached;

    const endpoint = (
      import.meta.env.VITE_OVERPASS_URL ??
      "https://overpass-api.de/api/interpreter"
    ).trim();

    const queryBody = `
      [out:json][timeout:12];
      (
        ${buildOverpassTagFilters(category, latitude, longitude, radiusMeters)}
      );
      out center 25;
    `;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `data=${encodeURIComponent(queryBody)}`,
      signal: AbortSignal.timeout(14000),
    });

    if (!response.ok) {
      throw new Error(
        `Nearby places provider returned HTTP ${response.status}. Try again shortly.`
      );
    }

    const payload = (await response.json()) as {
      elements?: {
        id: number;
        type: string;
        lat?: number;
        lon?: number;
        center?: { lat?: number; lon?: number };
        tags?: Record<string, string>;
      }[];
    };

    const results: NearbyAttractionItem[] = [];
    const seenNames = new Set<string>();

    for (const el of payload.elements ?? []) {
      const name = el.tags?.name?.trim();
      if (!name || seenNames.has(name.toLowerCase())) continue;

      const elLat = el.lat ?? el.center?.lat;
      const elLng = el.lon ?? el.center?.lon;
      if (!isValidCoordinatePair(elLat, elLng)) continue;

      seenNames.add(name.toLowerCase());
      const mapped = mapOsmTagsToCategory(el.tags ?? {});
      const distKm = haversineDistanceKm(
        { latitude, longitude },
        { latitude: elLat as number, longitude: elLng as number }
      );

      results.push({
        id: `${el.type}-${el.id}`,
        name,
        categoryLabel: mapped.label,
        activityCategory: mapped.activityCategory,
        latitude: elLat as number,
        longitude: elLng as number,
        distanceMeters: Math.round(distKm * 1000),
        sourceAttribution: "OpenStreetMap contributors via Overpass API",
      });
    }

    results.sort((a, b) => a.distanceMeters - b.distanceMeters);
    const limited = results.slice(0, 18);
    nearbyCache.set(cacheKey, limited);
    return limited;
  },
};

