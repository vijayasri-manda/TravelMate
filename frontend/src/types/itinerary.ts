import type { ActivityCategory, Tables } from "@/types/database.types";

export type ItineraryActivity = Tables<"itineraries">;

export type DayProgressStatus = "completed" | "today" | "upcoming";

export interface GeneratedItineraryDay {
  dayNumber: number;
  date: string; // yyyy-MM-dd
  formattedDate: string;
  weekday: string;
  dayStatus: DayProgressStatus;
  activities: ItineraryActivity[];
  totalEstimatedCost: number;
  conflicts: ScheduleConflictPair[];
  isManualOrder: boolean;
}

export interface ScheduleConflictPair {
  activityA: ItineraryActivity;
  activityB: ItineraryActivity;
}

export interface ItineraryCostSummary {
  totalEstimatedCost: number;
  totalActivities: number;
  averageActivityCost: number;
  mostExpensiveActivity: ItineraryActivity | null;
  dailyBreakdown: {
    dayNumber: number;
    date: string;
    totalCost: number;
    activityCount: number;
  }[];
}

export interface ActivityUpsertInput {
  trip_id: string;
  destination_id?: string | null;
  activity_name: string;
  activity_description?: string | null;
  activity_date: string;
  start_time?: string | null;
  end_time?: string | null;
  location_name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  estimated_cost: number;
  category: ActivityCategory;
}

