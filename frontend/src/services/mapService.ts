import { getSupabaseClient } from "@/integrations/supabase/client";
import type { DestinationCategory } from "@/types/database.types";
import type { DestinationMapFilters, MapMarkerItem } from "@/types/map";
import { isValidCoordinatePair } from "@/utils/coordinateValidation";
import {
  formatDailyBudget,
  formatLocationLabel,
  sanitizeSearchTerm,
} from "@/utils/destinationHelpers";
import { mapAuthError } from "@/utils/errorMapper";

export interface DestinationMapQueryResult {
  markers: MapMarkerItem[];
  countries: string[];
  invalidCoordinateCount: number;
}

export const mapService = {
  async listDestinationMarkers(
    filters: DestinationMapFilters
  ): Promise<DestinationMapQueryResult> {
    const supabase = getSupabaseClient();

    let query = supabase
      .from("destinations")
      .select(
        "id, name, country, state, city, latitude, longitude, image_url, category, estimated_daily_budget, average_rating"
      )
      .order("is_featured", { ascending: false })
      .order("name", { ascending: true });

    const cleanSearch = sanitizeSearchTerm(filters.search);
    if (cleanSearch) {
      const pattern = `%${cleanSearch}%`;
      query = query.or(
        `name.ilike.${pattern},country.ilike.${pattern},state.ilike.${pattern},city.ilike.${pattern}`
      );
    }

    if (filters.category) {
      query = query.eq("category", filters.category);
    }

    if (filters.country) {
      query = query.eq("country", filters.country);
    }

    if (filters.maxBudget.trim() && !Number.isNaN(Number(filters.maxBudget))) {
      query = query.lte(
        "estimated_daily_budget",
        Math.max(0, Number(filters.maxBudget))
      );
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(mapAuthError(error));
    }

    const rows = data ?? [];
    const markers: MapMarkerItem[] = [];
    let invalidCoordinateCount = 0;
    const countrySet = new Set<string>();

    for (const row of rows) {
      if (row.country) countrySet.add(row.country);
      const lat = Number(row.latitude);
      const lng = Number(row.longitude);

      if (!isValidCoordinatePair(lat, lng)) {
        invalidCoordinateCount += 1;
        continue;
      }

      markers.push({
        id: row.id,
        destinationId: row.id,
        type: "destination",
        title: row.name,
        subtitle: formatLocationLabel(row.city, row.state, row.country),
        latitude: lat,
        longitude: lng,
        category: row.category as DestinationCategory,
        rating: Number(row.average_rating ?? 0),
        dailyBudget: Number(row.estimated_daily_budget ?? 0),
        description: `${row.category} • ${formatDailyBudget(row.estimated_daily_budget)}`,
        imageUrl: row.image_url,
      });
    }

    return {
      markers,
      countries: Array.from(countrySet).sort((a, b) => a.localeCompare(b)),
      invalidCoordinateCount,
    };
  },
};

