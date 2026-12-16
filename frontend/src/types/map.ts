import type { ActivityCategory, DestinationCategory } from "@/types/database.types";

export type MapMarkerType =
  | "destination"
  | "starting_location"
  | "accommodation"
  | "activity"
  | "restaurant"
  | "attraction"
  | "user_location";

export interface CoordinatePair {
  latitude: number;
  longitude: number;
}

export interface MapMarkerItem {
  id: string;
  type: MapMarkerType;
  title: string;
  subtitle?: string;
  description?: string;
  latitude: number;
  longitude: number;
  orderNumber?: number;
  category?: DestinationCategory | ActivityCategory | string;
  date?: string;
  timeRange?: string;
  estimatedCost?: number;
  currency?: string;
  rating?: number;
  dailyBudget?: number;
  imageUrl?: string;
  destinationId?: string;
  activityId?: string;
}

export interface DestinationMapFilters {
  search: string;
  category: DestinationCategory | "";
  country: string;
  maxBudget: string;
}

export interface GeocodingCandidate {
  id: string;
  displayName: string;
  latitude: number;
  longitude: number;
  attribution: string;
}

export type NearbyAttractionCategory =
  | "all"
  | "restaurant"
  | "beach"
  | "historic"
  | "museum"
  | "park"
  | "shopping"
  | "religious"
  | "attraction";

export interface NearbyAttractionItem {
  id: string;
  name: string;
  categoryLabel: string;
  activityCategory: ActivityCategory;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  sourceAttribution: string;
}

