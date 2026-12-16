import { Info, TrendingUp, Wallet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ItineraryCostSummary } from "@/types/itinerary";
import { formatTripCurrency } from "@/utils/tripHelpers";

interface DailyCostSummaryProps {
  summary: ItineraryCostSummary;
  currency: string;
}

export function DailyCostSummary({ summary, currency }: DailyCostSummaryProps) {
  const maxDayCost = Math.max(
    1,
    ...summary.dailyBreakdown.map((d) => d.totalCost)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Wallet className="h-4 w-4 text-accent" aria-hidden="true" />
          Planned Itinerary Cost Breakdown
        </CardTitle>
        <CardDescription>
          Estimated activity costs across all planned trip days.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 text-sm">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-muted/30 p-3.5">
            <span className="text-xs text-muted-foreground">
              Total Planned Cost
            </span>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {formatTripCurrency(summary.totalEstimatedCost, currency)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-3.5">
            <span className="text-xs text-muted-foreground">
              Avg. Cost per Activity
            </span>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {formatTripCurrency(summary.averageActivityCost, currency)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-3.5">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              Highest Activity
            </span>
            {summary.mostExpensiveActivity ? (
              <div className="mt-1">
                <p className="font-display text-base font-bold text-foreground">
                  {formatTripCurrency(
                    summary.mostExpensiveActivity.estimated_cost,
                    currency
                  )}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {summary.mostExpensiveActivity.activity_name}
                </p>
              </div>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">No paid items yet</p>
            )}
          </div>
        </div>

        {summary.dailyBreakdown.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Daily Cost Breakdown
            </p>
            <div className="space-y-2">
              {summary.dailyBreakdown.map((day) => {
                const widthPct =
                  day.totalCost > 0
                    ? Math.max(6, Math.round((day.totalCost / maxDayCost) * 100))
                    : 0;
                return (
                  <div key={day.date} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">
                        Day {day.dayNumber}{" "}
                        <span className="text-muted-foreground">
                          ({day.activityCount} activit
                          {day.activityCount === 1 ? "y" : "ies"})
                        </span>
                      </span>
                      <span className="font-semibold">
                        {formatTripCurrency(day.totalCost, currency)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-xl border border-border/80 bg-muted/30 p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            These figures reflect <strong>planned itinerary estimates</strong>{" "}
            and are tracked separately from actual expenses in the Budget &amp;
            Expense Tracker (Phase 7).
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

