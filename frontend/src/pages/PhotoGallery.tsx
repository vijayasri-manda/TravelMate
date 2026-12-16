import { ArrowLeft, Camera, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { PhotoUpload } from "@/components/gallery/PhotoUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { usePhotoMutations, useTravelPhotos } from "@/hooks/useJournalPhotos";
import { useTrips } from "@/hooks/useTrips";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import type { TravelPhotoItem } from "@/types/journal";
import { mapAuthError } from "@/utils/errorMapper";

export function PhotoGalleryPage() {
  const configured = isSupabaseConfigured();
  const { user } = useAuth();
  const photosQuery = useTravelPhotos();
  const { updatePhotoCaption, deletePhoto, isDeletingPhoto } =
    usePhotoMutations();
  const { trips } = useTrips();

  const [searchCaption, setSearchCaption] = useState("");
  const [tripFilter, setTripFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [photoToDelete, setPhotoToDelete] = useState<TravelPhotoItem | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const photos = useMemo(() => photosQuery.data ?? [], [photosQuery.data]);

  const filteredPhotos = useMemo(() => {
    const q = searchCaption.trim().toLowerCase();
    return photos.filter((photo) => {
      if (tripFilter !== "all" && photo.trip_id !== tripFilter) return false;
      const uploadDate = photo.uploaded_at.slice(0, 10);
      if (dateFrom && uploadDate < dateFrom) return false;
      if (dateTo && uploadDate > dateTo) return false;
      if (!q) return true;
      return (photo.caption ?? "").toLowerCase().includes(q);
    });
  }, [dateFrom, dateTo, photos, searchCaption, tripFilter]);

  const handleSaveCaption = async (photoId: string, caption: string) => {
    setActionError(null);
    await updatePhotoCaption({ photoId, caption: caption || null });
  };

  const handleConfirmDelete = async () => {
    if (!photoToDelete) return;
    setActionError(null);
    try {
      await deletePhoto({
        photoId: photoToDelete.id,
        storagePath: photoToDelete.storage_path,
      });
      setPhotoToDelete(null);
    } catch (err) {
      setActionError(mapAuthError(err));
    }
  };

  if (!configured) {
    return (
      <div className="container py-12">
        <ErrorMessage message="Supabase environment variables are missing." />
      </div>
    );
  }

  return (
    <div className="container space-y-8 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link to="/journal">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Travel Journal
            </Link>
          </Button>
          <SectionHeader
            title="Travel Photo Gallery"
            description="Upload high-resolution JPEG, PNG, or WebP travel memories stored securely in your private Supabase bucket."
          />
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm">
          <Camera className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="font-semibold">{photos.length}</span>
          <span className="text-muted-foreground">
            photo{photos.length === 1 ? "" : "s"} stored
          </span>
        </div>
      </div>

      <ErrorMessage message={actionError} />

      <Card>
        <CardContent className="p-5">
          <PhotoUpload tripId={tripFilter !== "all" ? tripFilter : null} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchCaption}
              onChange={(e) => setSearchCaption(e.target.value)}
              placeholder="Search captions..."
              className="pl-9"
              aria-label="Search photo captions"
            />
          </div>

          <select
            value={tripFilter}
            onChange={(e) => setTripFilter(e.target.value)}
            aria-label="Filter photos by trip"
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Trips</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.trip_name}
              </option>
            ))}
          </select>

          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Uploaded from date"
          />

          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Uploaded until date"
            />
            {(searchCaption || tripFilter !== "all" || dateFrom || dateTo) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchCaption("");
                  setTripFilter("all");
                  setDateFrom("");
                  setDateTo("");
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {photosQuery.isLoading ? (
        <LoadingSpinner label="Loading your travel photographs..." />
      ) : photosQuery.isError ? (
        <ErrorState
          title="Could not load photo gallery"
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

      <ConfirmDialog
        open={Boolean(photoToDelete)}
        title="Delete travel photograph?"
        description="This will permanently remove the photograph and its caption from private storage."
        confirmLabel="Delete Photo"
        isPending={isDeletingPhoto}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPhotoToDelete(null)}
      />
    </div>
  );
}
