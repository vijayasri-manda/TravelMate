import { getSupabaseClient } from "@/integrations/supabase/client";
import { uuidSchema } from "@/schemas/destinationSchemas";
import type { JournalStatus, JournalVisibility } from "@/types/database.types";
import type {
  JournalEntryWithRelations,
  JournalUpsertInput,
} from "@/types/journal";
import { mapAuthError } from "@/utils/errorMapper";

function normalizeJournalEntry(
  row: Record<string, unknown>
): JournalEntryWithRelations {
  const profileRaw = Array.isArray(row.profiles)
    ? row.profiles[0]
    : row.profiles;
  const profile =
    profileRaw && typeof profileRaw === "object"
      ? (profileRaw as Record<string, unknown>)
      : null;

  const destRaw = Array.isArray(row.destinations)
    ? row.destinations[0]
    : row.destinations;
  const dest =
    destRaw && typeof destRaw === "object"
      ? (destRaw as Record<string, unknown>)
      : null;

  const tripRaw = Array.isArray(row.trips) ? row.trips[0] : row.trips;
  const trip =
    tripRaw && typeof tripRaw === "object"
      ? (tripRaw as Record<string, unknown>)
      : null;

  return {
    id: String(row.id),
    user_id: String(row.user_id),
    trip_id: row.trip_id ? String(row.trip_id) : null,
    destination_id: row.destination_id ? String(row.destination_id) : null,
    title: String(row.title ?? ""),
    content: String(row.content ?? ""),
    entry_date: String(row.entry_date),
    location_name: row.location_name ? String(row.location_name) : null,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    visibility: (row.visibility as JournalVisibility) ?? "private",
    status: (row.status as JournalStatus) ?? "draft",
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    published_at: row.published_at ? String(row.published_at) : null,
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
    destination: dest
      ? {
          id: String(dest.id),
          name: String(dest.name ?? ""),
          country: String(dest.country ?? ""),
          city: String(dest.city ?? ""),
          image_url: String(dest.image_url ?? ""),
        }
      : null,
    trip: trip
      ? {
          id: String(trip.id),
          trip_name: String(trip.trip_name ?? ""),
          start_date: String(trip.start_date ?? ""),
          end_date: String(trip.end_date ?? ""),
        }
      : null,
  };
}

const JOURNAL_SELECT =
  "*, profiles(full_name, username, avatar_url), destinations(id, name, country, city, image_url), trips(id, trip_name, start_date, end_date)";

export const journalService = {
  async listEntries(): Promise<JournalEntryWithRelations[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("journal_entries")
      .select(JOURNAL_SELECT)
      .order("entry_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeJournalEntry(row as unknown as Record<string, unknown>)
    );
  },

  async getEntryById(
    entryId: string
  ): Promise<JournalEntryWithRelations | null> {
    const parsed = uuidSchema.safeParse(entryId);
    if (!parsed.success) return null;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("journal_entries")
      .select(JOURNAL_SELECT)
      .eq("id", parsed.data)
      .maybeSingle();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    if (!data) return null;
    return normalizeJournalEntry(data as unknown as Record<string, unknown>);
  },

  async createEntry(
    userId: string,
    input: JournalUpsertInput
  ): Promise<JournalEntryWithRelations> {
    const supabase = getSupabaseClient();
    const isPublishing = input.status === "published";
    const effectiveVisibility: JournalVisibility =
      input.status === "draft" && input.visibility === "public"
        ? "private"
        : input.visibility;

    const { data, error } = await supabase
      .from("journal_entries")
      .insert({
        user_id: userId,
        trip_id: input.trip_id || null,
        destination_id: input.destination_id || null,
        title: input.title.trim(),
        content: input.content,
        entry_date: input.entry_date,
        location_name: input.location_name?.trim() || null,
        tags: input.tags,
        visibility: effectiveVisibility,
        status: input.status,
        published_at: isPublishing ? new Date().toISOString() : null,
      })
      .select(JOURNAL_SELECT)
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeJournalEntry(data as unknown as Record<string, unknown>);
  },

  async updateEntry(
    entryId: string,
    userId: string,
    input: JournalUpsertInput,
    existingPublishedAt?: string | null
  ): Promise<JournalEntryWithRelations> {
    const supabase = getSupabaseClient();
    const isPublishing = input.status === "published";
    const effectiveVisibility: JournalVisibility =
      input.status === "draft" && input.visibility === "public"
        ? "private"
        : input.visibility;

    const { data, error } = await supabase
      .from("journal_entries")
      .update({
        trip_id: input.trip_id || null,
        destination_id: input.destination_id || null,
        title: input.title.trim(),
        content: input.content,
        entry_date: input.entry_date,
        location_name: input.location_name?.trim() || null,
        tags: input.tags,
        visibility: effectiveVisibility,
        status: input.status,
        published_at: isPublishing
          ? existingPublishedAt || new Date().toISOString()
          : null,
      })
      .eq("id", entryId)
      .eq("user_id", userId)
      .select(JOURNAL_SELECT)
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return normalizeJournalEntry(data as unknown as Record<string, unknown>);
  },

  async deleteEntry(entryId: string, userId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", entryId)
      .eq("user_id", userId);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },
};

