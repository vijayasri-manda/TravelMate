import { getSupabaseClient } from "@/integrations/supabase/client";
import { uuidSchema } from "@/schemas/destinationSchemas";
import type { ActivityCategory } from "@/types/database.types";
import type { ActivityUpsertInput, ItineraryActivity } from "@/types/itinerary";
import { mapAuthError } from "@/utils/errorMapper";
import { roundCurrencyAmount } from "@/utils/tripHelpers";

function normalizeActivityRow(row: Record<string, unknown>): ItineraryActivity {
  return {
    ...(row as unknown as ItineraryActivity),
    latitude: row.latitude !== null && row.latitude !== undefined ? Number(row.latitude) : null,
    longitude: row.longitude !== null && row.longitude !== undefined ? Number(row.longitude) : null,
    estimated_cost: roundCurrencyAmount(Number(row.estimated_cost ?? 0)),
    display_order: Number(row.display_order ?? 0),
    category: (row.category as ActivityCategory) || "Other",
    is_manual_order: Boolean(row.is_manual_order),
  };
}

export const itineraryService = {
  async listByTripId(tripId: string): Promise<ItineraryActivity[]> {
    const parsed = uuidSchema.safeParse(tripId);
    if (!parsed.success) return [];

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("itineraries")
      .select("*")
      .eq("trip_id", parsed.data)
      .order("activity_date", { ascending: true })
      .order("display_order", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(500);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeActivityRow(row as unknown as Record<string, unknown>)
    );
  },

  async createActivity(input: ActivityUpsertInput): Promise<ItineraryActivity> {
    const supabase = getSupabaseClient();

    // Determine next display_order for this trip & date cleanly
    const { data: existingOnDay, error: orderQueryErr } = await supabase
      .from("itineraries")
      .select("display_order")
      .eq("trip_id", input.trip_id)
      .eq("activity_date", input.activity_date)
      .order("display_order", { ascending: false })
      .limit(1);

    if (orderQueryErr) {
      throw new Error(mapAuthError(orderQueryErr));
    }

    const nextOrder =
      existingOnDay && existingOnDay.length > 0
        ? Number(existingOnDay[0].display_order ?? 0) + 1
        : 0;

    const { data, error } = await supabase
      .from("itineraries")
      .insert({
        trip_id: input.trip_id,
        destination_id: input.destination_id ?? null,
        activity_name: input.activity_name.trim(),
        activity_description: input.activity_description?.trim() || null,
        activity_date: input.activity_date,
        start_time: input.start_time || null,
        end_time: input.end_time || null,
        location_name: input.location_name?.trim() || null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        estimated_cost: roundCurrencyAmount(input.estimated_cost),
        display_order: nextOrder,
        category: input.category,
        is_manual_order: false,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeActivityRow(data as unknown as Record<string, unknown>);
  },

  async updateActivity(
    activityId: string,
    input: ActivityUpsertInput
  ): Promise<ItineraryActivity> {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from("itineraries")
      .update({
        activity_name: input.activity_name.trim(),
        activity_description: input.activity_description?.trim() || null,
        activity_date: input.activity_date,
        start_time: input.start_time || null,
        end_time: input.end_time || null,
        location_name: input.location_name?.trim() || null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        estimated_cost: roundCurrencyAmount(input.estimated_cost),
        category: input.category,
      })
      .eq("id", activityId)
      .select("*")
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeActivityRow(data as unknown as Record<string, unknown>);
  },

  async deleteActivity(activityId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("itineraries")
      .delete()
      .eq("id", activityId);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async reorderDayActivities(
    tripId: string,
    activityDate: string,
    orderedIds: string[]
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.rpc("reorder_itinerary_activities", {
      p_trip_id: tripId,
      p_activity_date: activityDate,
      p_ordered_ids: orderedIds,
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async resetDayToTimeOrder(
    tripId: string,
    activityDate: string
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("itineraries")
      .update({ is_manual_order: false })
      .eq("trip_id", tripId)
      .eq("activity_date", activityDate);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },
};

