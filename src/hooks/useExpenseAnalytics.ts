import { useMemo } from "react";
import type { BudgetSummaryMetrics, ExpenseWithAuthor } from "@/types/expense";
import { generateBudgetRecommendations } from "@/utils/budgetCalculations";
import {
  buildBudgetComparisonSeries,
  buildCategoryBreakdown,
  buildDailySpendingSeries,
  findLargestExpense,
} from "@/utils/expenseAnalytics";

export function useExpenseAnalytics(
  expenses: ExpenseWithAuthor[],
  summary: BudgetSummaryMetrics,
  activeCurrency: string
) {
  return useMemo(() => {
    const categoryBreakdown = buildCategoryBreakdown(expenses, activeCurrency);
    const dailySpending = buildDailySpendingSeries(expenses, activeCurrency);
    const comparisonSeries = buildBudgetComparisonSeries(summary);
    const largestExpense = findLargestExpense(expenses, activeCurrency);
    const recommendations = generateBudgetRecommendations(
      summary,
      categoryBreakdown,
      largestExpense
    );

    return {
      categoryBreakdown,
      dailySpending,
      comparisonSeries,
      largestExpense,
      recommendations,
    };
  }, [expenses, summary, activeCurrency]);
}

