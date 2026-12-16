import { cn } from "@/lib/utils";
import type { BudgetSummaryMetrics } from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";

interface BudgetProgressBarProps {
  summary: BudgetSummaryMetrics;
}

export function BudgetProgressBar({ summary }: BudgetProgressBarProps) {
  const clampedPercent =
    summary.alertLevel === "no_budget"
      ? 0
      : Math.min(100, Math.max(0, summary.usagePercentage));

  const barColor =
    summary.alertLevel === "critical"
      ? "bg-destructive"
      : summary.alertLevel === "warning"
        ? "bg-warning"
        : "bg-gradient-to-r from-primary to-secondary";

  return (
    <div className="space-y-2 rounded-xl border border-border bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-display font-semibold text-foreground">
          Budget Utilization ({summary.tripCurrency})
        </span>
        <span className="text-xs font-medium text-muted-foreground">
          {formatMoney(summary.actualPrimaryTotal, summary.tripCurrency)} of{" "}
          {formatMoney(summary.totalBudget, summary.tripCurrency)} spent (
          {summary.alertLevel === "no_budget"
            ? "No budget set"
            : `${summary.usagePercentage}%`}
          )
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Trip budget usage"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampedPercent)}
        className="h-3 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500", barColor)}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between text-xs text-muted-foreground">
        <span>0%</span>
        <span>80% Warning</span>
        <span>100% Limit</span>
      </div>
    </div>
  );
}

