import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Loader2, Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ReceiptUpload } from "@/components/expenses/ReceiptUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  expenseFormSchema,
  type ExpenseFormValues,
} from "@/schemas/expenseSchemas";
import {
  PRIMARY_EXPENSE_CATEGORIES,
  type ExpenseUpsertInput,
  type ExpenseWithAuthor,
} from "@/types/expense";
import { SUPPORTED_CURRENCIES, type SupportedCurrency } from "@/types/trip";
import { mapAuthError } from "@/utils/errorMapper";

interface ExpenseFormProps {
  mode: "create" | "edit";
  defaultCurrency: string;
  initialExpense?: ExpenseWithAuthor | null;
  onSubmitExpense: (
    input: ExpenseUpsertInput,
    receiptOptions: {
      newFile: File | null;
      removeExisting: boolean;
    }
  ) => Promise<void>;
  onCancel: () => void;
}

export function ExpenseForm({
  mode,
  defaultCurrency,
  initialExpense,
  onSubmitExpense,
  onCancel,
}: ExpenseFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeExistingReceipt, setRemoveExistingReceipt] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validDefaultCurrency = SUPPORTED_CURRENCIES.includes(
    defaultCurrency as SupportedCurrency
  )
    ? (defaultCurrency as SupportedCurrency)
    : "USD";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      description: initialExpense?.description ?? "",
      category: initialExpense?.category ?? "Food and Dining",
      amount: initialExpense?.amount ?? undefined,
      currency:
        (initialExpense?.currency as SupportedCurrency) ?? validDefaultCurrency,
      expense_date:
        initialExpense?.expense_date ?? format(new Date(), "yyyy-MM-dd"),
    },
  });

  const categoryChoices: string[] = Array.from(
    new Set([
      ...PRIMARY_EXPENSE_CATEGORIES,
      ...(initialExpense?.category ? [initialExpense.category] : []),
    ])
  );

  const onSubmit = async (values: ExpenseFormValues) => {
    setSubmitError(null);
    try {
      await onSubmitExpense(
        {
          description: values.description,
          category: values.category,
          amount: values.amount,
          currency: values.currency,
          expense_date: values.expense_date,
        },
        {
          newFile: selectedFile,
          removeExisting: removeExistingReceipt,
        }
      );
    } catch (err) {
      setSubmitError(mapAuthError(err));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create" ? "Record New Expense" : "Edit Expense Details"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <ErrorMessage message={submitError} />

          <div className="space-y-1.5">
            <label htmlFor="expense-description" className="text-sm font-medium">
              Expense Title / Description
            </label>
            <Input
              id="expense-description"
              placeholder="e.g. Shinkansen rail pass or beachside lunch"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="expense-category" className="text-sm font-medium">
                Category
              </label>
              <select
                id="expense-category"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("category")}
              >
                {categoryChoices.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs text-destructive">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="expense-date" className="text-sm font-medium">
                Expense Date
              </label>
              <Input
                id="expense-date"
                type="date"
                {...register("expense_date")}
              />
              {errors.expense_date && (
                <p className="text-xs text-destructive">
                  {errors.expense_date.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="expense-amount" className="text-sm font-medium">
                Amount
              </label>
              <Input
                id="expense-amount"
                type="number"
                min={0.01}
                step="0.01"
                placeholder="0.00"
                {...register("amount", { valueAsNumber: true })}
              />
              {errors.amount && (
                <p className="text-xs text-destructive">
                  {errors.amount.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="expense-currency" className="text-sm font-medium">
                Currency
              </label>
              <select
                id="expense-currency"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("currency")}
              >
                {SUPPORTED_CURRENCIES.map((curr) => (
                  <option key={curr} value={curr}>
                    {curr}
                  </option>
                ))}
              </select>
              {errors.currency && (
                <p className="text-xs text-destructive">
                  {errors.currency.message}
                </p>
              )}
            </div>
          </div>

          <ReceiptUpload
            existingReceiptPath={initialExpense?.receipt_url}
            selectedFile={selectedFile}
            removeExisting={removeExistingReceipt}
            onSelectFile={(file) => {
              setSelectedFile(file);
              if (file) setRemoveExistingReceipt(false);
            }}
            onRemoveExisting={() => setRemoveExistingReceipt(true)}
          />

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving expense...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {mode === "create" ? "Save Expense" : "Update Expense"}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

