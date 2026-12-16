import {
  ArrowLeft,
  Download,
  Lightbulb,
  Lock,
  Plus,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { BudgetAlert } from "@/components/budget/BudgetAlert";
import { BudgetComparisonChart } from "@/components/budget/BudgetComparisonChart";
import { BudgetProgressBar } from "@/components/budget/BudgetProgressBar";
import { BudgetSummaryCards } from "@/components/budget/BudgetSummaryCards";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { CategoryExpenseChart } from "@/components/expenses/CategoryExpenseChart";
import { DailySpendingChart } from "@/components/expenses/DailySpendingChart";
import { ExpenseFilters } from "@/components/expenses/ExpenseFilters";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { ReceiptPreviewModal } from "@/components/expenses/ReceiptPreviewModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useBudgetSummary } from "@/hooks/useBudgetSummary";
import { useExpenseAnalytics } from "@/hooks/useExpenseAnalytics";
import { useExpenses } from "@/hooks/useExpenses";
import { useTripDetails } from "@/hooks/useTripDetails";
import type {
  ExpenseFiltersState,
  ExpenseWithAuthor,
} from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";
import { mapAuthError } from "@/utils/errorMapper";
import { buildExpenseCsvContent } from "@/utils/expenseAnalytics";

const EXPENSES_PAGE_SIZE = 10;

export function TripBudgetPage() {
  const { id: tripId } = useParams<{ id: string }>();
  const location = useLocation();
  const { user } = useAuth();

  const {
    trip,
    isLoading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useTripDetails(tripId);

  const {
    expenses,
    isLoading: expensesLoading,
    error: expensesError,
    refetch: refetchExpenses,
    deleteExpense,
    isDeletingExpense,
  } = useExpenses(tripId);

  const { summary } = useBudgetSummary(trip, expenses);
  const analytics = useExpenseAnalytics(
    expenses,
    summary,
    summary.tripCurrency
  );

  const locationState = location.state as { message?: string } | null;

  const [filters, setFilters] = useState<ExpenseFiltersState>({
    search: "",
    category: "",
    dateFrom: "",
    dateTo: "",
    sortBy: "date_desc",
    page: 1,
  });
  const [receiptToPreview, setReceiptToPreview] =
    useState<ExpenseWithAuthor | null>(null);
  const [expenseToDelete, setExpenseToDelete] =
    useState<ExpenseWithAuthor | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(
    locationState?.message
      ? { type: "success", message: locationState.message }
      : null
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(expenses.map((e) => e.category))),
    [expenses]
  );

  const filteredExpenses = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const matched = expenses.filter((exp) => {
      if (filters.category && exp.category !== filters.category) return false;
      if (filters.dateFrom && exp.expense_date < filters.dateFrom) return false;
      if (filters.dateTo && exp.expense_date > filters.dateTo) return false;

      if (!query) return true;
      const hay = `${exp.description ?? ""} ${exp.category} ${exp.currency}`.toLowerCase();
      return hay.includes(query);
    });

    return [...matched].sort((a, b) => {
      switch (filters.sortBy) {
        case "date_asc":
          return a.expense_date.localeCompare(b.expense_date);
        case "amount_desc":
          return b.amount - a.amount;
        case "amount_asc":
          return a.amount - b.amount;
        case "date_desc":
        default:
          return b.expense_date.localeCompare(a.expense_date);
      }
    });
  }, [expenses, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredExpenses.length / EXPENSES_PAGE_SIZE)
  );
  const safePage = Math.min(filters.page, totalPages);
  const paginatedExpenses = filteredExpenses.slice(
    (safePage - 1) * EXPENSES_PAGE_SIZE,
    safePage * EXPENSES_PAGE_SIZE
  );

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "" ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "";

  const handleFilterChange = (patch: Partial<ExpenseFiltersState>) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      page: patch.page ?? 1,
    }));
  };

  const handleClearFilters = () => {
    setFilters((prev) => ({
      ...prev,
      search: "",
      category: "",
      dateFrom: "",
      dateTo: "",
      page: 1,
    }));
  };

  const handleExportCsv = () => {
    if (!trip || expenses.length === 0) return;
    const csv = buildExpenseCsvContent(filteredExpenses);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${trip.trip_name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-expenses.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmDelete = async () => {
    if (!expenseToDelete) return;
    try {
      await deleteExpense({
        expenseId: expenseToDelete.id,
        receiptPath: expenseToDelete.receipt_url,
      });
      setBanner({
        type: "success",
        message: `Expense "${expenseToDelete.description || expenseToDelete.category}" deleted.`,
      });
      setExpenseToDelete(null);
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
    }
  };

  if (tripLoading || expensesLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading trip budget & expenses..." />
      </div>
    );
  }

  if (tripError || expensesError) {
    const err = tripError ?? expensesError;
    return (
      <div className="container py-12">
        <ErrorState
          title="Unable to load budget dashboard"
          message={mapAuthError(err)}
          onRetry={() => {
            void refetchTrip();
            void refetchExpenses();
          }}
        />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={Lock}
            title="Budget unavailable or access restricted"
            description="This trip could not be found, or you do not have permission to view it."
            action={
              <Button asChild>
                <Link to="/my-trips">Back to My Trips</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const isOwner = trip.userRole === "owner";
  const canAddExpense =
    trip.userRole === "owner" || trip.userRole === "editor";

  return (
    <div className="container space-y-8 py-8 md:py-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to={`/trips/${trip.id}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Trip Overview
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {expenses.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </Button>
            )}
            {canAddExpense && (
              <Button variant="accent" size="sm" asChild>
                <Link to={`/trips/${trip.id}/budget/add`}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Expense
                </Link>
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{trip.trip_name}</Badge>
            {!canAddExpense && (
              <Badge variant="outline">Viewer (Read-only)</Badge>
            )}
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Travel Budget &amp; Expenses
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Track your spending, manage your budget, and travel without
            financial stress.
          </p>
        </div>
      </div>

      {banner && <ErrorMessage variant={banner.type} message={banner.message} />}

      {/* 5 Summary Cards */}
      <BudgetSummaryCards summary={summary} />

      {/* Progress Bar & Threshold Alert */}
      <div className="space-y-4">
        <BudgetProgressBar summary={summary} />
        <BudgetAlert summary={summary} />

        {summary.otherCurrencyTotals.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              Additional Currencies Recorded (not converted to{" "}
              {summary.tripCurrency}):{" "}
            </span>
            {summary.otherCurrencyTotals
              .map((item) => formatMoney(item.total, item.currency))
              .join(" • ")}
          </div>
        )}
      </div>

      {/* Recharts Analytics */}
      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryExpenseChart
          data={analytics.categoryBreakdown}
          currency={summary.tripCurrency}
        />
        <DailySpendingChart
          data={analytics.dailySpending}
          currency={summary.tripCurrency}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BudgetComparisonChart
            data={analytics.comparisonSeries}
            summary={summary}
          />
        </div>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="h-4 w-4 text-accent" aria-hidden="true" />
              Expense Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.recommendations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Record expenses to see automated insights based on your spending.
              </p>
            ) : (
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {analytics.recommendations.map((msg) => (
                  <li
                    key={msg}
                    className="rounded-xl border border-border/70 bg-muted/30 p-3 text-xs leading-relaxed text-foreground"
                  >
                    {msg}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Expense History */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Expense History
            </h2>
            <p className="text-xs text-muted-foreground">
              {filteredExpenses.length} of {expenses.length} recorded expense
              {expenses.length === 1 ? "" : "s"}
            </p>
          </div>
          {canAddExpense && (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/trips/${trip.id}/budget/add`}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Expense
              </Link>
            </Button>
          )}
        </div>

        <ExpenseFilters
          filters={filters}
          availableCategories={availableCategories}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
        />

        <ExpenseList
          expenses={paginatedExpenses}
          totalFilteredCount={filteredExpenses.length}
          page={safePage}
          pageSize={EXPENSES_PAGE_SIZE}
          tripId={trip.id}
          currentUserId={user?.id}
          isTripOwner={isOwner}
          canAddExpense={canAddExpense}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onPageChange={(nextPage) => handleFilterChange({ page: nextPage })}
          onViewReceipt={setReceiptToPreview}
          onDelete={setExpenseToDelete}
        />
      </section>

      <ReceiptPreviewModal
        receiptPath={receiptToPreview?.receipt_url ?? null}
        title={
          receiptToPreview
            ? `Receipt: ${receiptToPreview.description || receiptToPreview.category}`
            : undefined
        }
        onClose={() => setReceiptToPreview(null)}
      />

      <ConfirmDialog
        open={Boolean(expenseToDelete)}
        variant="destructive"
        title="Delete this expense?"
        description={`Delete "${expenseToDelete?.description || expenseToDelete?.category || ""}" (${formatMoney(expenseToDelete?.amount, expenseToDelete?.currency)})? Only this expense and its attached receipt will be removed.`}
        confirmLabel="Delete Expense"
        cancelLabel="Keep Expense"
        isPending={isDeletingExpense}
        onCancel={() => setExpenseToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

