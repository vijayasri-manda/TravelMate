import { Check, Edit3, ImageOff, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TravelPhotoItem } from "@/types/journal";
import { formatTripDate } from "@/utils/tripHelpers";

interface PhotoCardProps {
  photo: TravelPhotoItem;
  isOwner: boolean;
  onOpenLightbox: (photo: TravelPhotoItem) => void;
  onSaveCaption: (photoId: string, caption: string) => Promise<void>;
  onDelete: (photo: TravelPhotoItem) => void;
}

export function PhotoCard({
  photo,
  isOwner,
  onOpenLightbox,
  onSaveCaption,
  onDelete,
}: PhotoCardProps) {
  const [editing, setEditing] = useState(false);
  const [captionValue, setCaptionValue] = useState(photo.caption ?? "");
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveCaption(photo.id, captionValue);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="group mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <button
        type="button"
        onClick={() => onOpenLightbox(photo)}
        className="block w-full overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {imageError || !photo.signedUrl ? (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 text-muted-foreground">
            <ImageOff className="h-6 w-6" aria-hidden="true" />
            <span className="text-xs">Private photo unavailable</span>
          </div>
        ) : (
          <img
            src={photo.signedUrl}
            alt={photo.alt_text || photo.caption || "Travel memory"}
            loading="lazy"
            onError={() => setImageError(true)}
            className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </button>

      <div className="space-y-2 p-3.5 text-xs">
        {editing ? (
          <div className="flex items-center gap-1.5">
            <Input
              value={captionValue}
              onChange={(e) => setCaptionValue(e.target.value)}
              placeholder="Write a caption..."
              className="h-8 text-xs"
            />
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="h-8 w-8 shrink-0"
              disabled={saving}
              aria-label="Save caption"
              onClick={() => void handleSave()}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-8 w-8 shrink-0"
              aria-label="Cancel editing caption"
              onClick={() => {
                setCaptionValue(photo.caption ?? "");
                setEditing(false);
              }}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <p className="text-sm font-medium text-foreground">
            {photo.caption || (
              <span className="italic text-muted-foreground">No caption</span>
            )}
          </p>
        )}

        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{formatTripDate(photo.uploaded_at.slice(0, 10))}</span>
          {isOwner && !editing && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Edit caption"
                onClick={() => setEditing(true)}
                className="rounded p-1 hover:bg-muted hover:text-foreground"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Delete photograph"
                onClick={() => onDelete(photo)}
                className="rounded p-1 hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

