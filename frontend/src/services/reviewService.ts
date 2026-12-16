import { getSupabaseClient } from "@/integrations/supabase/client";
import { uuidSchema } from "@/schemas/destinationSchemas";
import type {
  ReviewSortOption,
  ReviewUpsertInput,
  ReviewWithAuthor,
} from "@/types/review";
import { mapAuthError } from "@/utils/errorMapper";

function normalizeReviewRow(row: Record<string, unknown>): ReviewWithAuthor {
  const profileRaw = Array.isArray(row.profiles)
    ? row.profiles[0]
    : row.profiles;
  const profile =
    profileRaw && typeof profileRaw === "object"
      ? (profileRaw as Record<string, unknown>)
      : null;

  return {
    id: String(row.id),
    user_id: String(row.user_id),
    destination_id: String(row.destination_id),
    rating: Number(row.rating),
    title: row.title ? String(row.title) : null,
    review_text: row.review_text ? String(row.review_text) : null,
    visit_date: row.visit_date ? String(row.visit_date) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    author: {
      full_name:
        typeof profile?.full_name === "string" && profile.full_name.trim()
          ? profile.full_name.trim()
          : "TravelMate Explorer",
      username:
        typeof profile?.username === "string" ? profile.username : null,
      avatar_url:
        typeof profile?.avatar_url === "string" ? profile.avatar_url : null,
    },
  };
}

export const reviewService = {
  async listByDestination(
    destinationId: string,
    sortBy: ReviewSortOption = "newest"
  ): Promise<ReviewWithAuthor[]> {
    const parsed = uuidSchema.safeParse(destinationId);
    if (!parsed.success) return [];

    const supabase = getSupabaseClient();
    let query = supabase
      .from("reviews")
      .select("*, profiles(full_name, username, avatar_url)")
      .eq("destination_id", parsed.data);

    if (sortBy === "rating_desc") {
      query = query
        .order("rating", { ascending: false })
        .order("created_at", { ascending: false });
    } else if (sortBy === "rating_asc") {
      query = query
        .order("rating", { ascending: true })
        .order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data, error } = await query.limit(200);
    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeReviewRow(row as unknown as Record<string, unknown>)
    );
  },

  async createReview(
    userId: string,
    destinationId: string,
    input: ReviewUpsertInput
  ): Promise<ReviewWithAuthor> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        user_id: userId,
        destination_id: destinationId,
        rating: input.rating,
        title: input.title?.trim() || null,
        review_text: input.review_text.trim(),
        visit_date: input.visit_date || null,
      })
      .select("*, profiles(full_name, username, avatar_url)")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error(
          "You have already reviewed this destination. Edit your existing review instead."
        );
      }
      throw new Error(mapAuthError(error));
    }

    return normalizeReviewRow(data as unknown as Record<string, unknown>);
  },

  async updateReview(
    reviewId: string,
    userId: string,
    input: ReviewUpsertInput
  ): Promise<ReviewWithAuthor> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .update({
        rating: input.rating,
        title: input.title?.trim() || null,
        review_text: input.review_text.trim(),
        visit_date: input.visit_date || null,
      })
      .eq("id", reviewId)
      .eq("user_id", userId)
      .select("*, profiles(full_name, username, avatar_url)")
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeReviewRow(data as unknown as Record<string, unknown>);
  },

  async deleteReview(reviewId: string, userId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId)
      .eq("user_id", userId);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },
};

