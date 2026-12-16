import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { BudgetSummaryMetrics } from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";

interface BudgetAlertProps {
  summary: BudgetSummaryMetrics;
}

export function BudgetAlert({ summary }: BudgetAlertProps) {
  if (summary.alertLevel === "no_budget") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <p className="font-semibold text-foreground">No trip budget limit set</p>
          <p className="text-xs">
            Your trip currently has a budget of{" "}
            {formatMoney(0, summary.tripCurrency)}. Edit the trip to set a
            budget target and enable 80% / 100% spending alerts.
          </p>
        </div>
      </div>
    );
  }

  if (summary.alertLevel === "critical") {
    const overBy = Math.max(
      0,
      summary.actualPrimaryTotal - summary.totalBudget
    );
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
      >
        <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">
            Budget limit {overBy > 0 ? "exceeded" : "reached"} (
            {summary.usagePercentage}% used)
          </p>
          <p className="text-xs">
            Actual {summary.tripCurrency} expenses (
            {formatMoney(summary.actualPrimaryTotal, summary.tripCurrency)}) have{" "}
            {overBy > 0
              ? `exceeded your trip budget by ${formatMoney(overBy, summary.tripCurrency)}.`
              : "reached 100% of your trip budget."}
          </p>
        </div>
      </div>
    );
  }

  if (summary.alertLevel === "warning") {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-warning/50 bg-warning/15 p-4 text-sm text-foreground"
      >
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-warning-foreground"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold">
            Approaching trip budget limit ({summary.usagePercentage}% used)
          </p>
          <p className="text-xs text-muted-foreground">
            You have{" "}
            <strong className="text-foreground">
              {formatMoney(summary.remainingBudget, summary.tripCurrency)}
            </strong>{" "}
            remaining before reaching your {summary.tripCurrency} limit.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">
          Spending is on track ({summary.usagePercentage}% used)
        </p>
        <p className="text-xs">
          {formatMoney(summary.remainingBudget, summary.tripCurrency)} remaining
          out of {formatMoney(summary.totalBudget, summary.tripCurrency)}.
        </p>
      </div>
    </div>
  );
}

