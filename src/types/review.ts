import type { Tables } from "@/types/database.types";

export type ReviewRow = Tables<"reviews">;

export interface ReviewWithAuthor extends ReviewRow {
  author: {
    full_name: string;
    username: string | null;
    avatar_url: string | null;
  };
}

export interface RatingDistributionItem {
  stars: 1 | 2 | 3 | 4 | 5;
  count: number;
  percentage: number;
}

export interface DestinationRatingStats {
  averageRating: number;
  totalReviews: number;
  distribution: RatingDistributionItem[];
}

export type ReviewSortOption = "newest" | "rating_desc" | "rating_asc";

export interface ReviewUpsertInput {
  title?: string | null;
  rating: number;
  review_text: string;
  visit_date?: string | null;
}

