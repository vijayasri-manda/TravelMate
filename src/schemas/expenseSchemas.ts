import { z } from "zod";
import { EXPENSE_CATEGORIES } from "@/types/database.types";
import { SUPPORTED_CURRENCIES } from "@/types/trip";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ALLOWED_RECEIPT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const MAX_RECEIPT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const expenseFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(2, "Expense title or description must be at least 2 characters")
    .max(500, "Description must be 500 characters or fewer"),
  category: z.enum(EXPENSE_CATEGORIES, {
    message: "Please select an expense category",
  }),
  amount: z
    .number({ message: "Enter a valid expense amount" })
    .positive("Expense amount must be greater than zero")
    .max(100000000, "Amount exceeds maximum allowed limit"),
  currency: z.enum(SUPPORTED_CURRENCIES, {
    message: "Please select a supported currency",
  }),
  expense_date: z
    .string()
    .regex(isoDateRegex, "Please choose a valid expense date (YYYY-MM-DD)"),
});

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

export function validateReceiptFile(file: File): string | null {
  if (
    !ALLOWED_RECEIPT_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_RECEIPT_MIME_TYPES)[number]
    )
  ) {
    return "Receipts must be a JPEG, PNG, WebP image, or PDF document.";
  }

  if (file.size > MAX_RECEIPT_SIZE_BYTES) {
    return "Receipt file size must be 10 MB or smaller.";
  }

  return null;
}

