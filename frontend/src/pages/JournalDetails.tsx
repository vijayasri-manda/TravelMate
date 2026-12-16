import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Edit3,
  Globe,
  Lock,
  Luggage,
  MapPin,
  Share2,
  ShieldAlert,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { PhotoUpload } from "@/components/gallery/PhotoUpload";
import { JournalPreview } from "@/components/journal/JournalPreview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useJournalEntryDetails, useJournalMutations } from "@/hooks/useJournal";
import { useEntryPhotos, usePhotoMutations } from "@/hooks/useJournalPhotos";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import type { JournalVisibility } from "@/types/database.types";
import type { TravelPhotoItem } from "@/types/journal";
import { mapAuthError } from "@/utils/errorMapper";
import { formatTripDate } from "@/utils/tripHelpers";

export function JournalDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const configured = isSupabaseConfigured();
  const { user } = useAuth();

  const entryQuery = useJournalEntryDetails(id);
  const photosQuery = useEntryPhotos(id);
  const { updateEntry, isUpdatingEntry, deleteEntry, isDeletingEntry } =
    useJournalMutations();
  const { updatePhotoCaption, deletePhoto, isDeletingPhoto } =
    usePhotoMutations();

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<TravelPhotoItem | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  if (!configured) {
    return (
      <div className="container py-12">
        <ErrorMessage message="Supabase environment variables are missing." />
      </div>
    );
  }

  if (entryQuery.isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading journal memory..." />
      </div>
    );
  }

  if (entryQuery.isError) {
    return (
      <div className="container py-12">
        <ErrorState
          title="Could not load journal entry"
          message={mapAuthError(entryQuery.error)}
          onRetry={() => void entryQuery.refetch()}
        />
      </div>
    );
  }

  const entry = entryQuery.data;

  if (!entry) {
    return (
      <div className="container py-12">
        <EmptyState
          icon={ShieldAlert}
          title="Journal entry unavailable"
          description="This memory is either private, unpublished, or no longer exists."
          action={
            <Button asChild variant="outline">
              <Link to={user ? "/journal" : "/explore"}>
                {user ? "Back to Travel Journal" : "Explore Destinations"}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const isOwner = Boolean(user && entry.user_id === user.id);
  const canViewTripMeta = Boolean(user && entry.trip);

  const VisIcon =
    entry.visibility === "public"
      ? Globe
      : entry.visibility === "trip_members"
        ? Users
        : Lock;

  const initials = entry.author.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const handleToggleVisibility = async (nextVisibility: JournalVisibility) => {
    if (!isOwner) return;
    setActionError(null);
    try {
      await updateEntry({
        entryId: entry.id,
        existingPublishedAt: entry.published_at,
        input: {
          title: entry.title,
          content: entry.content,
          entry_date: entry.entry_date,
          trip_id: entry.trip_id,
          destination_id: entry.destination_id,
          location_name: entry.location_name,
          tags: entry.tags,
          visibility: nextVisibility,
          status:
            nextVisibility === "public" ? "published" : entry.status,
        },
      });
    } catch (err) {
      setActionError(mapAuthError(err));
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      setActionError("Unable to copy the share link automatically.");
    }
  };

  const handleDeleteEntry = async () => {
    setActionError(null);
    try {
      await deleteEntry(entry.id);
      navigate("/journal");
    } catch (err) {
      setActionError(mapAuthError(err));
    }
  };

  const handleSavePhotoCaption = async (photoId: string, caption: string) => {
    setActionError(null);
    await updatePhotoCaption({ photoId, caption: caption || null });
  };

  const handleConfirmDeletePhoto = async () => {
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

  return (
    <div className="container max-w-4xl space-y-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={user ? "/journal" : "/explore"}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {user ? "Back to Travel Journal" : "Explore Destinations"}
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {entry.visibility === "public" && entry.status === "published" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyShareLink()}
            >
              {shareCopied ? (
                <>
                  <Check className="h-4 w-4 text-success" aria-hidden="true" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Copy Share Link
                </>
              )}
            </Button>
          )}

          {isOwner && (
            <>
              {entry.visibility !== "public" ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isUpdatingEntry}
                  onClick={() => void handleToggleVisibility("public")}
                >
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  Publish Publicly
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUpdatingEntry}
                  onClick={() => void handleToggleVisibility("private")}
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Make Private
                </Button>
              )}

              <Button asChild variant="outline" size="sm">
                <Link to={`/journal/${entry.id}/edit`}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  Edit
                </Link>
              </Button>

              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setConfirmDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            </>
          )}
        </div>
      </div>

      <ErrorMessage message={actionError} />

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={entry.status === "published" ? "success" : "warning"}>
              {entry.status === "published" ? "Published" : "Draft"}
            </Badge>
            <Badge variant="outline">
              <VisIcon className="h-3 w-3" aria-hidden="true" />
              {entry.visibility.replace("_", " ")}
            </Badge>
            {entry.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                #{tag}
              </Badge>
            ))}
          </div>

          <CardTitle className="font-display text-3xl font-extrabold leading-tight">
            {entry.title}
          </CardTitle>

          <div className="flex flex-col justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-bold text-primary">
                {entry.author.avatar_url ? (
                  <img
                    src={entry.author.avatar_url}
                    alt={entry.author.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold">{entry.author.full_name}</p>
                {entry.author.username && (
                  <p className="text-xs text-muted-foreground">
                    @{entry.author.username}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {formatTripDate(entry.entry_date)}
              </span>

              {entry.destination && (
                <Link
                  to={`/destinations/${entry.destination.id}`}
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {entry.destination.name}, {entry.destination.country}
                </Link>
              )}

              {!entry.destination && entry.location_name && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  {entry.location_name}
                </span>
              )}

              {canViewTripMeta && entry.trip && (
                <Link
                  to={`/trips/${entry.trip.id}`}
                  className="inline-flex items-center gap-1 font-medium text-secondary hover:underline"
                >
                  <Luggage className="h-3.5 w-3.5" aria-hidden="true" />
                  {entry.trip.trip_name}
                </Link>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="rounded-xl border border-border/60 bg-background/50 p-5 sm:p-6">
            <JournalPreview content={entry.content} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Created {formatTripDate(entry.created_at.slice(0, 10))}
            </span>
            <span>
              Last updated {formatTripDate(entry.updated_at.slice(0, 10))}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Attached Travel Photographs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Attached Photographs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {isOwner && (
            <PhotoUpload
              tripId={entry.trip_id}
              journalEntryId={entry.id}
            />
          )}

          {photosQuery.isLoading ? (
            <LoadingSpinner label="Loading attached photographs..." />
          ) : photosQuery.isError ? (
            <ErrorState
              title="Unable to load photographs"
              message={mapAuthError(photosQuery.error)}
              onRetry={() => void photosQuery.refetch()}
            />
          ) : (
            <PhotoGallery
              photos={photosQuery.data ?? []}
              currentUserId={user?.id}
              onSaveCaption={handleSavePhotoCaption}
              onDeletePhoto={setPhotoToDelete}
            />
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete this journal entry?"
        description="This permanently removes the journal story. Attached photographs will remain in your gallery unless deleted separately."
        confirmLabel="Delete Entry"
        isPending={isDeletingEntry}
        onConfirm={() => void handleDeleteEntry()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(photoToDelete)}
        title="Delete photograph?"
        description="This will permanently remove the photograph from storage and your gallery."
        confirmLabel="Delete Photo"
        isPending={isDeletingPhoto}
        onConfirm={() => void handleConfirmDeletePhoto()}
        onCancel={() => setPhotoToDelete(null)}
      />
    </div>
  );
}
