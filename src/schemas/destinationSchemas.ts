import { z } from "zod";
import { DESTINATION_CATEGORIES } from "@/types/database.types";

export const uuidSchema = z.string().uuid("Invalid destination identifier");

export const destinationFilterQuerySchema = z
  .object({
    search: z.string().trim().max(120).default(""),
    category: z.enum(DESTINATION_CATEGORIES).or(z.literal("")).default(""),
    country: z.string().trim().max(100).default(""),
    state: z.string().trim().max(100).default(""),
    city: z.string().trim().max(100).default(""),
    minBudget: z.number().min(0).nullable().default(null),
    maxBudget: z.number().min(0).nullable().default(null),
    minRating: z.number().min(0).max(5).nullable().default(null),
    travelStyle: z.string().trim().max(80).default(""),
    page: z.number().int().min(1).default(1),
  })
  .refine(
    (data) => {
      if (data.minBudget !== null && data.maxBudget !== null) {
        return data.maxBudget >= data.minBudget;
      }
      return true;
    },
    {
      message: "Maximum budget must be greater than or equal to minimum budget",
      path: ["maxBudget"],
    }
  );

