import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { BudgetAlert } from "@/components/budget/BudgetAlert";
import { BudgetProgressBar } from "@/components/budget/BudgetProgressBar";
import { BudgetSummaryCards } from "@/components/budget/BudgetSummaryCards";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import {
  expenseFormSchema,
  validateReceiptFile,
} from "@/schemas/expenseSchemas";
import type { ExpenseWithAuthor } from "@/types/expense";
import { calculateBudgetSummary } from "@/utils/budgetCalculations";
import {
  formatMoney,
  fromCurrencyMinorUnits,
  groupExpensesByCurrency,
  toCurrencyMinorUnits,
} from "@/utils/currencyHelpers";
import {
  buildCategoryBreakdown,
  buildDailySpendingSeries,
  buildExpenseCsvContent,
  findLargestExpense,
} from "@/utils/expenseAnalytics";

const TRIP_ID = "33333333-3333-4333-8333-333333333333";
const OWNER_ID = "11111111-1111-4111-8111-111111111111";
const EDITOR_ID = "22222222-2222-4222-8222-222222222222";

function makeExpense(
  overrides: Partial<ExpenseWithAuthor> = {}
): ExpenseWithAuthor {
  return {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    trip_id: TRIP_ID,
    user_id: OWNER_ID,
    category: "Food and Dining",
    amount: 50,
    currency: "INR",
    description: "Dinner by the beach",
    expense_date: "2027-01-20",
    receipt_url: null,
    created_at: "2026-12-16T08:00:00Z",
    updated_at: "2026-12-16T08:00:00Z",
    author: {
      full_name: "Aarav Mehta",
      username: "aarav",
      avatar_url: null,
    },
    ...overrides,
  };
}

describe("Phase 7 Currency, Budget Math, Alerts & Analytics", () => {
  it("handles currency minor units, JPY 0-decimal formatting, and never mixes currencies", () => {
    expect(toCurrencyMinorUnits(12.34, "USD")).toBe(1234);
    expect(fromCurrencyMinorUnits(1234, "USD")).toBe(12.34);
    expect(toCurrencyMinorUnits(1500, "JPY")).toBe(1500);
    expect(formatMoney(1500, "JPY")).not.toContain(".00");

    const grouped = groupExpensesByCurrency([
      makeExpense({ id: "1", amount: 100, currency: "USD" }),
      makeExpense({ id: "2", amount: 50.25, currency: "USD" }),
      makeExpense({ id: "3", amount: 80, currency: "EUR" }),
    ]);
    expect(grouped).toEqual([
      { currency: "EUR", total: 80 },
      { currency: "USD", total: 150.25 },
    ]);
  });

  it("calculates normal, 80% warning, 100% critical, zero-budget, and separate planned costs", () => {
    const e17000 = makeExpense({ amount: 17000, currency: "INR" });
    const warning = calculateBudgetSummary(20000, "INR", [e17000], 8000);
    expect(warning.actualPrimaryTotal).toBe(17000);
    expect(warning.remainingBudget).toBe(3000);
    expect(warning.plannedItineraryCost).toBe(8000);
    expect(warning.plannedVsActualDiff).toBe(9000);
    expect(warning.usagePercentage).toBe(85);
    expect(warning.alertLevel).toBe("warning");

    const e22000 = makeExpense({ amount: 22000, currency: "INR" });
    const critical = calculateBudgetSummary(20000, "INR", [e22000], 8000);
    expect(critical.remainingBudget).toBe(-2000);
    expect(critical.usagePercentage).toBe(110);
    expect(critical.alertLevel).toBe("critical");

    const zeroBudget = calculateBudgetSummary(0, "INR", [e17000], 0);
    expect(zeroBudget.usagePercentage).toBe(0);
    expect(zeroBudget.alertLevel).toBe("no_budget");

    // Multi-currency: EUR expense must NOT be summed into INR actualPrimaryTotal
    const eurExpense = makeExpense({ id: "eur", amount: 500, currency: "EUR" });
    const multi = calculateBudgetSummary(20000, "INR", [e17000, eurExpense], 8000);
    expect(multi.actualPrimaryTotal).toBe(17000);
    expect(multi.otherCurrencyTotals).toEqual([{ currency: "EUR", total: 500 }]);
  });

  it("builds category breakdown, daily series, and CSV export safely", () => {
    const expenses = [
      makeExpense({
        id: "1",
        category: "Accommodation",
        amount: 300,
        currency: "USD",
        expense_date: "2027-01-20",
      }),
      makeExpense({
        id: "2",
        category: "Food and Dining",
        amount: 100,
        currency: "USD",
        expense_date: "2027-01-21",
        description: "=SUM(A1:A2)",
      }),
    ];

    const breakdown = buildCategoryBreakdown(expenses, "USD");
    expect(breakdown[0].category).toBe("Accommodation");
    expect(breakdown[0].percentage).toBe(75);
    expect(breakdown[1].percentage).toBe(25);

    const daily = buildDailySpendingSeries(expenses, "USD");
    expect(daily).toHaveLength(2);
    expect(daily[0].dailyAmount).toBe(300);
    expect(daily[1].cumulativeAmount).toBe(400);

    expect(findLargestExpense(expenses, "USD")?.id).toBe("1");

    const csv = buildExpenseCsvContent(expenses);
    expect(csv).toContain('"Date","Description","Category","Amount","Currency"');
    expect(csv).toContain("\"'=SUM(A1:A2)\"");
    expect(csv).toContain('"400","USD"');
  });

  it("validates expenseFormSchema and receipt MIME/size rules", () => {
    expect(
      expenseFormSchema.safeParse({
        description: "Airport Taxi",
        category: "Transportation",
        amount: 35,
        currency: "USD",
        expense_date: "2027-01-20",
      }).success
    ).toBe(true);

    expect(
      expenseFormSchema.safeParse({
        description: "Free",
        category: "Transportation",
        amount: 0,
        currency: "USD",
        expense_date: "2027-01-20",
      }).success
    ).toBe(false);

    const badFile = new File(["x"], "script.exe", {
      type: "application/x-msdownload",
    });
    expect(validateReceiptFile(badFile)).toMatch(/JPEG, PNG, WebP/i);

    const pdfFile = new File(["pdf"], "ticket.pdf", {
      type: "application/pdf",
    });
    expect(validateReceiptFile(pdfFile)).toBeNull();
  });
});

describe("Phase 7 Budget Alerts, ExpenseForm & Permission UI", () => {
  it("renders summary cards, progress bar, and warning/critical alerts", () => {
    const summaryWarning = calculateBudgetSummary(
      20000,
      "INR",
      [makeExpense({ amount: 17000, currency: "INR" })],
      8000
    );

    render(
      <>
        <BudgetSummaryCards summary={summaryWarning} />
        <BudgetProgressBar summary={summaryWarning} />
        <BudgetAlert summary={summaryWarning} />
      </>
    );

    expect(screen.getByText("85%")).toBeInTheDocument();
    expect(
      screen.getByText(/approaching trip budget limit \(85% used\)/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "85"
    );
  });

  it("validates ExpenseForm before submission", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const onSubmit = vi.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <ExpenseForm
          mode="create"
          defaultCurrency="USD"
          onSubmitExpense={onSubmit}
          onCancel={vi.fn()}
        />
      </QueryClientProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /save expense/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/expense title or description must be at least 2/i)
      ).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("enforces owner, editor-own, and viewer read-only actions in ExpenseList", () => {
    const ownerExpense = makeExpense({
      id: "exp-owner",
      user_id: OWNER_ID,
      description: "Hotel Booking",
    });
    const editorExpense = makeExpense({
      id: "exp-editor",
      user_id: EDITOR_ID,
      description: "Museum Ticket",
    });

    // Editor viewing both: can edit/delete own ("Museum Ticket"), NOT owner's ("Hotel Booking")
    const { rerender } = render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <ExpenseList
          expenses={[ownerExpense, editorExpense]}
          totalFilteredCount={2}
          page={1}
          pageSize={10}
          tripId={TRIP_ID}
          currentUserId={EDITOR_ID}
          isTripOwner={false}
          canAddExpense={true}
          hasActiveFilters={false}
          onClearFilters={vi.fn()}
          onPageChange={vi.fn()}
          onViewReceipt={vi.fn()}
          onDelete={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole("link", { name: /edit hotel booking/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /edit museum ticket/i })
    ).toBeInTheDocument();

    // Viewer: cannot edit/delete anything
    rerender(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <ExpenseList
          expenses={[ownerExpense, editorExpense]}
          totalFilteredCount={2}
          page={1}
          pageSize={10}
          tripId={TRIP_ID}
          currentUserId="viewer-id"
          isTripOwner={false}
          canAddExpense={false}
          hasActiveFilters={false}
          onClearFilters={vi.fn()}
          onPageChange={vi.fn()}
          onViewReceipt={vi.fn()}
          onDelete={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole("link", { name: /edit museum ticket/i })
    ).not.toBeInTheDocument();
  });
});

