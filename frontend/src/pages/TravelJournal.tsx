import {
  BookOpen,
  Calendar,
  Camera,
  Clock,
  Compass,
  FileText,
  Images,
  LayoutGrid,
  MapPin,
  Plus,
  Search,
  Share2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { PhotoUpload } from "@/components/gallery/PhotoUpload";
import { JournalCard } from "@/components/journal/JournalCard";
import { JournalTimeline } from "@/components/journal/JournalTimeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useJournalEntries } from "@/hooks/useJournal";
import { usePhotoMutations, useTravelPhotos } from "@/hooks/useJournalPhotos";
import { useTravelTimeline } from "@/hooks/useTravelTimeline";
import { useTrips } from "@/hooks/useTrips";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import type { JournalViewSection, TravelPhotoItem } from "@/types/journal";
import { mapAuthError } from "@/utils/errorMapper";
import { calculateJournalStats } from "@/utils/journalHelpers";

const VIEW_TABS: {
  id: JournalViewSection;
  label: string;
  icon: typeof BookOpen;
}[] = [
  { id: "all", label: "All Memories", icon: BookOpen },
  { id: "mine", label: "My Journal Entries", icon: FileText },
  { id: "gallery", label: "Photo Gallery", icon: Images },
  { id: "shared", label: "Shared Memories", icon: Share2 },
  { id: "drafts", label: "Draft Entries", icon: Clock },
];

export function TravelJournalPage() {
  const configured = isSupabaseConfigured();
  const { user } = useAuth();
  const entriesQuery = useJournalEntries();
  const photosQuery = useTravelPhotos();
  const { updatePhotoCaption, deletePhoto, isDeletingPhoto } =
    usePhotoMutations();
  const { trips } = useTrips();

  const [activeTab, setActiveTab] = useState<JournalViewSection>("all");
  const [layoutMode, setLayoutMode] = useState<"grid" | "timeline">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [tripFilter, setTripFilter] = useState("all");
  const [destinationFilter, setDestinationFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

  const [photoToDelete, setPhotoToDelete] = useState<TravelPhotoItem | null>(
    null
  );
  const [galleryError, setGalleryError] = useState<string | null>(null);

  const entries = useMemo(() => entriesQuery.data ?? [], [entriesQuery.data]);
  const photos = useMemo(() => photosQuery.data ?? [], [photosQuery.data]);

  const stats = useMemo(
    () => calculateJournalStats(entries, photos, user?.id),
    [entries, photos, user?.id]
  );

  // Map each journal entry to its first attached signed photo URL (if any)
  const coverPhotoMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const photo of photos) {
      if (photo.journal_entry_id && photo.signedUrl && !map.has(photo.journal_entry_id)) {
        map.set(photo.journal_entry_id, photo.signedUrl);
      }
    }
    return map;
  }, [photos]);

  const destinationOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of entries) {
      if (entry.destination) {
        map.set(entry.destination.id, entry.destination.name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = entries.filter((entry) => {
      if (activeTab === "mine" && entry.user_id !== user?.id) {
        return false;
      }
      if (
        activeTab === "shared" &&
        !(entry.status === "published" && entry.visibility !== "private")
      ) {
        return false;
      }
      if (
        activeTab === "drafts" &&
        !(entry.user_id === user?.id && entry.status === "draft")
      ) {
        return false;
      }

      if (tripFilter !== "all" && entry.trip_id !== tripFilter) {
        return false;
      }
      if (
        destinationFilter !== "all" &&
        entry.destination_id !== destinationFilter
      ) {
        return false;
      }
      if (dateFrom && entry.entry_date < dateFrom) {
        return false;
      }
      if (dateTo && entry.entry_date > dateTo) {
        return false;
      }

      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        (entry.location_name ?? "").toLowerCase().includes(q) ||
        (entry.destination?.name ?? "").toLowerCase().includes(q) ||
        (entry.trip?.trip_name ?? "").toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...matched].sort((a, b) => {
      const cmp = a.entry_date.localeCompare(b.entry_date);
      if (cmp !== 0) return sortBy === "newest" ? -cmp : cmp;
      return sortBy === "newest"
        ? b.created_at.localeCompare(a.created_at)
        : a.created_at.localeCompare(b.created_at);
    });
  }, [
    activeTab,
    dateFrom,
    dateTo,
    destinationFilter,
    entries,
    searchQuery,
    sortBy,
    tripFilter,
    user?.id,
  ]);

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return photos.filter((photo) => {
      if (tripFilter !== "all" && photo.trip_id !== tripFilter) return false;
      const uploadDate = photo.uploaded_at.slice(0, 10);
      if (dateFrom && uploadDate < dateFrom) return false;
      if (dateTo && uploadDate > dateTo) return false;
      if (!q) return true;
      return (photo.caption ?? "").toLowerCase().includes(q);
    });
  }, [dateFrom, dateTo, photos, searchQuery, tripFilter]);

  const timelineGroups = useTravelTimeline(filteredEntries);

  const hasActiveFilters = Boolean(
    searchQuery ||
      tripFilter !== "all" ||
      destinationFilter !== "all" ||
      dateFrom ||
      dateTo
  );

  const resetFilters = () => {
    setSearchQuery("");
    setTripFilter("all");
    setDestinationFilter("all");
    setDateFrom("");
    setDateTo("");
  };

  const handleSaveCaption = async (photoId: string, caption: string) => {
    setGalleryError(null);
    await updatePhotoCaption({ photoId, caption: caption || null });
  };

  const handleConfirmDeletePhoto = async () => {
    if (!photoToDelete) return;
    setGalleryError(null);
    try {
      await deletePhoto({
        photoId: photoToDelete.id,
        storagePath: photoToDelete.storage_path,
      });
      setPhotoToDelete(null);
    } catch (err) {
      setGalleryError(mapAuthError(err));
    }
  };

  if (!configured) {
    return (
      <div className="container py-12">
        <ErrorMessage message="Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to use Travel Journal." />
      </div>
    );
  }

  return (
    <div className="container space-y-8 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader
          title="My Travel Journal"
          description="Every journey has a story. Capture your experiences and keep your travel memories alive."
        />
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/journal/gallery">
              <Images className="h-4 w-4" aria-hidden="true" />
              Photo Gallery
            </Link>
          </Button>
          <Button asChild>
            <Link to="/journal/create">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create New Journal Entry
            </Link>
          </Button>
        </div>
      </div>

      {/* Journal Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Journal Entries
              </p>
              <p className="font-display text-2xl font-extrabold">
                {stats.totalEntries}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Uploaded Photographs
              </p>
              <p className="font-display text-2xl font-extrabold">
                {stats.totalPhotos}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Trips Documented
              </p>
              <p className="font-display text-2xl font-extrabold">
                {stats.tripsDocumented}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/15 text-success">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Destinations Documented
              </p>
              <p className="font-display text-2xl font-extrabold">
                {stats.destinationsDocumented}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Tabs & Layout Toggle */}
      <div className="flex flex-col gap-3 border-b border-border pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Journal views">
          {VIEW_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab !== "gallery" && (
          <div className="inline-flex items-center gap-1 self-start rounded-xl border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setLayoutMode("grid")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                layoutMode === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("timeline")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                layoutMode === "timeline"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Timeline
            </button>
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, stories, tags, or places..."
              className="pl-9"
              aria-label="Search journal memories"
            />
          </div>

          <select
            value={tripFilter}
            onChange={(e) => setTripFilter(e.target.value)}
            aria-label="Filter by trip"
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Trips</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.trip_name}
              </option>
            ))}
          </select>

          {activeTab !== "gallery" && (
            <select
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value)}
              aria-label="Filter by destination"
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Destinations</option>
              {destinationOptions.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.name}
                </option>
              ))}
            </select>
          )}

          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Filter from date"
          />

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "oldest")
              }
              aria-label="Sort journal entries"
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      {activeTab === "gallery" ? (
        <div className="space-y-6">
          <ErrorMessage message={galleryError} />
          <Card>
            <CardContent className="p-5">
              <PhotoUpload
                tripId={tripFilter !== "all" ? tripFilter : null}
              />
            </CardContent>
          </Card>

          {photosQuery.isLoading ? (
            <LoadingSpinner label="Loading your private photo gallery..." />
          ) : photosQuery.isError ? (
            <ErrorState
              title="Could not load travel photos"
              message={mapAuthError(photosQuery.error)}
              onRetry={() => void photosQuery.refetch()}
            />
          ) : (
            <PhotoGallery
              photos={filteredPhotos}
              currentUserId={user?.id}
              onSaveCaption={handleSaveCaption}
              onDeletePhoto={setPhotoToDelete}
            />
          )}
        </div>
      ) : entriesQuery.isLoading ? (
        <LoadingSpinner label="Loading your travel journal..." />
      ) : entriesQuery.isError ? (
        <ErrorState
          title="Could not load travel journal"
          message={mapAuthError(entriesQuery.error)}
          onRetry={() => void entriesQuery.refetch()}
        />
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={
            hasActiveFilters
              ? "No matching journal entries"
              : activeTab === "drafts"
                ? "No drafts saved"
                : activeTab === "shared"
                  ? "No shared memories yet"
                  : "Your travel journal is empty"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search query, trip filter, or date range."
              : "Start documenting your journeys with rich Markdown stories, locations, and travel photos."
          }
          action={
            hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={resetFilters}>
                Clear Filters
              </Button>
            ) : (
              <Button asChild>
                <Link to="/journal/create">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Write Your First Story
                </Link>
              </Button>
            )
          }
        />
      ) : layoutMode === "timeline" ? (
        <JournalTimeline timeline={timelineGroups} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((entry) => (
            <JournalCard
              key={entry.id}
              entry={entry}
              coverUrl={coverPhotoMap.get(entry.id)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(photoToDelete)}
        title="Delete travel photograph?"
        description="This will permanently remove the photograph and its caption from your private travel gallery."
        confirmLabel="Delete Photo"
        isPending={isDeletingPhoto}
        onConfirm={() => void handleConfirmDeletePhoto()}
        onCancel={() => setPhotoToDelete(null)}
      />
    </div>
  );
}
