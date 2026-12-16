import { getSupabaseClient } from "@/integrations/supabase/client";
import { uuidSchema } from "@/schemas/destinationSchemas";
import type { Json, TripMemberRole } from "@/types/database.types";
import type {
  TripDestinationSummary,
  TripUpsertInput,
  TripWithRelations,
} from "@/types/trip";
import { mapAuthError } from "@/utils/errorMapper";
import { sanitizeSearchTerm } from "@/utils/destinationHelpers";
import { roundCurrencyAmount } from "@/utils/tripHelpers";
import { computeTripStatus } from "@/utils/tripStatus";

function normalizeDestinationSummary(raw: unknown): TripDestinationSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const dest = Array.isArray(raw) ? raw[0] : raw;
  if (!dest || typeof dest !== "object") return null;
  const record = dest as Record<string, unknown>;
  return {
    id: String(record.id),
    name: String(record.name ?? ""),
    country: String(record.country ?? ""),
    state: String(record.state ?? ""),
    city: String(record.city ?? ""),
    image_url: String(record.image_url ?? ""),
    category: record.category as TripDestinationSummary["category"],
    estimated_daily_budget: Number(record.estimated_daily_budget ?? 0),
    latitude: Number(record.latitude ?? NaN),
    longitude: Number(record.longitude ?? NaN),
  };
}

function normalizeTripRow(
  row: Record<string, unknown>,
  currentUserId: string
): TripWithRelations {
  const membersRaw = Array.isArray(row.trip_members)
    ? (row.trip_members as { user_id: string; role: TripMemberRole }[])
    : [];

  const matchedMember = membersRaw.find((m) => m.user_id === currentUserId);
  const userRole: TripMemberRole =
    row.user_id === currentUserId
      ? "owner"
      : matchedMember?.role ?? "viewer";

  const startDate = String(row.start_date);
  const endDate = String(row.end_date);
  const storedStatus = String(row.status ?? "upcoming");

  return {
    id: String(row.id),
    user_id: String(row.user_id),
    destination_id: row.destination_id ? String(row.destination_id) : null,
    trip_name: String(row.trip_name),
    starting_location: String(row.starting_location),
    start_latitude:
      row.start_latitude !== null && row.start_latitude !== undefined
        ? Number(row.start_latitude)
        : null,
    start_longitude:
      row.start_longitude !== null && row.start_longitude !== undefined
        ? Number(row.start_longitude)
        : null,
    start_date: startDate,
    end_date: endDate,
    number_of_travellers: Number(row.number_of_travellers ?? 1),
    estimated_budget: roundCurrencyAmount(Number(row.estimated_budget ?? 0)),
    currency: String(row.currency ?? "USD"),
    travel_preferences: (row.travel_preferences ?? {}) as Json,
    description: row.description ? String(row.description) : null,
    status: storedStatus as TripWithRelations["status"],
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    destination: normalizeDestinationSummary(row.destinations),
    effectiveStatus: computeTripStatus(startDate, endDate, storedStatus),
    userRole,
    membersCount: Math.max(1, membersRaw.length),
  };
}

export const tripService = {
  async listUserTrips(userId: string): Promise<TripWithRelations[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("trips")
      .select(
        "*, destinations(id, name, country, state, city, image_url, category, estimated_daily_budget, latitude, longitude), trip_members(user_id, role)"
      )
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeTripRow(row as unknown as Record<string, unknown>, userId)
    );
  },

  async getTripById(
    tripId: string,
    userId: string
  ): Promise<TripWithRelations | null> {
    const parsed = uuidSchema.safeParse(tripId);
    if (!parsed.success) return null;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("trips")
      .select(
        "*, destinations(id, name, country, state, city, image_url, category, estimated_daily_budget, latitude, longitude), trip_members(user_id, role)"
      )
      .eq("id", parsed.data)
      .maybeSingle();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    if (!data) return null;
    return normalizeTripRow(data as unknown as Record<string, unknown>, userId);
  },

  async searchDestinationsForSelect(
    search: string = "",
    limit: number = 24
  ): Promise<TripDestinationSummary[]> {
    const supabase = getSupabaseClient();
    let query = supabase
      .from("destinations")
      .select("id, name, country, state, city, image_url, category, estimated_daily_budget, latitude, longitude")
      .order("is_featured", { ascending: false })
      .order("name", { ascending: true })
      .limit(limit);

    const clean = sanitizeSearchTerm(search);
    if (clean) {
      const pattern = `%${clean}%`;
      query = query.or(
        `name.ilike.${pattern},country.ilike.${pattern},city.ilike.${pattern}`
      );
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? [])
      .map((row) => normalizeDestinationSummary(row))
      .filter((item): item is TripDestinationSummary => item !== null);
  },

  async getDestinationSummaryById(
    destinationId: string
  ): Promise<TripDestinationSummary | null> {
    const parsed = uuidSchema.safeParse(destinationId);
    if (!parsed.success) return null;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("destinations")
      .select("id, name, country, state, city, image_url, category, estimated_daily_budget, latitude, longitude")
      .eq("id", parsed.data)
      .maybeSingle();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeDestinationSummary(data);
  },

  async createTrip(
    userId: string,
    input: TripUpsertInput
  ): Promise<TripWithRelations> {
    const supabase = getSupabaseClient();

    // Confirm the selected destination actually exists in PostgreSQL
    const { data: destExists, error: destError } = await supabase
      .from("destinations")
      .select("id")
      .eq("id", input.destination_id)
      .maybeSingle();

    if (destError) {
      throw new Error(mapAuthError(destError));
    }
    if (!destExists) {
      throw new Error("The selected destination could not be found.");
    }

    const initialStatus = computeTripStatus(
      input.start_date,
      input.end_date,
      "upcoming"
    );

    const preferencesPayload: Json = {
      tags: input.preference_tags,
      budgetNotes: input.budget_notes?.trim() ?? "",
      specialRequirements: input.special_requirements?.trim() ?? "",
    };

    const { data, error } = await supabase
      .from("trips")
      .insert({
        user_id: userId,
        destination_id: input.destination_id,
        trip_name: input.trip_name.trim(),
        starting_location: input.starting_location.trim(),
        start_date: input.start_date,
        end_date: input.end_date,
        number_of_travellers: input.number_of_travellers,
        estimated_budget: roundCurrencyAmount(input.estimated_budget),
        currency: input.currency,
        travel_preferences: preferencesPayload,
        description: input.description?.trim() || null,
        status: initialStatus,
      })
      .select(
        "*, destinations(id, name, country, state, city, image_url, category, estimated_daily_budget, latitude, longitude), trip_members(user_id, role)"
      )
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeTripRow(data as unknown as Record<string, unknown>, userId);
  },

  async updateTrip(
    tripId: string,
    userId: string,
    input: TripUpsertInput
  ): Promise<TripWithRelations> {
    const supabase = getSupabaseClient();

    const { data: existingTrip, error: existingErr } = await supabase
      .from("trips")
      .select("id, user_id, status")
      .eq("id", tripId)
      .maybeSingle();

    if (existingErr) {
      throw new Error(mapAuthError(existingErr));
    }
    if (!existingTrip) {
      throw new Error("Trip not found.");
    }
    if (existingTrip.user_id !== userId) {
      throw new Error("Only the trip owner can edit trip details.");
    }

    const { data: destExists, error: destError } = await supabase
      .from("destinations")
      .select("id")
      .eq("id", input.destination_id)
      .maybeSingle();

    if (destError) {
      throw new Error(mapAuthError(destError));
    }
    if (!destExists) {
      throw new Error("The selected destination could not be found.");
    }

    const nextStatus = computeTripStatus(
      input.start_date,
      input.end_date,
      existingTrip.status
    );

    const preferencesPayload: Json = {
      tags: input.preference_tags,
      budgetNotes: input.budget_notes?.trim() ?? "",
      specialRequirements: input.special_requirements?.trim() ?? "",
    };

    const { data, error } = await supabase
      .from("trips")
      .update({
        destination_id: input.destination_id,
        trip_name: input.trip_name.trim(),
        starting_location: input.starting_location.trim(),
        start_date: input.start_date,
        end_date: input.end_date,
        number_of_travellers: input.number_of_travellers,
        estimated_budget: roundCurrencyAmount(input.estimated_budget),
        currency: input.currency,
        travel_preferences: preferencesPayload,
        description: input.description?.trim() || null,
        status: nextStatus,
      })
      .eq("id", tripId)
      .eq("user_id", userId)
      .select(
        "*, destinations(id, name, country, state, city, image_url, category, estimated_daily_budget, latitude, longitude), trip_members(user_id, role)"
      )
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeTripRow(data as unknown as Record<string, unknown>, userId);
  },

  async cancelTrip(tripId: string, userId: string): Promise<TripWithRelations> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("trips")
      .update({ status: "cancelled" })
      .eq("id", tripId)
      .eq("user_id", userId)
      .select(
        "*, destinations(id, name, country, state, city, image_url, category, estimated_daily_budget, latitude, longitude), trip_members(user_id, role)"
      )
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeTripRow(data as unknown as Record<string, unknown>, userId);
  },

  async deleteTrip(tripId: string, userId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("trips")
      .delete()
      .eq("id", tripId)
      .eq("user_id", userId);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },
};

