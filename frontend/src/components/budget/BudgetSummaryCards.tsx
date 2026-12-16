import {
  CalendarClock,
  CircleDollarSign,
  Gauge,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BudgetSummaryMetrics } from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";

interface BudgetSummaryCardsProps {
  summary: BudgetSummaryMetrics;
}

export function BudgetSummaryCards({ summary }: BudgetSummaryCardsProps) {
  const isOverBudget =
    summary.totalBudget > 0 && summary.remainingBudget < 0;

  const cards = [
    {
      label: "Total Trip Budget",
      value: formatMoney(summary.totalBudget, summary.tripCurrency),
      subtext: `Primary currency: ${summary.tripCurrency}`,
      icon: Wallet,
      accent: "bg-primary/10 text-primary",
    },
    {
      label: "Actual Expenses",
      value: formatMoney(summary.actualPrimaryTotal, summary.tripCurrency),
      subtext:
        summary.otherCurrencyTotals.length > 0
          ? `+ ${summary.otherCurrencyTotals.length} other currenc${summary.otherCurrencyTotals.length === 1 ? "y" : "ies"}`
          : `Recorded in ${summary.tripCurrency}`,
      icon: CircleDollarSign,
      accent: "bg-accent/15 text-accent",
    },
    {
      label: "Remaining Budget",
      value: formatMoney(summary.remainingBudget, summary.tripCurrency),
      subtext: isOverBudget ? "Over budget limit" : "Available to spend",
      icon: TrendingDown,
      accent: isOverBudget
        ? "bg-destructive/15 text-destructive"
        : "bg-success/15 text-success",
    },
    {
      label: "Planned Activity Costs",
      value: formatMoney(summary.plannedItineraryCost, summary.tripCurrency),
      subtext: "Itinerary estimate (separate)",
      icon: CalendarClock,
      accent: "bg-secondary/15 text-secondary",
    },
    {
      label: "Budget Usage",
      value:
        summary.alertLevel === "no_budget"
          ? "N/A"
          : `${summary.usagePercentage}%`,
      subtext:
        summary.alertLevel === "no_budget"
          ? "No budget set"
          : summary.usagePercentage >= 100
            ? "Limit reached / exceeded"
            : summary.usagePercentage >= 80
              ? "Approaching limit"
              : "Within safe range",
      icon: Gauge,
      accent:
        summary.alertLevel === "critical"
          ? "bg-destructive/15 text-destructive"
          : summary.alertLevel === "warning"
            ? "bg-warning/20 text-warning-foreground"
            : "bg-primary/10 text-primary",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="flex items-start justify-between gap-2 p-5">
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>
                <p className="truncate font-display text-xl font-bold text-foreground">
                  {item.value}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {item.subtext}
                </p>
              </div>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

