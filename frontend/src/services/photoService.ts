import { getSupabaseClient } from "@/integrations/supabase/client";
import { uuidSchema } from "@/schemas/destinationSchemas";
import type { TravelPhotoItem } from "@/types/journal";
import { mapAuthError } from "@/utils/errorMapper";
import {
  validateTravelPhotoFile,
  verifyImageMagicBytes,
} from "@/utils/imageValidation";

const TRAVEL_PHOTOS_BUCKET = "travel-photos";

function getImageExtension(file: File): string {
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

async function attachSignedUrls(
  rows: TravelPhotoItem[]
): Promise<TravelPhotoItem[]> {
  if (rows.length === 0) return [];
  const supabase = getSupabaseClient();

  const pathsToSign = rows
    .map((r) => r.storage_path || r.image_url)
    .filter((p): p is string => Boolean(p && !p.startsWith("http")));

  const urlMap = new Map<string, string>();
  if (pathsToSign.length > 0) {
    const { data, error } = await supabase.storage
      .from(TRAVEL_PHOTOS_BUCKET)
      .createSignedUrls(pathsToSign, 60 * 15);

    if (!error && data) {
      for (const entry of data) {
        if (entry.path && entry.signedUrl) {
          urlMap.set(entry.path, entry.signedUrl);
        }
      }
    }
  }

  return rows.map((row) => {
    const key = row.storage_path || row.image_url;
    return {
      ...row,
      signedUrl: key.startsWith("http")
        ? key
        : urlMap.get(key) ?? null,
    };
  });
}

export const photoService = {
  async listAccessiblePhotos(): Promise<TravelPhotoItem[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("travel_photos")
      .select("*")
      .order("uploaded_at", { ascending: false })
      .limit(200);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return attachSignedUrls((data ?? []) as TravelPhotoItem[]);
  },

  async listPhotosByJournalEntry(
    journalEntryId: string
  ): Promise<TravelPhotoItem[]> {
    const parsed = uuidSchema.safeParse(journalEntryId);
    if (!parsed.success) return [];

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("travel_photos")
      .select("*")
      .eq("journal_entry_id", parsed.data)
      .order("display_order", { ascending: true })
      .order("uploaded_at", { ascending: false });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return attachSignedUrls((data ?? []) as TravelPhotoItem[]);
  },

  async uploadPhoto(
    userId: string,
    file: File,
    metadata: {
      tripId?: string | null;
      journalEntryId?: string | null;
      caption?: string | null;
      altText?: string | null;
      displayOrder?: number;
    }
  ): Promise<TravelPhotoItem> {
    const validationErr = validateTravelPhotoFile(file);
    if (validationErr) {
      throw new Error(validationErr);
    }

    const validMagic = await verifyImageMagicBytes(file);
    if (!validMagic) {
      throw new Error(
        `"${file.name}" failed image signature verification. Upload a valid JPEG, PNG, or WebP file.`
      );
    }

    const supabase = getSupabaseClient();
    const ext = getImageExtension(file);
    const uniqueName =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}`;
    const folderSegment = metadata.tripId || "journal";
    const storagePath = `${userId}/${folderSegment}/${uniqueName}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from(TRAVEL_PHOTOS_BUCKET)
      .upload(storagePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadErr) {
      throw new Error(mapAuthError(uploadErr));
    }

    const { data, error: dbErr } = await supabase
      .from("travel_photos")
      .insert({
        user_id: userId,
        trip_id: metadata.tripId || null,
        journal_entry_id: metadata.journalEntryId || null,
        image_url: storagePath,
        storage_path: storagePath,
        caption: metadata.caption?.trim() || null,
        alt_text: metadata.altText?.trim() || null,
        display_order: metadata.displayOrder ?? 0,
      })
      .select("*")
      .single();

    if (dbErr) {
      await supabase.storage.from(TRAVEL_PHOTOS_BUCKET).remove([storagePath]);
      throw new Error(mapAuthError(dbErr));
    }

    const [signed] = await attachSignedUrls([data as TravelPhotoItem]);
    return signed;
  },

  async updatePhotoMetadata(
    photoId: string,
    userId: string,
    updates: { caption?: string | null; altText?: string | null }
  ): Promise<TravelPhotoItem> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("travel_photos")
      .update({
        caption: updates.caption?.trim() || null,
        alt_text: updates.altText?.trim() || null,
      })
      .eq("id", photoId)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    const [signed] = await attachSignedUrls([data as TravelPhotoItem]);
    return signed;
  },

  async deletePhoto(
    photoId: string,
    userId: string,
    storagePath?: string | null
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("travel_photos")
      .delete()
      .eq("id", photoId)
      .eq("user_id", userId);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    if (storagePath && !storagePath.startsWith("http")) {
      await supabase.storage.from(TRAVEL_PHOTOS_BUCKET).remove([storagePath]);
    }
  },
};

