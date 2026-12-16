import { addDays, format, isValid, parseISO } from "date-fns";
import {
  BedDouble,
  Bus,
  Camera,
  Compass,
  Landmark,
  MoreHorizontal,
  Mountain,
  Music,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { ActivityCategory } from "@/types/database.types";
import type {
  DayProgressStatus,
  GeneratedItineraryDay,
  ItineraryActivity,
} from "@/types/itinerary";
import { sumEstimatedCosts } from "@/utils/costCalculations";
import { findDayScheduleConflicts } from "@/utils/scheduleValidation";

export interface ActivityCategoryStyle {
  label: string;
  icon: LucideIcon;
  badgeClass: string;
}

export const ACTIVITY_CATEGORY_STYLES: Record<
  ActivityCategory,
  ActivityCategoryStyle
> = {
  "Food and Dining": {
    label: "Food and Dining",
    icon: Utensils,
    badgeClass: "bg-accent/15 text-accent border-accent/20",
  },
  Sightseeing: {
    label: "Sightseeing",
    icon: Camera,
    badgeClass: "bg-primary/10 text-primary border-primary/20",
  },
  Adventure: {
    label: "Adventure",
    icon: Mountain,
    badgeClass: "bg-secondary/15 text-secondary border-secondary/20",
  },
  Transportation: {
    label: "Transportation",
    icon: Bus,
    badgeClass: "bg-muted text-foreground border-border",
  },
  Accommodation: {
    label: "Accommodation",
    icon: BedDouble,
    badgeClass: "bg-primary/10 text-primary border-primary/20",
  },
  Shopping: {
    label: "Shopping",
    icon: ShoppingBag,
    badgeClass: "bg-accent/15 text-accent border-accent/20",
  },
  Nature: {
    label: "Nature",
    icon: Compass,
    badgeClass: "bg-success/15 text-success border-success/20",
  },
  Entertainment: {
    label: "Entertainment",
    icon: Music,
    badgeClass: "bg-secondary/15 text-secondary border-secondary/20",
  },
  "Religious and Cultural Visits": {
    label: "Religious & Cultural",
    icon: Landmark,
    badgeClass: "bg-warning/20 text-warning-foreground border-warning/30",
  },
  Other: {
    label: "Other",
    icon: MoreHorizontal,
    badgeClass: "bg-muted text-muted-foreground border-border",
  },
};

export function formatActivityTime(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  const [rawH, rawM] = timeStr.split(":");
  const h = Number(rawH);
  const m = Number(rawM);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatActivityTimeRange(
  startTime: string | null | undefined,
  endTime: string | null | undefined
): string {
  const start = formatActivityTime(startTime);
  const end = formatActivityTime(endTime);
  if (start && end) return `${start} – ${end}`;
  if (start) return `Starts ${start}`;
  if (end) return `Ends ${end}`;
  return "Flexible timing";
}

/**
 * Sorts a single day's activities using one consistent strategy:
 * - If any activity on the day uses manual drag-and-drop ordering (`is_manual_order`),
 *   sort by `display_order ASC` (then start_time, created_at).
 * - Otherwise, sort chronologically by `start_time ASC NULLS LAST` (then display_order).
 */
export function sortDayActivities(
  activities: ItineraryActivity[]
): ItineraryActivity[] {
  const usesManualOrder = activities.some((a) => a.is_manual_order);

  return [...activities].sort((a, b) => {
    if (usesManualOrder) {
      if (a.display_order !== b.display_order) {
        return a.display_order - b.display_order;
      }
      const timeA = a.start_time ?? "99:99";
      const timeB = b.start_time ?? "99:99";
      if (timeA !== timeB) return timeA.localeCompare(timeB);
      return a.created_at.localeCompare(b.created_at);
    }

    const timeA = a.start_time ?? "99:99";
    const timeB = b.start_time ?? "99:99";
    if (timeA !== timeB) return timeA.localeCompare(timeB);
    if (a.display_order !== b.display_order) {
      return a.display_order - b.display_order;
    }
    return a.created_at.localeCompare(b.created_at);
  });
}

/**
 * Dynamically derives every itinerary day from the trip's `start_date`..`end_date`
 * without creating placeholder rows in PostgreSQL.
 */
export function generateTripDays(
  startDate: string,
  endDate: string,
  activities: ItineraryActivity[],
  referenceDate: Date = new Date()
): {
  days: GeneratedItineraryDay[];
  outOfRangeActivities: ItineraryActivity[];
} {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  if (!isValid(start) || !isValid(end) || end < start) {
    return { days: [], outOfRangeActivities: activities };
  }

  const todayIso = format(referenceDate, "yyyy-MM-dd");
  const groupedByDate = new Map<string, ItineraryActivity[]>();

  for (const activity of activities) {
    const bucket = groupedByDate.get(activity.activity_date) ?? [];
    bucket.push(activity);
    groupedByDate.set(activity.activity_date, bucket);
  }

  const days: GeneratedItineraryDay[] = [];
  let cursor = start;
  let dayNumber = 1;

  while (cursor <= end && dayNumber <= 366) {
    const isoDate = format(cursor, "yyyy-MM-dd");
    const dayStatus: DayProgressStatus =
      isoDate < todayIso ? "completed" : isoDate === todayIso ? "today" : "upcoming";

    const dayItems = sortDayActivities(groupedByDate.get(isoDate) ?? []);
    groupedByDate.delete(isoDate);

    days.push({
      dayNumber,
      date: isoDate,
      formattedDate: format(cursor, "d MMMM yyyy"),
      weekday: format(cursor, "EEEE"),
      dayStatus,
      activities: dayItems,
      totalEstimatedCost: sumEstimatedCosts(dayItems),
      conflicts: findDayScheduleConflicts(dayItems),
      isManualOrder: dayItems.some((item) => item.is_manual_order),
    });

    cursor = addDays(cursor, 1);
    dayNumber += 1;
  }

  const outOfRangeActivities: ItineraryActivity[] = [];
  for (const leftover of groupedByDate.values()) {
    outOfRangeActivities.push(...leftover);
  }

  outOfRangeActivities.sort((a, b) =>
    a.activity_date.localeCompare(b.activity_date)
  );

  return { days, outOfRangeActivities };
}

