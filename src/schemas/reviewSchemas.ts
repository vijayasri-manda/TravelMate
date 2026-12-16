import { z } from "zod";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const reviewFormSchema = z.object({
  title: z
    .string()
    .trim()
    .max(140, "Review title must be 140 characters or fewer")
    .optional()
    .or(z.literal("")),
  rating: z
    .number({ message: "Select a star rating from 1 to 5" })
    .int("Rating must be a whole number")
    .min(1, "Please select a rating between 1 and 5")
    .max(5, "Rating cannot exceed 5 stars"),
  review_text: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters in your written review")
    .max(2000, "Review must be 2000 characters or fewer"),
  visit_date: z
    .string()
    .regex(isoDateRegex, "Enter a valid visit date (YYYY-MM-DD)")
    .optional()
    .or(z.literal("")),
});

export type ReviewFormValues = z.infer<typeof reviewFormSchema>;

