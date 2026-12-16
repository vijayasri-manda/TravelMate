import { getSupabaseClient } from "@/integrations/supabase/client";
import { uuidSchema } from "@/schemas/destinationSchemas";
import { validateReceiptFile } from "@/schemas/expenseSchemas";
import type { ExpenseCategory } from "@/types/database.types";
import type {
  ExpenseUpsertInput,
  ExpenseWithAuthor,
} from "@/types/expense";
import { toCurrencyMinorUnits, fromCurrencyMinorUnits } from "@/utils/currencyHelpers";
import { mapAuthError } from "@/utils/errorMapper";

const RECEIPT_BUCKET = "receipts";

function normalizeExpenseRow(row: Record<string, unknown>): ExpenseWithAuthor {
  const currency = String(row.currency ?? "USD").toUpperCase();
  const amount = fromCurrencyMinorUnits(
    toCurrencyMinorUnits(Number(row.amount ?? 0), currency),
    currency
  );

  const profileRaw = Array.isArray(row.profiles)
    ? row.profiles[0]
    : row.profiles;
  const profile =
    profileRaw && typeof profileRaw === "object"
      ? (profileRaw as Record<string, unknown>)
      : null;

  return {
    id: String(row.id),
    trip_id: String(row.trip_id),
    user_id: String(row.user_id),
    category: String(row.category) as ExpenseCategory,
    amount,
    currency,
    description: row.description ? String(row.description) : null,
    expense_date: String(row.expense_date),
    receipt_url: row.receipt_url ? String(row.receipt_url) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    author: {
      full_name:
        typeof profile?.full_name === "string" && profile.full_name.trim()
          ? profile.full_name.trim()
          : "TravelMate Member",
      username:
        typeof profile?.username === "string" ? profile.username : null,
      avatar_url:
        typeof profile?.avatar_url === "string" ? profile.avatar_url : null,
    },
  };
}

function getReceiptExtension(file: File): string {
  if (file.type === "application/pdf") return "pdf";
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

export const expenseService = {
  async listByTripId(tripId: string): Promise<ExpenseWithAuthor[]> {
    const parsed = uuidSchema.safeParse(tripId);
    if (!parsed.success) return [];

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("expenses")
      .select("*, profiles(full_name, username, avatar_url)")
      .eq("trip_id", parsed.data)
      .order("expense_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1000);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return (data ?? []).map((row) =>
      normalizeExpenseRow(row as unknown as Record<string, unknown>)
    );
  },

  async getById(expenseId: string): Promise<ExpenseWithAuthor | null> {
    const parsed = uuidSchema.safeParse(expenseId);
    if (!parsed.success) return null;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("expenses")
      .select("*, profiles(full_name, username, avatar_url)")
      .eq("id", parsed.data)
      .maybeSingle();

    if (error) {
      throw new Error(mapAuthError(error));
    }

    if (!data) return null;
    return normalizeExpenseRow(data as unknown as Record<string, unknown>);
  },

  async uploadReceipt(
    userId: string,
    tripId: string,
    file: File
  ): Promise<string> {
    const validationErr = validateReceiptFile(file);
    if (validationErr) {
      throw new Error(validationErr);
    }

    const supabase = getSupabaseClient();
    const ext = getReceiptExtension(file);
    const uniqueName =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}`;
    const storagePath = `${userId}/${tripId}/${uniqueName}.${ext}`;

    const { error } = await supabase.storage
      .from(RECEIPT_BUCKET)
      .upload(storagePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return storagePath;
  },

  async removeReceiptObject(storagePath: string | null | undefined): Promise<void> {
    if (!storagePath || storagePath.startsWith("http")) return;
    const supabase = getSupabaseClient();
    await supabase.storage.from(RECEIPT_BUCKET).remove([storagePath]);
  },

  async getSignedReceiptUrl(
    storagePath: string,
    expiresInSeconds: number = 300
  ): Promise<string> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.storage
      .from(RECEIPT_BUCKET)
      .createSignedUrl(storagePath, expiresInSeconds);

    if (error || !data?.signedUrl) {
      throw new Error(
        error ? mapAuthError(error) : "Unable to generate receipt access URL."
      );
    }

    return data.signedUrl;
  },

  async createExpense(
    userId: string,
    tripId: string,
    input: ExpenseUpsertInput,
    receiptFile?: File | null
  ): Promise<ExpenseWithAuthor> {
    const supabase = getSupabaseClient();

    // Confirm trip exists & is accessible before uploading receipt
    const { data: tripExists, error: tripErr } = await supabase
      .from("trips")
      .select("id")
      .eq("id", tripId)
      .maybeSingle();

    if (tripErr) {
      throw new Error(mapAuthError(tripErr));
    }
    if (!tripExists) {
      throw new Error("Trip not found or access restricted.");
    }

    let uploadedPath: string | null = null;
    if (receiptFile) {
      uploadedPath = await this.uploadReceipt(userId, tripId, receiptFile);
    }

    const roundedAmount = fromCurrencyMinorUnits(
      toCurrencyMinorUnits(input.amount, input.currency),
      input.currency
    );

    const { data, error } = await supabase
      .from("expenses")
      .insert({
        trip_id: tripId,
        user_id: userId,
        category: input.category,
        amount: roundedAmount,
        currency: input.currency,
        description: input.description.trim(),
        expense_date: input.expense_date,
        receipt_url: uploadedPath,
      })
      .select("*, profiles(full_name, username, avatar_url)")
      .single();

    if (error) {
      if (uploadedPath) {
        await this.removeReceiptObject(uploadedPath);
      }
      throw new Error(mapAuthError(error));
    }

    return normalizeExpenseRow(data as unknown as Record<string, unknown>);
  },

  async updateExpense(
    expenseId: string,
    userId: string,
    tripId: string,
    input: ExpenseUpsertInput,
    receiptOptions?: {
      newFile?: File | null;
      removeExisting?: boolean;
      existingPath?: string | null;
    }
  ): Promise<ExpenseWithAuthor> {
    const supabase = getSupabaseClient();

    let nextReceiptPath = receiptOptions?.existingPath ?? null;
    let newlyUploadedPath: string | null = null;

    if (receiptOptions?.newFile) {
      newlyUploadedPath = await this.uploadReceipt(
        userId,
        tripId,
        receiptOptions.newFile
      );
      nextReceiptPath = newlyUploadedPath;
    } else if (receiptOptions?.removeExisting) {
      nextReceiptPath = null;
    }

    const roundedAmount = fromCurrencyMinorUnits(
      toCurrencyMinorUnits(input.amount, input.currency),
      input.currency
    );

    const { data, error } = await supabase
      .from("expenses")
      .update({
        category: input.category,
        amount: roundedAmount,
        currency: input.currency,
        description: input.description.trim(),
        expense_date: input.expense_date,
        receipt_url: nextReceiptPath,
      })
      .eq("id", expenseId)
      .select("*, profiles(full_name, username, avatar_url)")
      .single();

    if (error) {
      if (newlyUploadedPath) {
        await this.removeReceiptObject(newlyUploadedPath);
      }
      throw new Error(mapAuthError(error));
    }

    if (
      (newlyUploadedPath || receiptOptions?.removeExisting) &&
      receiptOptions?.existingPath
    ) {
      await this.removeReceiptObject(receiptOptions.existingPath);
    }

    return normalizeExpenseRow(data as unknown as Record<string, unknown>);
  },

  async deleteExpense(
    expenseId: string,
    receiptPath?: string | null
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", expenseId);

    if (error) {
      throw new Error(mapAuthError(error));
    }

    if (receiptPath) {
      await this.removeReceiptObject(receiptPath);
    }
  },
};

