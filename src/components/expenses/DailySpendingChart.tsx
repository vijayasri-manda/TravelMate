import { BarChart3 } from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/common/EmptyState";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DailySpendPoint } from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";

interface DailySpendingChartProps {
  data: DailySpendPoint[];
  currency: string;
}

export function DailySpendingChart({
  data,
  currency,
}: DailySpendingChartProps) {
  const [mode, setMode] = useState<"daily" | "trend">("daily");

  return (
    <Card>
      <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <CardTitle>
            {mode === "daily"
              ? `Daily Spending (${currency})`
              : `Cumulative Spending Trend (${currency})`}
          </CardTitle>
          <CardDescription>
            {mode === "daily"
              ? "Total expenses recorded per calendar day."
              : "Cumulative spending progression across your recorded dates."}
          </CardDescription>
        </div>

        <div
          role="group"
          aria-label="Chart mode"
          className="inline-flex self-start rounded-lg border border-border bg-muted/40 p-1"
        >
          <button
            type="button"
            onClick={() => setMode("daily")}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              mode === "daily"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Daily Bars
          </button>
          <button
            type="button"
            onClick={() => setMode("trend")}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              mode === "trend"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Trend Line
          </button>
        </div>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No spending timeline yet"
            description={`Add expenses in ${currency} to chart your daily spending and cumulative trend.`}
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {mode === "daily" ? (
                <BarChart
                  data={data}
                  margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => [
                      formatMoney(value, currency),
                      "Daily Spend",
                    ]}
                  />
                  <Bar
                    dataKey="dailyAmount"
                    fill="#0D9488"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              ) : (
                <AreaChart
                  data={data}
                  margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => [
                      formatMoney(value, currency),
                      "Cumulative Spend",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativeAmount"
                    stroke="#0F4C81"
                    fill="#0F4C81"
                    fillOpacity={0.18}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

