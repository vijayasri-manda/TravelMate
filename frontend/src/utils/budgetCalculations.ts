import type {
  BudgetAlertLevel,
  BudgetSummaryMetrics,
  CategorySpendPoint,
  ExpenseWithAuthor,
} from "@/types/expense";
import {
  formatMoney,
  fromCurrencyMinorUnits,
  groupExpensesByCurrency,
  toCurrencyMinorUnits,
} from "@/utils/currencyHelpers";

/**
 * Calculates trip budget health using integer minor-unit arithmetic.
 * Only expenses matching `tripCurrency` are deducted from `totalBudget`;
 * expenses recorded in other currencies are surfaced separately without
 * inventing exchange rates.
 */
export function calculateBudgetSummary(
  tripBudget: number | null | undefined,
  tripCurrency: string,
  expenses: ExpenseWithAuthor[],
  plannedItineraryCost: number | null | undefined
): BudgetSummaryMetrics {
  const normalizedCurrency = (tripCurrency || "USD").toUpperCase();
  const totalBudgetUnits = Math.max(
    0,
    toCurrencyMinorUnits(tripBudget, normalizedCurrency)
  );
  const totalBudget = fromCurrencyMinorUnits(
    totalBudgetUnits,
    normalizedCurrency
  );

  const groupedByCurrency = groupExpensesByCurrency(expenses);
  const primaryEntry = groupedByCurrency.find(
    (item) => item.currency === normalizedCurrency
  );
  const actualPrimaryUnits = primaryEntry
    ? toCurrencyMinorUnits(primaryEntry.total, normalizedCurrency)
    : 0;
  const actualPrimaryTotal = fromCurrencyMinorUnits(
    actualPrimaryUnits,
    normalizedCurrency
  );

  const otherCurrencyTotals = groupedByCurrency.filter(
    (item) => item.currency !== normalizedCurrency
  );

  const remainingBudget = fromCurrencyMinorUnits(
    totalBudgetUnits - actualPrimaryUnits,
    normalizedCurrency
  );

  const plannedUnits = Math.max(
    0,
    toCurrencyMinorUnits(plannedItineraryCost, normalizedCurrency)
  );
  const plannedCost = fromCurrencyMinorUnits(plannedUnits, normalizedCurrency);
  const plannedVsActualDiff = fromCurrencyMinorUnits(
    actualPrimaryUnits - plannedUnits,
    normalizedCurrency
  );

  let usagePercentage = 0;
  let alertLevel: BudgetAlertLevel = "no_budget";

  if (totalBudgetUnits > 0) {
    usagePercentage =
      Math.round(((actualPrimaryUnits / totalBudgetUnits) * 100 + Number.EPSILON) * 10) /
      10;
    if (usagePercentage >= 100) {
      alertLevel = "critical";
    } else if (usagePercentage >= 80) {
      alertLevel = "warning";
    } else {
      alertLevel = "normal";
    }
  }

  return {
    totalBudget,
    tripCurrency: normalizedCurrency,
    actualPrimaryTotal,
    remainingBudget,
    plannedItineraryCost: plannedCost,
    plannedVsActualDiff,
    usagePercentage,
    alertLevel,
    otherCurrencyTotals,
  };
}

/**
 * Generates strictly data-driven insights from actual expense records.
 */
export function generateBudgetRecommendations(
  summary: BudgetSummaryMetrics,
  categoryBreakdown: CategorySpendPoint[],
  largestExpense: ExpenseWithAuthor | null
): string[] {
  const messages: string[] = [];

  if (summary.alertLevel === "no_budget") {
    messages.push(
      "Set a positive trip budget in Edit Trip to activate 80% and 100% spending threshold alerts."
    );
  } else if (summary.alertLevel === "critical") {
    messages.push(
      `Your recorded ${summary.tripCurrency} expenses have reached ${summary.usagePercentage}% of your trip budget.`
    );
  } else if (summary.alertLevel === "warning") {
    messages.push(
      `Your spending is at ${summary.usagePercentage}% of your budget (${formatMoney(summary.remainingBudget, summary.tripCurrency)} remaining).`
    );
  } else if (summary.actualPrimaryTotal > 0) {
    messages.push(
      `You have ${formatMoney(summary.remainingBudget, summary.tripCurrency)} remaining in your ${summary.tripCurrency} trip budget.`
    );
  }

  if (categoryBreakdown.length > 0) {
    const top = categoryBreakdown[0];
    messages.push(
      `${top.category} is your largest spending category at ${formatMoney(top.amount, summary.tripCurrency)} (${top.percentage}% of ${summary.tripCurrency} spending).`
    );
  }

  if (largestExpense) {
    messages.push(
      `Largest single expense: "${largestExpense.description || largestExpense.category}" (${formatMoney(largestExpense.amount, largestExpense.currency)}).`
    );
  }

  if (summary.otherCurrencyTotals.length > 0) {
    const list = summary.otherCurrencyTotals
      .map((item) => formatMoney(item.total, item.currency))
      .join(", ");
    messages.push(
      `Additional expenses recorded in other currencies (${list}) are tracked separately and not converted into ${summary.tripCurrency}.`
    );
  }

  return messages;
}

