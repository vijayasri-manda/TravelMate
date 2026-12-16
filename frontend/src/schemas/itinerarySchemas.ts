import { z } from "zod";
import { ACTIVITY_CATEGORIES } from "@/types/database.types";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^\d{2}:\d{2}(:\d{2})?$/;

export function createActivityFormSchema(
  tripStartDate: string,
  tripEndDate: string
) {
  return z
    .object({
      activity_name: z
        .string()
        .trim()
        .min(2, "Activity name must be at least 2 characters")
        .max(160, "Activity name must be 160 characters or fewer"),
      category: z.enum(ACTIVITY_CATEGORIES, {
        message: "Select an activity category",
      }),
      activity_description: z
        .string()
        .trim()
        .max(1500, "Description must be 1500 characters or fewer")
        .optional()
        .or(z.literal("")),
      activity_date: z
        .string()
        .regex(isoDateRegex, "Select a valid date (YYYY-MM-DD)"),
      start_time: z
        .string()
        .regex(timeRegex, "Enter a valid start time (HH:MM)")
        .optional()
        .or(z.literal("")),
      end_time: z
        .string()
        .regex(timeRegex, "Enter a valid end time (HH:MM)")
        .optional()
        .or(z.literal("")),
      location_name: z
        .string()
        .trim()
        .max(200, "Location name is too long")
        .optional()
        .or(z.literal("")),
      latitude: z
        .string()
        .trim()
        .optional()
        .or(z.literal(""))
        .refine(
          (val) => {
            if (!val) return true;
            const n = Number(val);
            return !Number.isNaN(n) && n >= -90 && n <= 90;
          },
          { message: "Latitude must be between -90 and 90" }
        ),
      longitude: z
        .string()
        .trim()
        .optional()
        .or(z.literal(""))
        .refine(
          (val) => {
            if (!val) return true;
            const n = Number(val);
            return !Number.isNaN(n) && n >= -180 && n <= 180;
          },
          { message: "Longitude must be between -180 and 180" }
        ),
      estimated_cost: z
        .number({ message: "Enter a valid estimated cost" })
        .min(0, "Estimated cost cannot be negative")
        .max(10000000, "Estimated cost exceeds allowed maximum"),
    })
    .refine(
      (data) =>
        data.activity_date >= tripStartDate && data.activity_date <= tripEndDate,
      {
        message: `Activity date must be within the trip dates (${tripStartDate} to ${tripEndDate})`,
        path: ["activity_date"],
      }
    )
    .refine(
      (data) => {
        if (!data.start_time || !data.end_time) return true;
        return data.end_time.slice(0, 5) > data.start_time.slice(0, 5);
      },
      {
        message: "End time must be later than start time",
        path: ["end_time"],
      }
    );
}

export type ActivityFormValues = z.infer<
  ReturnType<typeof createActivityFormSchema>
>;

