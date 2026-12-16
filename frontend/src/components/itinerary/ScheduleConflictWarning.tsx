import { AlertTriangle } from "lucide-react";
import type { ScheduleConflictPair } from "@/types/itinerary";
import { formatActivityTimeRange } from "@/utils/itineraryHelpers";

interface ScheduleConflictWarningProps {
  conflicts: ScheduleConflictPair[];
}

export function ScheduleConflictWarning({
  conflicts,
}: ScheduleConflictWarningProps) {
  if (conflicts.length === 0) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-warning/40 bg-warning/15 p-3.5 text-xs text-foreground"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-warning-foreground"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="font-semibold">
            Schedule overlap detected ({conflicts.length} conflict
            {conflicts.length === 1 ? "" : "s"})
          </p>
          <ul className="space-y-0.5 text-muted-foreground">
            {conflicts.map((pair) => (
              <li key={`${pair.activityA.id}-${pair.activityB.id}`}>
                <strong className="text-foreground">
                  {pair.activityA.activity_name}
                </strong>{" "}
                ({formatActivityTimeRange(pair.activityA.start_time, pair.activityA.end_time)})
                {" overlaps with "}
                <strong className="text-foreground">
                  {pair.activityB.activity_name}
                </strong>{" "}
                ({formatActivityTimeRange(pair.activityB.start_time, pair.activityB.end_time)})
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

