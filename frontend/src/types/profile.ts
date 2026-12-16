import type { Tables } from "@/types/database.types";

export type UserProfile = Tables<"profiles">;

export const TRAVEL_STYLES = [
  "Solo Explorer",
  "Budget & Backpacker",
  "Family Vacation",
  "Friends & Group",
  "Adventure & Trekking",
  "Cultural & Heritage",
  "Luxury & Relaxation",
] as const;

export type TravelStyle = (typeof TRAVEL_STYLES)[number];

export interface ProfileUpdatePayload {
  full_name: string;
  username: string | null;
  phone: string | null;
  bio: string | null;
  country: string | null;
  preferred_travel_style: string | null;
  preferred_destinations: string[];
}

