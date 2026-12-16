import { PieChart as PieChartIcon } from "lucide-react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { EmptyState } from "@/components/common/EmptyState";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CategorySpendPoint } from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";

interface CategoryExpenseChartProps {
  data: CategorySpendPoint[];
  currency: string;
}

const CHART_COLORS = [
  "#0F4C81",
  "#0D9488",
  "#F97316",
  "#2563EB",
  "#14B8A6",
  "#EA580C",
  "#6366F1",
  "#10B981",
  "#64748B",
];

export function CategoryExpenseChart({
  data,
  currency,
}: CategoryExpenseChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category ({currency})</CardTitle>
        <CardDescription>
          Share of recorded {currency} expenses across travel categories.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <EmptyState
            icon={PieChartIcon}
            title="No category data yet"
            description={`Record an expense in ${currency} to visualize your category breakdown.`}
          />
        ) : (
          <div className="space-y-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {data.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      formatMoney(value, currency),
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 border-t border-border/70 pt-3 text-xs">
              {data.map((row, idx) => (
                <div
                  key={row.category}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          CHART_COLORS[idx % CHART_COLORS.length],
                      }}
                    />
                    <span className="text-foreground">{row.category}</span>
                    <span>({row.percentage}%)</span>
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatMoney(row.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

