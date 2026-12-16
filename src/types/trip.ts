import type {
  DestinationCategory,
  Tables,
  TripMemberRole,
} from "@/types/database.types";

export type TripRow = Tables<"trips">;

export type EffectiveTripStatus =
  | "upcoming"
  | "ongoing"
  | "completed"
  | "cancelled";

export const SUPPORTED_CURRENCIES = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AED",
  "SGD",
  "AUD",
  "JPY",
  "THB",
] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const TRIP_PREFERENCE_TAGS = [
  "Adventure",
  "Relaxation",
  "Sightseeing",
  "Food and culture",
  "Shopping",
  "Nature",
  "Historical exploration",
  "Family travel",
] as const;

export type TripPreferenceTag = (typeof TRIP_PREFERENCE_TAGS)[number];

export interface TripPreferencesData {
  tags: string[];
  budgetNotes: string;
  specialRequirements: string;
}

export interface TripDestinationSummary {
  id: string;
  name: string;
  country: string;
  state: string;
  city: string;
  image_url: string;
  category: DestinationCategory;
  estimated_daily_budget: number;
  latitude: number;
  longitude: number;
}

export interface TripWithRelations extends TripRow {
  destination: TripDestinationSummary | null;
  effectiveStatus: EffectiveTripStatus;
  userRole: TripMemberRole;
  membersCount: number;
}

export interface TripStatsSummary {
  total: number;
  upcoming: number;
  ongoing: number;
  completed: number;
  cancelled: number;
}

export type TripSortBy = "created_desc" | "departure_asc" | "departure_desc";
export type TripViewMode = "grid" | "list";
export type TripStatusFilter = "all" | EffectiveTripStatus;

export interface TripFiltersState {
  search: string;
  status: TripStatusFilter;
  sortBy: TripSortBy;
  viewMode: TripViewMode;
}

export interface TripMemberWithProfile {
  id: string;
  trip_id: string;
  user_id: string;
  role: TripMemberRole;
  joined_at: string;
  full_name: string;
  username: string | null;
  avatar_url: string | null;
}

export interface TripUpsertInput {
  trip_name: string;
  destination_id: string;
  starting_location: string;
  start_date: string;
  end_date: string;
  number_of_travellers: number;
  estimated_budget: number;
  currency: SupportedCurrency;
  preference_tags: string[];
  budget_notes?: string;
  special_requirements?: string;
  description?: string;
}

