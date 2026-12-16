import type { ExpenseCategory, Tables } from "@/types/database.types";
import type { SupportedCurrency } from "@/types/trip";

export type ExpenseRow = Tables<"expenses">;

export const PRIMARY_EXPENSE_CATEGORIES = [
  "Transportation",
  "Accommodation",
  "Food and Dining",
  "Shopping",
  "Activities and Entertainment",
  "Attraction Tickets",
  "Fuel",
  "Medical and Emergency",
  "Miscellaneous",
] as const;

export type PrimaryExpenseCategory = (typeof PRIMARY_EXPENSE_CATEGORIES)[number];

export interface ExpenseAuthorSummary {
  full_name: string;
  username: string | null;
  avatar_url: string | null;
}

export interface ExpenseWithAuthor extends ExpenseRow {
  author: ExpenseAuthorSummary;
}

export type BudgetAlertLevel = "normal" | "warning" | "critical" | "no_budget";

export interface CurrencyTotalItem {
  currency: string;
  total: number;
}

export interface BudgetSummaryMetrics {
  totalBudget: number;
  tripCurrency: string;
  actualPrimaryTotal: number;
  remainingBudget: number;
  plannedItineraryCost: number;
  plannedVsActualDiff: number;
  usagePercentage: number;
  alertLevel: BudgetAlertLevel;
  otherCurrencyTotals: CurrencyTotalItem[];
}

export type ExpenseSortBy =
  | "date_desc"
  | "date_asc"
  | "amount_desc"
  | "amount_asc";

export interface ExpenseFiltersState {
  search: string;
  category: ExpenseCategory | "";
  dateFrom: string;
  dateTo: string;
  sortBy: ExpenseSortBy;
  page: number;
}

export interface ExpenseUpsertInput {
  description: string;
  category: ExpenseCategory;
  amount: number;
  currency: SupportedCurrency;
  expense_date: string;
}

export interface CategorySpendPoint {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface DailySpendPoint {
  date: string;
  label: string;
  dailyAmount: number;
  cumulativeAmount: number;
}

export interface BudgetComparisonPoint {
  name: string;
  amount: number;
}

