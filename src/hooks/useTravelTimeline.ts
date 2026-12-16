import { useMemo } from "react";
import type { JournalEntryWithRelations } from "@/types/journal";
import { groupEntriesByYearAndMonth } from "@/utils/journalHelpers";

export function useTravelTimeline(entries: JournalEntryWithRelations[]) {
  return useMemo(() => groupEntriesByYearAndMonth(entries), [entries]);
}

