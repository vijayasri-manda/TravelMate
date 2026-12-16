import { z } from "zod";
import { JOURNAL_STATUSES, JOURNAL_VISIBILITIES } from "@/types/database.types";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const journalFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Journal title must be at least 3 characters")
      .max(180, "Journal title must be 180 characters or fewer"),
    content: z
      .string()
      .max(25000, "Journal content exceeds 25,000 characters"),
    entry_date: z
      .string()
      .regex(isoDateRegex, "Please choose a valid journal date (YYYY-MM-DD)"),
    trip_id: z.string().uuid().optional().or(z.literal("")),
    destination_id: z.string().uuid().optional().or(z.literal("")),
    location_name: z
      .string()
      .trim()
      .max(180, "Location name is too long")
      .optional()
      .or(z.literal("")),
    tags_text: z
      .string()
      .trim()
      .max(300, "Tags list is too long")
      .optional()
      .or(z.literal("")),
    visibility: z.enum(JOURNAL_VISIBILITIES),
    status: z.enum(JOURNAL_STATUSES),
  })
  .refine(
    (data) => {
      if (data.status === "published") {
        return data.content.trim().length >= 10;
      }
      return true;
    },
    {
      message: "Published journal entries require at least 10 characters of content",
      path: ["content"],
    }
  )
  .refine(
    (data) => {
      if (data.status === "draft" && data.visibility === "public") {
        return false;
      }
      return true;
    },
    {
      message: "Draft entries cannot be set to public visibility",
      path: ["visibility"],
    }
  );

export type JournalFormValues = z.infer<typeof journalFormSchema>;

export const photoCaptionSchema = z.object({
  caption: z
    .string()
    .trim()
    .max(300, "Caption must be 300 characters or fewer")
    .optional()
    .or(z.literal("")),
  alt_text: z
    .string()
    .trim()
    .max(200, "Alt text must be 200 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export type PhotoCaptionValues = z.infer<typeof photoCaptionSchema>;

