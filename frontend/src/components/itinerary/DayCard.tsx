import { CalendarPlus, Clock, RotateCcw } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ActivityTimeline } from "@/components/itinerary/ActivityTimeline";
import { ScheduleConflictWarning } from "@/components/itinerary/ScheduleConflictWarning";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { GeneratedItineraryDay, ItineraryActivity } from "@/types/itinerary";
import { formatTripCurrency } from "@/utils/tripHelpers";

interface DayCardProps {
  day: GeneratedItineraryDay;
  currency: string;
  canEdit: boolean;
  onAddActivityForDay: (date: string) => void;
  onEditActivity: (activity: ItineraryActivity) => void;
  onDeleteActivity: (activity: ItineraryActivity) => void;
  onReorderDay: (activityDate: string, orderedIds: string[]) => void;
  onResetOrder: (activityDate: string) => void;
}

export function DayCard({
  day,
  currency,
  canEdit,
  onAddActivityForDay,
  onEditActivity,
  onDeleteActivity,
  onReorderDay,
  onResetOrder,
}: DayCardProps) {
  const statusBadge =
    day.dayStatus === "today" ? (
      <Badge variant="accent">Today</Badge>
    ) : day.dayStatus === "completed" ? (
      <Badge variant="success">Completed</Badge>
    ) : (
      <Badge variant="default">Upcoming</Badge>
    );

  return (
    <Card className={day.dayStatus === "today" ? "border-secondary/60" : undefined}>
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-bold tracking-tight">
              DAY {day.dayNumber} &ndash; {day.weekday}, {day.formattedDate}
            </h3>
            {statusBadge}
            {day.isManualOrder && (
              <Badge variant="outline" className="text-[11px]">
                Custom order
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {day.activities.length} planned activit
            {day.activities.length === 1 ? "y" : "ies"} &bull; Day total:{" "}
            <strong className="text-foreground">
              {formatTripCurrency(day.totalEstimatedCost, currency)}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && day.isManualOrder && day.activities.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onResetOrder(day.date)}
              className="text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Sort by Time
            </Button>
          )}
          {canEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onAddActivityForDay(day.date)}
            >
              <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Activity
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-5">
        <ScheduleConflictWarning conflicts={day.conflicts} />

        {day.activities.length === 0 ? (
          <EmptyState
            icon={Clock}
            title={`No activities scheduled for Day ${day.dayNumber}`}
            description="Add morning departures, check-ins, sightseeing stops, or meals to build your timeline."
            action={
              canEdit ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => onAddActivityForDay(day.date)}
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  Plan Day {day.dayNumber}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ActivityTimeline
            date={day.date}
            activities={day.activities}
            conflicts={day.conflicts}
            currency={currency}
            canEdit={canEdit}
            onEdit={onEditActivity}
            onDelete={onDeleteActivity}
            onReorder={onReorderDay}
          />
        )}
      </CardContent>
    </Card>
  );
}

