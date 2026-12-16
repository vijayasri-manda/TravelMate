import { useMemo } from "react";
import { useItinerary } from "@/hooks/useItinerary";
import type { ExpenseWithAuthor } from "@/types/expense";
import type { TripWithRelations } from "@/types/trip";
import { calculateBudgetSummary } from "@/utils/budgetCalculations";
import { sumEstimatedCosts } from "@/utils/costCalculations";

export function useBudgetSummary(
  trip: TripWithRelations | null,
  expenses: ExpenseWithAuthor[]
) {
  const itineraryQuery = useItinerary(trip?.id);

  const plannedItineraryCost = useMemo(
    () => sumEstimatedCosts(itineraryQuery.data ?? []),
    [itineraryQuery.data]
  );

  const summary = useMemo(() => {
    return calculateBudgetSummary(
      trip?.estimated_budget ?? 0,
      trip?.currency ?? "USD",
      expenses,
      plannedItineraryCost
    );
  }, [trip?.estimated_budget, trip?.currency, expenses, plannedItineraryCost]);

  return {
    summary,
    isLoadingItineraryCost: itineraryQuery.isLoading,
  };
}

