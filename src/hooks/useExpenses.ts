import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { expenseService } from "@/services/expenseService";
import type { ExpenseUpsertInput } from "@/types/expense";

export function useExpenses(tripId: string | undefined) {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const queryClient = useQueryClient();
  const configured = isSupabaseConfigured();

  const canQuery = Boolean(
    configured && isAuthenticated && isEmailVerified && user?.id && tripId
  );

  const expensesQuery = useQuery({
    queryKey: ["expenses", "list", tripId],
    queryFn: () => expenseService.listByTripId(tripId!),
    enabled: canQuery,
  });

  const createExpenseMutation = useMutation({
    mutationFn: ({
      input,
      receiptFile,
    }: {
      input: ExpenseUpsertInput;
      receiptFile?: File | null;
    }) => {
      if (!user?.id || !tripId) {
        throw new Error("Authentication and trip ID are required.");
      }
      return expenseService.createExpense(user.id, tripId, input, receiptFile);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["expenses", "list", tripId],
      });
    },
  });

  const updateExpenseMutation = useMutation({
    mutationFn: ({
      expenseId,
      input,
      receiptOptions,
    }: {
      expenseId: string;
      input: ExpenseUpsertInput;
      receiptOptions?: {
        newFile?: File | null;
        removeExisting?: boolean;
        existingPath?: string | null;
      };
    }) => {
      if (!user?.id || !tripId) {
        throw new Error("Authentication and trip ID are required.");
      }
      return expenseService.updateExpense(
        expenseId,
        user.id,
        tripId,
        input,
        receiptOptions
      );
    },
    onSuccess: (_updated, vars) => {
      void queryClient.invalidateQueries({
        queryKey: ["expenses", "list", tripId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["expenses", "detail", vars.expenseId],
      });
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: ({
      expenseId,
      receiptPath,
    }: {
      expenseId: string;
      receiptPath?: string | null;
    }) => expenseService.deleteExpense(expenseId, receiptPath),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({
        queryKey: ["expenses", "list", tripId],
      });
      queryClient.removeQueries({
        queryKey: ["expenses", "detail", vars.expenseId],
      });
    },
  });

  return {
    expenses: expensesQuery.data ?? [],
    isLoading: expensesQuery.isLoading,
    error: expensesQuery.error,
    refetch: expensesQuery.refetch,
    createExpense: createExpenseMutation.mutateAsync,
    isCreatingExpense: createExpenseMutation.isPending,
    updateExpense: updateExpenseMutation.mutateAsync,
    isUpdatingExpense: updateExpenseMutation.isPending,
    deleteExpense: deleteExpenseMutation.mutateAsync,
    isDeletingExpense: deleteExpenseMutation.isPending,
  };
}

export function useExpenseDetails(expenseId: string | undefined) {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["expenses", "detail", expenseId],
    queryFn: () => expenseService.getById(expenseId!),
    enabled: Boolean(
      configured && isAuthenticated && isEmailVerified && user?.id && expenseId
    ),
  });
}

