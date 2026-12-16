import type { JournalStatus, JournalVisibility, Tables } from "@/types/database.types";

export type JournalEntryRow = Tables<"journal_entries">;
export type TravelPhotoRow = Tables<"travel_photos">;

export interface JournalAuthorInfo {
  full_name: string;
  username: string | null;
  avatar_url: string | null;
}

export interface JournalDestinationInfo {
  id: string;
  name: string;
  country: string;
  city: string;
  image_url: string;
}

export interface JournalTripInfo {
  id: string;
  trip_name: string;
  start_date: string;
  end_date: string;
}

export interface JournalEntryWithRelations extends JournalEntryRow {
  author: JournalAuthorInfo;
  destination: JournalDestinationInfo | null;
  trip: JournalTripInfo | null;
}

export interface TravelPhotoItem extends TravelPhotoRow {
  signedUrl?: string | null;
}

export type JournalViewSection =
  | "all"
  | "mine"
  | "gallery"
  | "shared"
  | "drafts";

export interface JournalStatsSummary {
  totalEntries: number;
  totalPhotos: number;
  tripsDocumented: number;
  destinationsDocumented: number;
}

export interface JournalUpsertInput {
  title: string;
  content: string;
  entry_date: string;
  trip_id?: string | null;
  destination_id?: string | null;
  location_name?: string | null;
  tags: string[];
  visibility: JournalVisibility;
  status: JournalStatus;
}

export interface TimelineMonthGroup {
  monthKey: string;
  monthLabel: string;
  entries: JournalEntryWithRelations[];
}

export interface TimelineYearGroup {
  year: string;
  months: TimelineMonthGroup[];
}

