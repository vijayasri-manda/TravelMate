import { z } from "zod";
import { SUPPORTED_CURRENCIES } from "@/types/trip";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const tripFormSchema = z
  .object({
    trip_name: z
      .string()
      .trim()
      .min(2, "Trip name must be at least 2 characters")
      .max(150, "Trip name must be 150 characters or fewer"),
    destination_id: z
      .string()
      .uuid("Please select a destination from the catalog"),
    starting_location: z
      .string()
      .trim()
      .min(2, "Starting location is required")
      .max(150, "Starting location is too long"),
    start_date: z
      .string()
      .regex(isoDateRegex, "Please choose a valid start date"),
    end_date: z
      .string()
      .regex(isoDateRegex, "Please choose a valid end date"),
    number_of_travellers: z
      .number({ message: "Enter a valid number of travellers" })
      .int("Number of travellers must be a whole number")
      .min(1, "At least 1 traveller is required")
      .max(100, "Maximum 100 travellers per trip"),
    estimated_budget: z
      .number({ message: "Enter a valid budget amount" })
      .min(0, "Estimated budget cannot be negative")
      .max(100000000, "Budget exceeds maximum allowed limit"),
    currency: z.enum(SUPPORTED_CURRENCIES, {
      message: "Please select a supported currency",
    }),
    budget_notes: z
      .string()
      .trim()
      .max(400, "Budget notes must be 400 characters or fewer")
      .optional()
      .or(z.literal("")),
    preference_tags: z.array(z.string()),
    description: z
      .string()
      .trim()
      .max(2000, "Description must be 2000 characters or fewer")
      .optional()
      .or(z.literal("")),
    special_requirements: z
      .string()
      .trim()
      .max(600, "Special requirements must be 600 characters or fewer")
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => data.end_date >= data.start_date, {
    message: "End date cannot be earlier than start date",
    path: ["end_date"],
  });

export type TripFormValues = z.infer<typeof tripFormSchema>;

export const addTripMemberSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Enter a registered email address or username")
    .max(254),
  role: z.enum(["editor", "viewer"]),
});

export type AddTripMemberFormValues = z.infer<typeof addTripMemberSchema>;
