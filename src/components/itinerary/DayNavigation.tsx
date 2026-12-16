import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GeneratedItineraryDay } from "@/types/itinerary";

interface DayNavigationProps {
  days: GeneratedItineraryDay[];
  selectedDate: string | "all";
  onSelectDate: (date: string | "all") => void;
}

export function DayNavigation({
  days,
  selectedDate,
  onSelectDate,
}: DayNavigationProps) {
  return (
    <div className="space-y-2 print:hidden">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Day-wise Navigation
        </span>
        {selectedDate !== "all" && (
          <button
            type="button"
            onClick={() => onSelectDate("all")}
            className="text-xs font-medium text-primary hover:underline"
          >
            View All Days
          </button>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Itinerary days"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedDate === "all"}
          onClick={() => onSelectDate("all")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
            selectedDate === "all"
              ? "border-primary bg-primary text-primary-foreground shadow-sm"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View All Days ({days.length})</span>
        </button>

        {days.map((day) => {
          const isSelected = selectedDate === day.date;
          const isToday = day.dayStatus === "today";

          return (
            <button
              key={day.date}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectDate(day.date)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : isToday
                    ? "border-secondary bg-secondary/10 text-foreground hover:bg-secondary/20"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="font-semibold">Day {day.dayNumber}</span>
              <span className="opacity-80">{day.formattedDate.split(" ").slice(0, 2).join(" ")}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                  isSelected
                    ? "bg-white/20 text-primary-foreground"
                    : "bg-muted text-foreground"
                )}
              >
                {day.activities.length}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

