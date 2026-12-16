import {
  Ban,
  CalendarCheck,
  Compass,
  Luggage,
  PlaneTakeoff,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { TripStatsSummary } from "@/types/trip";

interface TripSummaryProps {
  stats: TripStatsSummary;
}

export function TripSummary({ stats }: TripSummaryProps) {
  const items = [
    {
      label: "Total Trips",
      value: stats.total,
      icon: Luggage,
      colorClass: "bg-primary/10 text-primary",
    },
    {
      label: "Upcoming Trips",
      value: stats.upcoming,
      icon: PlaneTakeoff,
      colorClass: "bg-primary/10 text-primary",
    },
    {
      label: "Ongoing Trips",
      value: stats.ongoing,
      icon: Compass,
      colorClass: "bg-secondary/15 text-secondary",
    },
    {
      label: "Completed Trips",
      value: stats.completed,
      icon: CalendarCheck,
      colorClass: "bg-success/15 text-success",
    },
    {
      label: "Cancelled Trips",
      value: stats.cancelled,
      icon: Ban,
      colorClass: "bg-destructive/15 text-destructive",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>
                <p className="mt-1 font-display text-2xl font-bold">
                  {item.value}
                </p>
              </div>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.colorClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

