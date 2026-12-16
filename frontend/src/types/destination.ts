import type { DestinationCategory, Tables } from "@/types/database.types";

export type Destination = Tables<"destinations">;

export interface DestinationWithStats extends Destination {
  favorites_count: number;
  reviews_count: number;
  popularity_score: number;
}

export type BudgetTier = "all" | "budget" | "moderate" | "premium";

export type DestinationSortOption =
  | "popular"
  | "rating_desc"
  | "budget_asc"
  | "budget_desc"
  | "newest";

export interface DestinationFiltersState {
  search: string;
  category: DestinationCategory | "";
  country: string;
  state: string;
  city: string;
  budgetTier: BudgetTier;
  minBudget: string;
  maxBudget: string;
  minRating: string;
  travelStyle: string;
  sortBy: DestinationSortOption;
  page: number;
}

export interface DestinationFilterOptions {
  countries: string[];
  states: string[];
  cities: string[];
}

export interface PaginatedDestinationsResult {
  items: DestinationWithStats[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FavoriteDestinationRecord {
  id: string;
  created_at: string;
  destination: Destination;
}

export interface DestinationReviewPreview {
  id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  author_name: string;
  author_username: string | null;
  author_avatar: string | null;
}

