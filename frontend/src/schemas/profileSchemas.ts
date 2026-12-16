import { z } from "zod";
import { usernameSchema } from "@/schemas/authSchemas";

export const ALLOWED_AVATAR_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (matches Storage bucket)

export const editProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120),
  username: usernameSchema,
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .regex(/^[+0-9()\s-]*$/, "Phone number contains invalid characters")
    .optional()
    .or(z.literal("")),
  bio: z.string().trim().max(500, "Bio must be 500 characters or fewer").optional().or(z.literal("")),
  country: z.string().trim().max(100, "Country name is too long").optional().or(z.literal("")),
  preferred_travel_style: z.string().trim().max(80).optional().or(z.literal("")),
  preferred_destinations_text: z
    .string()
    .trim()
    .max(500, "Preferred destinations list is too long")
    .optional()
    .or(z.literal("")),
});

export type EditProfileFormValues = z.infer<typeof editProfileSchema>;

export function validateAvatarFile(file: File): string | null {
  if (
    !ALLOWED_AVATAR_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_AVATAR_MIME_TYPES)[number]
    )
  ) {
    return "Please select a JPEG, PNG, or WebP image file.";
  }

  if (file.size > MAX_AVATAR_SIZE_BYTES) {
    return "Profile picture must be 5 MB or smaller.";
  }

  return null;
}

