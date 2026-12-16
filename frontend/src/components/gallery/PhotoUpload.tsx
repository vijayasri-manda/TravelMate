import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePhotoMutations } from "@/hooks/useJournalPhotos";
import { mapAuthError } from "@/utils/errorMapper";
import { validateTravelPhotoFile } from "@/utils/imageValidation";

interface QueuedPhotoItem {
  localId: string;
  file: File;
  previewUrl: string;
  caption: string;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

interface PhotoUploadProps {
  tripId?: string | null;
  journalEntryId?: string | null;
  onUploaded?: () => void;
}

export function PhotoUpload({
  tripId,
  journalEntryId,
  onUploaded,
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploadPhoto } = usePhotoMutations();
  const [queue, setQueue] = useState<QueuedPhotoItem[]>([]);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [uploadingAll, setUploadingAll] = useState(false);

  const queueRef = useRef<QueuedPhotoItem[]>([]);
  queueRef.current = queue;

  useEffect(() => {
    return () => {
      for (const item of queueRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const handleFilesSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectionError(null);
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const validItems: QueuedPhotoItem[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const err = validateTravelPhotoFile(file);
      if (err) {
        errors.push(err);
        continue;
      }
      validItems.push({
        localId: `${file.name}-${file.size}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        caption: "",
        status: "pending",
      });
    }

    if (errors.length > 0) {
      setSelectionError(errors.join(" "));
    }

    if (validItems.length > 0) {
      setQueue((prev) => [...prev, ...validItems]);
    }

    event.target.value = "";
  };

  const removeFromQueue = (localId: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((q) => q.localId !== localId);
    });
  };

  const uploadSingleItem = async (item: QueuedPhotoItem, order: number) => {
    setQueue((prev) =>
      prev.map((q) =>
        q.localId === item.localId
          ? { ...q, status: "uploading", error: undefined }
          : q
      )
    );

    try {
      await uploadPhoto({
        file: item.file,
        tripId: tripId || null,
        journalEntryId: journalEntryId || null,
        caption: item.caption,
        altText: item.caption || item.file.name,
        displayOrder: order,
      });

      setQueue((prev) =>
        prev.map((q) =>
          q.localId === item.localId ? { ...q, status: "done" } : q
        )
      );
      return true;
    } catch (err) {
      setQueue((prev) =>
        prev.map((q) =>
          q.localId === item.localId
            ? { ...q, status: "error", error: mapAuthError(err) }
            : q
        )
      );
      return false;
    }
  };

  const handleUploadAll = async () => {
    const pendingOrFailed = queue.filter(
      (q) => q.status === "pending" || q.status === "error"
    );
    if (pendingOrFailed.length === 0) return;

    setUploadingAll(true);
    let anySucceeded = false;

    for (let i = 0; i < pendingOrFailed.length; i += 1) {
      const ok = await uploadSingleItem(pendingOrFailed[i], i);
      if (ok) anySucceeded = true;
    }

    setUploadingAll(false);
    if (anySucceeded) {
      onUploaded?.();
    }
  };

  const hasPending = queue.some(
    (q) => q.status === "pending" || q.status === "error"
  );

  return (
    <div className="space-y-4 rounded-2xl border border-dashed border-border bg-muted/20 p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-sm font-bold">
            Upload Travel Photographs
          </p>
          <p className="text-xs text-muted-foreground">
            Private storage (`travel-photos`): JPEG, PNG, or WebP up to 10 MB
            each.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFilesSelected}
          aria-label="Select travel photographs"
        />

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploadingAll}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Select Photos
          </Button>
          {hasPending && (
            <Button
              type="button"
              variant="accent"
              size="sm"
              disabled={uploadingAll}
              onClick={() => void handleUploadAll()}
            >
              {uploadingAll ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload Selected
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {selectionError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{selectionError}</span>
        </div>
      )}

      {queue.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {queue.map((item, idx) => (
            <div
              key={item.localId}
              className="space-y-2.5 rounded-xl border border-border bg-card p-3"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-muted">
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="h-full w-full object-cover"
                />
                {item.status === "done" && (
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-success px-2 py-0.5 text-[10px] font-semibold text-white">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Uploaded
                  </span>
                )}
              </div>

              <Input
                type="text"
                placeholder="Add a caption..."
                value={item.caption}
                disabled={item.status === "uploading" || item.status === "done"}
                onChange={(e) =>
                  setQueue((prev) =>
                    prev.map((q) =>
                      q.localId === item.localId
                        ? { ...q, caption: e.target.value }
                        : q
                    )
                  )
                }
                className="h-8 text-xs"
              />

              {item.status === "error" && item.error && (
                <p className="text-[11px] text-destructive">{item.error}</p>
              )}

              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="truncate">{item.file.name}</span>
                <div className="flex items-center gap-1">
                  {item.status === "error" && (
                    <button
                      type="button"
                      onClick={() => void uploadSingleItem(item, idx)}
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      Retry
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFromQueue(item.localId)}
                    aria-label={`Remove ${item.file.name} from queue`}
                    className="rounded p-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

