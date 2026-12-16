import { getSupabaseClient } from "@/integrations/supabase/client";
import { validateAvatarFile } from "@/schemas/profileSchemas";
import type { ProfileUpdatePayload, UserProfile } from "@/types/profile";
import { mapAuthError } from "@/utils/errorMapper";

const AVATAR_BUCKET = "avatars";

function extractAvatarStoragePath(avatarUrl: string | null): string | null {
  if (!avatarUrl) return null;
  const marker = `/storage/v1/object/public/${AVATAR_BUCKET}/`;
  const idx = avatarUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(avatarUrl.slice(idx + marker.length).split("?")[0]);
}

function getFileExtension(file: File): string {
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

export const profileService = {
  async getProfile(userId: string): Promise<UserProfile | null> {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return data;
  },

  /**
   * Updates only mutable user-owned profile fields.
   * Protected identity/ownership columns (id, email, created_at) are excluded.
   */
  async updateProfile(
    userId: string,
    payload: ProfileUpdatePayload
  ): Promise<UserProfile> {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: payload.full_name,
        username: payload.username,
        phone: payload.phone,
        bio: payload.bio,
        country: payload.country,
        preferred_travel_style: payload.preferred_travel_style,
        preferred_destinations: payload.preferred_destinations,
      })
      .eq("id", userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return data;
  },

  async uploadAvatar(
    userId: string,
    file: File,
    previousAvatarUrl?: string | null
  ): Promise<UserProfile> {
    const validationError = validateAvatarFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    const supabase = getSupabaseClient();
    const ext = getFileExtension(file);
    const uniqueName =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}`;
    const storagePath = `${userId}/${uniqueName}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(storagePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(mapAuthError(uploadError));
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(storagePath);

    const { data: updatedProfile, error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: publicUrl })
      .eq("id", userId)
      .select("*")
      .single();

    if (updateError) {
      // Clean up orphaned upload if database update failed
      await supabase.storage.from(AVATAR_BUCKET).remove([storagePath]);
      throw new Error(mapAuthError(updateError));
    }

    const oldPath = extractAvatarStoragePath(previousAvatarUrl ?? null);
    if (oldPath && oldPath.startsWith(`${userId}/`) && oldPath !== storagePath) {
      await supabase.storage.from(AVATAR_BUCKET).remove([oldPath]);
    }

    return updatedProfile;
  },

  async removeAvatar(
    userId: string,
    currentAvatarUrl: string | null
  ): Promise<UserProfile> {
    const supabase = getSupabaseClient();
    const oldPath = extractAvatarStoragePath(currentAvatarUrl);

    if (oldPath && oldPath.startsWith(`${userId}/`)) {
      const { error: storageError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .remove([oldPath]);
      if (storageError) {
        throw new Error(mapAuthError(storageError));
      }
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({ avatar_url: null })
      .eq("id", userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return data;
  },
};

