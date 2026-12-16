import type {
  ItineraryActivity,
  ScheduleConflictPair,
} from "@/types/itinerary";

/**
 * Converts `HH:MM` or `HH:MM:SS` to minutes from midnight.
 * Returns null if the string is missing or malformed.
 */
export function parseTimeToMinutes(timeStr: string | null | undefined): number | null {
  if (!timeStr) return null;
  const parts = timeStr.trim().split(":");
  if (parts.length < 2) return null;
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

/**
 * Checks whether two time intervals [startA, endA) and [startB, endB) overlap.
 * Adjacent intervals (e.g. 09:00-10:00 and 10:00-11:00) return false.
 */
export function doTimeRangesOverlap(
  startA: string | null | undefined,
  endA: string | null | undefined,
  startB: string | null | undefined,
  endB: string | null | undefined
): boolean {
  const sA = parseTimeToMinutes(startA);
  const eA = parseTimeToMinutes(endA);
  const sB = parseTimeToMinutes(startB);
  const eB = parseTimeToMinutes(endB);

  if (sA === null || eA === null || sB === null || eB === null) {
    return false;
  }

  return sA < eB && sB < eA;
}

/**
 * Detects all overlapping activity pairs for a single day's activities.
 */
export function findDayScheduleConflicts(
  dayActivities: ItineraryActivity[]
): ScheduleConflictPair[] {
  const conflicts: ScheduleConflictPair[] = [];

  for (let i = 0; i < dayActivities.length; i += 1) {
    for (let j = i + 1; j < dayActivities.length; j += 1) {
      const a = dayActivities[i];
      const b = dayActivities[j];
      if (
        a.activity_date === b.activity_date &&
        doTimeRangesOverlap(a.start_time, a.end_time, b.start_time, b.end_time)
      ) {
        conflicts.push({ activityA: a, activityB: b });
      }
    }
  }

  return conflicts;
}

/**
 * Finds existing activities on the target date that overlap a candidate time range.
 */
export function findConflictingActivitiesForCandidate(
  existingActivities: ItineraryActivity[],
  candidate: {
    id?: string;
    activity_date: string;
    start_time?: string | null;
    end_time?: string | null;
  }
): ItineraryActivity[] {
  return existingActivities.filter((item) => {
    if (candidate.id && item.id === candidate.id) return false;
    if (item.activity_date !== candidate.activity_date) return false;
    return doTimeRangesOverlap(
      candidate.start_time,
      candidate.end_time,
      item.start_time,
      item.end_time
    );
  });
}

