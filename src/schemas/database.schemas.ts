import { z } from "zod";
import {
  DESTINATION_CATEGORIES,
  EXPENSE_CATEGORIES,
  TRIP_MEMBER_ROLES,
  TRIP_STATUSES,
} from "@/types/database.types";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^\d{2}:\d{2}(:\d{2})?$/;

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(40)
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Username may only contain letters, numbers, underscores, dots, and hyphens"
    )
    .nullable()
    .optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  avatar_url: z.string().url("Invalid avatar URL").nullable().optional(),
});

export const destinationSchema = z.object({
  name: z.string().trim().min(2).max(150),
  country: z.string().trim().min(2).max(100),
  state: z.string().trim().max(100).default(""),
  city: z.string().trim().max(100).default(""),
  description: z.string().trim().min(10).max(2000),
  category: z.enum(DESTINATION_CATEGORIES),
  image_url: z.string().url(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  estimated_daily_budget: z.number().min(0),
  best_time_to_visit: z.string().trim().min(2).max(120),
  is_featured: z.boolean().default(false),
});

export const tripCreateSchema = z
  .object({
    destination_id: z.string().uuid().nullable().optional(),
    trip_name: z.string().trim().min(2, "Trip name is required").max(150),
    starting_location: z
      .string()
      .trim()
      .min(2, "Starting location is required")
      .max(150),
    start_date: z.string().regex(isoDateRegex, "Invalid start date (YYYY-MM-DD)"),
    end_date: z.string().regex(isoDateRegex, "Invalid end date (YYYY-MM-DD)"),
    number_of_travellers: z
      .number()
      .int("Number of travellers must be a whole number")
      .min(1, "At least 1 traveller is required")
      .max(100),
    estimated_budget: z
      .number()
      .min(0, "Estimated budget cannot be negative"),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .length(3, "Currency must be a 3-letter ISO code"),
    travel_preferences: z.record(z.string(), z.unknown()).default({}),
    description: z.string().trim().max(2000).nullable().optional(),
    status: z.enum(TRIP_STATUSES).default("planned"),
  })
  .refine((data) => data.end_date >= data.start_date, {
    message: "End date must not be earlier than start date",
    path: ["end_date"],
  });

export const tripMemberSchema = z.object({
  trip_id: z.string().uuid(),
  user_id: z.string().uuid(),
  role: z.enum(TRIP_MEMBER_ROLES).default("viewer"),
});

export const itineraryCreateSchema = z
  .object({
    trip_id: z.string().uuid(),
    destination_id: z.string().uuid().nullable().optional(),
    activity_name: z.string().trim().min(2, "Activity name is required").max(160),
    activity_description: z.string().trim().max(1500).nullable().optional(),
    activity_date: z.string().regex(isoDateRegex, "Invalid date (YYYY-MM-DD)"),
    start_time: z
      .string()
      .regex(timeRegex, "Invalid start time (HH:MM)")
      .nullable()
      .optional(),
    end_time: z
      .string()
      .regex(timeRegex, "Invalid end time (HH:MM)")
      .nullable()
      .optional(),
    location_name: z.string().trim().max(200).nullable().optional(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    estimated_cost: z
      .number()
      .min(0, "Estimated cost cannot be negative")
      .default(0),
    display_order: z.number().int().min(0).default(0),
  })
  .refine(
    (data) => {
      if (!data.start_time || !data.end_time) return true;
      return data.end_time >= data.start_time;
    },
    {
      message: "End time must not be earlier than start time",
      path: ["end_time"],
    }
  );

export const expenseCreateSchema = z.object({
  trip_id: z.string().uuid(),
  category: z.enum(EXPENSE_CATEGORIES),
  amount: z.number().positive("Expense amount must be greater than zero"),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, "Currency must be a 3-letter ISO code")
    .default("USD"),
  description: z.string().trim().max(500).nullable().optional(),
  expense_date: z.string().regex(isoDateRegex, "Invalid expense date (YYYY-MM-DD)"),
  receipt_url: z.string().url("Invalid receipt URL").nullable().optional(),
});

export const reviewCreateSchema = z.object({
  destination_id: z.string().uuid(),
  rating: z
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
  review_text: z.string().trim().max(2000).nullable().optional(),
});

export const travelPhotoCreateSchema = z.object({
  trip_id: z.string().uuid(),
  image_url: z.string().min(1, "Image URL or storage path is required"),
  caption: z.string().trim().max(400).nullable().optional(),
});
