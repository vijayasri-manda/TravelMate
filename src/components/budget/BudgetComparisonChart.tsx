import { Info } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  BudgetComparisonPoint,
  BudgetSummaryMetrics,
} from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";

interface BudgetComparisonChartProps {
  data: BudgetComparisonPoint[];
  summary: BudgetSummaryMetrics;
}

const BAR_COLORS = ["#0F4C81", "#0D9488", "#F97316"];

export function BudgetComparisonChart({
  data,
  summary,
}: BudgetComparisonChartProps) {
  const diff = summary.plannedVsActualDiff;
  const diffLabel =
    diff > 0
      ? `${formatMoney(diff, summary.tripCurrency)} higher than planned itinerary estimates`
      : diff < 0
        ? `${formatMoney(Math.abs(diff), summary.tripCurrency)} lower than planned itinerary estimates`
        : "Exactly matching planned itinerary estimates";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget vs. Planned vs. Actual ({summary.tripCurrency})</CardTitle>
        <CardDescription>
          Side-by-side comparison keeping estimated activity costs separate from
          actual recorded expenses.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value: number) =>
                  formatMoney(value, summary.tripCurrency)
                }
              />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                {data.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={BAR_COLORS[idx % BAR_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-border/80 bg-muted/40 p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Actual expenses are currently{" "}
            <strong className="text-foreground">{diffLabel}</strong>. Itinerary
            estimates reflect only selected scheduled activities and are never
            double-counted as actual expenses.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

