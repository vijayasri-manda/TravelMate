import { getSupabaseClient } from "@/integrations/supabase/client";
import type { FavoriteDestinationRecord } from "@/types/destination";
import { mapAuthError } from "@/utils/errorMapper";

export const favoriteService = {
  async getUserFavoriteIds(userId: string): Promise<string[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("favorites")
      .select("destination_id")
      .eq("user_id", userId);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) => row.destination_id);
  },

  async getUserFavorites(userId: string): Promise<FavoriteDestinationRecord[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("favorites")
      .select("id, created_at, destinations(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? [])
      .map((row) => {
        const dest = Array.isArray(row.destinations)
          ? row.destinations[0]
          : row.destinations;
        if (!dest) return null;
        return {
          id: row.id,
          created_at: row.created_at,
          destination: {
            ...dest,
            latitude: Number(dest.latitude),
            longitude: Number(dest.longitude),
            estimated_daily_budget: Number(dest.estimated_daily_budget),
            average_rating: Number(dest.average_rating),
          },
        };
      })
      .filter((item): item is FavoriteDestinationRecord => item !== null);
  },

  async addFavorite(userId: string, destinationId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("favorites").upsert(
      {
        user_id: userId,
        destination_id: destinationId,
      },
      {
        onConflict: "user_id,destination_id",
        ignoreDuplicates: true,
      }
    );

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async removeFavorite(userId: string, destinationId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", userId)
      .eq("destination_id", destinationId);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },
};

