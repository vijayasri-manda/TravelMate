import { getSupabaseClient } from "@/integrations/supabase/client";
import { uuidSchema } from "@/schemas/destinationSchemas";
import type {
  DestinationFilterOptions,
  DestinationFiltersState,
  DestinationReviewPreview,
  DestinationWithStats,
  PaginatedDestinationsResult,
} from "@/types/destination";
import {
  getEffectiveBudgetBounds,
  sanitizeSearchTerm,
} from "@/utils/destinationHelpers";
import { mapAuthError } from "@/utils/errorMapper";

const DESTINATIONS_VIEW = "destinations_with_stats";
export const DESTINATIONS_PAGE_SIZE = 9;

function normalizeDestinationRow(
  row: Record<string, unknown>
): DestinationWithStats {
  return {
    ...(row as unknown as DestinationWithStats),
    latitude: Number(row.latitude ?? 0),
    longitude: Number(row.longitude ?? 0),
    estimated_daily_budget: Number(row.estimated_daily_budget ?? 0),
    average_rating: Number(row.average_rating ?? 0),
    favorites_count: Number(row.favorites_count ?? 0),
    reviews_count: Number(row.reviews_count ?? 0),
    popularity_score: Number(row.popularity_score ?? 0),
    attractions: Array.isArray(row.attractions) ? (row.attractions as string[]) : [],
    travel_styles: Array.isArray(row.travel_styles)
      ? (row.travel_styles as string[])
      : [],
  };
}

export const destinationService = {
  async listDestinations(
    filters: DestinationFiltersState,
    pageSize: number = DESTINATIONS_PAGE_SIZE
  ): Promise<PaginatedDestinationsResult> {
    const supabase = getSupabaseClient();
    const currentPage = Math.max(1, filters.page);
    const from = (currentPage - 1) * pageSize;
    const to = from + pageSize - 1;

    const { min: minBudget, max: maxBudget } = getEffectiveBudgetBounds(filters);
    if (minBudget !== null && maxBudget !== null && maxBudget < minBudget) {
      throw new Error(
        "Maximum daily budget cannot be less than minimum daily budget."
      );
    }

    let query = supabase
      .from(DESTINATIONS_VIEW)
      .select("*", { count: "exact" });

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

    if (filters.state) {
      query = query.eq("state", filters.state);
    }

    if (filters.city) {
      query = query.eq("city", filters.city);
    }

    if (minBudget !== null) {
      query = query.gte("estimated_daily_budget", minBudget);
    }

    if (maxBudget !== null) {
      query = query.lte("estimated_daily_budget", maxBudget);
    }

    if (filters.minRating) {
      const ratingThreshold = Number(filters.minRating);
      if (!Number.isNaN(ratingThreshold)) {
        query = query.gte("average_rating", ratingThreshold);
      }
    }

    if (filters.travelStyle) {
      query = query.contains("travel_styles", [filters.travelStyle]);
    }

    switch (filters.sortBy) {
      case "rating_desc":
        query = query
          .order("average_rating", { ascending: false })
          .order("popularity_score", { ascending: false });
        break;
      case "budget_asc":
        query = query.order("estimated_daily_budget", { ascending: true });
        break;
      case "budget_desc":
        query = query.order("estimated_daily_budget", { ascending: false });
        break;
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "popular":
      default:
        query = query
          .order("popularity_score", { ascending: false })
          .order("is_featured", { ascending: false })
          .order("name", { ascending: true });
        break;
    }

    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      throw new Error(mapAuthError(error));
    }

    const totalCount = count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    return {
      items: (data ?? []).map((row) =>
        normalizeDestinationRow(row as unknown as Record<string, unknown>)
      ),
      totalCount,
      page: currentPage,
      pageSize,
      totalPages,
    };
  },

  async getFeaturedDestinations(limit = 4): Promise<DestinationWithStats[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from(DESTINATIONS_VIEW)
      .select("*")
      .eq("is_featured", true)
      .order("popularity_score", { ascending: false })
      .order("name", { ascending: true })
      .limit(limit);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeDestinationRow(row as unknown as Record<string, unknown>)
    );
  },

  async getPopularDestinations(limit = 4): Promise<DestinationWithStats[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from(DESTINATIONS_VIEW)
      .select("*")
      .order("popularity_score", { ascending: false })
      .order("favorites_count", { ascending: false })
      .order("name", { ascending: true })
      .limit(limit);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeDestinationRow(row as unknown as Record<string, unknown>)
    );
  },

  async getTrendingDestinations(limit = 4): Promise<DestinationWithStats[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from(DESTINATIONS_VIEW)
      .select("*")
      .order("favorites_count", { ascending: false })
      .order("reviews_count", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeDestinationRow(row as unknown as Record<string, unknown>)
    );
  },

  async getDestinationById(id: string): Promise<DestinationWithStats | null> {
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) {
      return null;
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from(DESTINATIONS_VIEW)
      .select("*")
      .eq("id", parsedId.data)
      .maybeSingle();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    if (!data) return null;
    return normalizeDestinationRow(data as unknown as Record<string, unknown>);
  },

  async getDestinationReviews(
    destinationId: string,
    limit = 6
  ): Promise<DestinationReviewPreview[]> {
    const parsedId = uuidSchema.safeParse(destinationId);
    if (!parsedId.success) return [];

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .select(
        "id, rating, review_text, created_at, profiles(full_name, username, avatar_url)"
      )
      .eq("destination_id", parsedId.data)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) => {
      const profileData = Array.isArray(row.profiles)
        ? row.profiles[0]
        : row.profiles;
      return {
        id: row.id,
        rating: row.rating,
        review_text: row.review_text,
        created_at: row.created_at,
        author_name: profileData?.full_name?.trim() || "TravelMate Explorer",
        author_username: profileData?.username ?? null,
        author_avatar: profileData?.avatar_url ?? null,
      };
    });
  },

  async getFilterOptions(country?: string): Promise<DestinationFilterOptions> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("destinations")
      .select("country, state, city");

    if (error) {
      throw new Error(mapAuthError(error));
    }

    const rows = data ?? [];
    const countries = Array.from(
      new Set(rows.map((r) => r.country?.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const scopedRows = country
      ? rows.filter((r) => r.country === country)
      : rows;

    const states = Array.from(
      new Set(scopedRows.map((r) => r.state?.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const cities = Array.from(
      new Set(scopedRows.map((r) => r.city?.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    return { countries, states, cities };
  },
};

