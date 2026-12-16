import { format, isValid, parseISO } from "date-fns";
import type {
  BudgetComparisonPoint,
  BudgetSummaryMetrics,
  CategorySpendPoint,
  DailySpendPoint,
  ExpenseWithAuthor,
} from "@/types/expense";
import {
  fromCurrencyMinorUnits,
  groupExpensesByCurrency,
  toCurrencyMinorUnits,
} from "@/utils/currencyHelpers";

export function buildCategoryBreakdown(
  expenses: ExpenseWithAuthor[],
  currency: string
): CategorySpendPoint[] {
  const code = (currency || "USD").toUpperCase();
  const scoped = expenses.filter(
    (e) => (e.currency || "USD").toUpperCase() === code
  );
  if (scoped.length === 0) return [];

  const totals = new Map<string, { units: number; count: number }>();
  let grandTotalUnits = 0;

  for (const exp of scoped) {
    const units = toCurrencyMinorUnits(exp.amount, code);
    grandTotalUnits += units;
    const prev = totals.get(exp.category) ?? { units: 0, count: 0 };
    totals.set(exp.category, {
      units: prev.units + units,
      count: prev.count + 1,
    });
  }

  return Array.from(totals.entries())
    .map(([category, { units, count }]) => ({
      category,
      amount: fromCurrencyMinorUnits(units, code),
      percentage:
        grandTotalUnits > 0
          ? Math.round(((units / grandTotalUnits) * 100 + Number.EPSILON) * 10) /
            10
          : 0,
      count,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function buildDailySpendingSeries(
  expenses: ExpenseWithAuthor[],
  currency: string
): DailySpendPoint[] {
  const code = (currency || "USD").toUpperCase();
  const scoped = expenses.filter(
    (e) => (e.currency || "USD").toUpperCase() === code
  );
  if (scoped.length === 0) return [];

  const byDate = new Map<string, number>();
  for (const exp of scoped) {
    const prev = byDate.get(exp.expense_date) ?? 0;
    byDate.set(
      exp.expense_date,
      prev + toCurrencyMinorUnits(exp.amount, code)
    );
  }

  const sortedDates = Array.from(byDate.keys()).sort((a, b) =>
    a.localeCompare(b)
  );

  let runningUnits = 0;
  return sortedDates.map((date) => {
    const dailyUnits = byDate.get(date) ?? 0;
    runningUnits += dailyUnits;
    const parsed = parseISO(date);
    const label = isValid(parsed) ? format(parsed, "MMM d") : date;
    return {
      date,
      label,
      dailyAmount: fromCurrencyMinorUnits(dailyUnits, code),
      cumulativeAmount: fromCurrencyMinorUnits(runningUnits, code),
    };
  });
}

export function buildBudgetComparisonSeries(
  summary: BudgetSummaryMetrics
): BudgetComparisonPoint[] {
  return [
    { name: "Trip Budget", amount: summary.totalBudget },
    { name: "Planned Activities", amount: summary.plannedItineraryCost },
    { name: "Actual Expenses", amount: summary.actualPrimaryTotal },
  ];
}

export function findLargestExpense(
  expenses: ExpenseWithAuthor[],
  currency: string
): ExpenseWithAuthor | null {
  const code = (currency || "USD").toUpperCase();
  const scoped = expenses.filter(
    (e) => (e.currency || "USD").toUpperCase() === code
  );
  if (scoped.length === 0) return null;

  return scoped.reduce((max, item) =>
    toCurrencyMinorUnits(item.amount, code) >
    toCurrencyMinorUnits(max.amount, code)
      ? item
      : max
  );
}

function escapeCsvCell(raw: string): string {
  // Prefix leading formula characters (=, +, -, @) to guard spreadsheet CSV exports
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Builds a RFC-4180 CSV report with separate per-currency summary rows
 * so incompatible currencies are never summed together.
 */
export function buildExpenseCsvContent(expenses: ExpenseWithAuthor[]): string {
  const headers = ["Date", "Description", "Category", "Amount", "Currency"];
  const rows = expenses.map((exp) => [
    escapeCsvCell(exp.expense_date),
    escapeCsvCell(exp.description ?? ""),
    escapeCsvCell(exp.category),
    escapeCsvCell(String(exp.amount)),
    escapeCsvCell(exp.currency),
  ]);

  const currencyTotals = groupExpensesByCurrency(expenses);
  const summaryRows =
    currencyTotals.length > 0
      ? [
          [],
          ["Currency Totals (Separated by Currency)"],
          ...currencyTotals.map((item) => [
            escapeCsvCell("Total"),
            escapeCsvCell(""),
            escapeCsvCell(""),
            escapeCsvCell(String(item.total)),
            escapeCsvCell(item.currency),
          ]),
        ]
      : [];

  return [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.join(",")),
    ...summaryRows.map((r) => r.join(",")),
  ].join("\r\n");
}

