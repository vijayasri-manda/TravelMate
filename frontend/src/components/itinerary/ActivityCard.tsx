import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Edit3,
  ExternalLink,
  GripVertical,
  MapPin,
  Trash2,
  Wallet,
} from "lucide-react";
import { ActivityCategoryBadge } from "@/components/itinerary/ActivityCategoryBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ItineraryActivity } from "@/types/itinerary";
import { formatActivityTimeRange } from "@/utils/itineraryHelpers";
import { formatTripCurrency } from "@/utils/tripHelpers";

interface ActivityCardProps {
  activity: ItineraryActivity;
  currency: string;
  canEdit: boolean;
  index: number;
  totalCount: number;
  isConflicting?: boolean;
  onEdit: (activity: ItineraryActivity) => void;
  onDelete: (activity: ItineraryActivity) => void;
  onMove: (index: number, direction: "up" | "down") => void;
}

export function ActivityCard({
  activity,
  currency,
  canEdit,
  index,
  totalCount,
  isConflicting = false,
  onEdit,
  onDelete,
  onMove,
}: ActivityCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: activity.id,
    disabled: !canEdit,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const hasCoords =
    activity.latitude !== null &&
    activity.longitude !== null &&
    !Number.isNaN(activity.latitude) &&
    !Number.isNaN(activity.longitude);

  const osmUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${activity.latitude}&mlon=${activity.longitude}#map=15/${activity.latitude}/${activity.longitude}`
    : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative flex gap-3 sm:gap-4",
        isDragging && "z-20 opacity-90"
      )}
    >
      {/* Timeline Node */}
      <div className="relative flex flex-col items-center pt-1">
        <span
          className={cn(
            "z-10 flex h-3.5 w-3.5 rounded-full border-2 bg-background",
            isConflicting ? "border-warning" : "border-primary"
          )}
        />
        {index < totalCount - 1 && (
          <span className="mt-1 h-full w-0.5 bg-border" aria-hidden="true" />
        )}
      </div>

      {/* Activity Card Body */}
      <div
        className={cn(
          "mb-4 flex-1 rounded-xl border bg-card p-4 shadow-soft transition-shadow hover:shadow-elevated",
          isConflicting ? "border-warning/60" : "border-border",
          isDragging && "ring-2 ring-primary"
        )}
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatActivityTimeRange(activity.start_time, activity.end_time)}
              </span>
              <ActivityCategoryBadge category={activity.category} />
            </div>

            <h4 className="font-display text-base font-bold text-foreground">
              {activity.activity_name}
            </h4>

            {activity.activity_description && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {activity.activity_description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
              {activity.location_name && (
                <span className="inline-flex items-center gap-1">
                  <MapPin
                    className="h-3.5 w-3.5 text-secondary"
                    aria-hidden="true"
                  />
                  <span>{activity.location_name}</span>
                </span>
              )}

              {osmUrl && (
                <a
                  href={osmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  {activity.latitude?.toFixed(4)}, {activity.longitude?.toFixed(4)}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}

              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Wallet className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                {formatTripCurrency(activity.estimated_cost, currency)}
              </span>
            </div>
          </div>

          {canEdit && (
            <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
              {totalCount > 1 && (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    disabled={index === 0}
                    aria-label={`Move ${activity.activity_name} up`}
                    onClick={() => onMove(index, "up")}
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    disabled={index === totalCount - 1}
                    aria-label={`Move ${activity.activity_name} down`}
                    onClick={() => onMove(index, "down")}
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <button
                    type="button"
                    aria-label={`Drag to reorder ${activity.activity_name}`}
                    className="flex h-8 w-8 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
                    {...attributes}
                    {...listeners}
                  >
                    <GripVertical className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}

              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                aria-label={`Edit ${activity.activity_name}`}
                onClick={() => onEdit(activity)}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive hover:text-destructive"
                aria-label={`Delete ${activity.activity_name}`}
                onClick={() => onDelete(activity)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

