import { getSupabaseClient } from "@/integrations/supabase/client";
import type { TripMemberRole } from "@/types/database.types";
import type { TripMemberWithProfile } from "@/types/trip";
import { mapAuthError } from "@/utils/errorMapper";

export const tripMemberService = {
  async getTripMembers(tripId: string): Promise<TripMemberWithProfile[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("trip_members")
      .select(
        "id, trip_id, user_id, role, joined_at, profiles(full_name, username, avatar_url)"
      )
      .eq("trip_id", tripId)
      .order("joined_at", { ascending: true });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) => {
      const profileData = Array.isArray(row.profiles)
        ? row.profiles[0]
        : row.profiles;
      return {
        id: row.id,
        trip_id: row.trip_id,
        user_id: row.user_id,
        role: row.role as TripMemberRole,
        joined_at: row.joined_at,
        full_name: profileData?.full_name?.trim() || "TravelMate User",
        username: profileData?.username ?? null,
        avatar_url: profileData?.avatar_url ?? null,
      };
    });
  },

  async addTripMember(
    tripId: string,
    identifier: string,
    role: "editor" | "viewer"
  ): Promise<TripMemberWithProfile> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc("add_trip_member_by_identifier", {
      p_trip_id: tripId,
      p_identifier: identifier.trim(),
      p_role: role,
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    const inserted = Array.isArray(data) ? data[0] : data;
    if (!inserted) {
      throw new Error("Unable to add member to this trip.");
    }

    return {
      id: inserted.id,
      trip_id: inserted.trip_id,
      user_id: inserted.user_id,
      role: inserted.role as TripMemberRole,
      joined_at: inserted.joined_at,
      full_name: inserted.full_name?.trim() || "TravelMate User",
      username: inserted.username ?? null,
      avatar_url: inserted.avatar_url ?? null,
    };
  },

  async updateMemberRole(
    memberId: string,
    role: "editor" | "viewer"
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("trip_members")
      .update({ role })
      .eq("id", memberId);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async removeMember(memberId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("trip_members")
      .delete()
      .eq("id", memberId);

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },
};

