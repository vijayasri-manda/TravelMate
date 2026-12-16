import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect } from "react";
import type { TravelPhotoItem } from "@/types/journal";

interface PhotoLightboxProps {
  photos: TravelPhotoItem[];
  activePhoto: TravelPhotoItem | null;
  onSelectPhoto: (photo: TravelPhotoItem) => void;
  onClose: () => void;
}

export function PhotoLightbox({
  photos,
  activePhoto,
  onSelectPhoto,
  onClose,
}: PhotoLightboxProps) {
  const currentIndex = activePhoto
    ? photos.findIndex((p) => p.id === activePhoto.id)
    : -1;

  useEffect(() => {
    if (!activePhoto) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" && currentIndex > 0) {
        onSelectPhoto(photos[currentIndex - 1]);
      } else if (
        event.key === "ArrowRight" &&
        currentIndex >= 0 &&
        currentIndex < photos.length - 1
      ) {
        onSelectPhoto(photos[currentIndex + 1]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePhoto, currentIndex, photos, onSelectPhoto, onClose]);

  if (!activePhoto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo lightbox"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      {currentIndex > 0 && (
        <button
          type="button"
          onClick={() => onSelectPhoto(photos[currentIndex - 1])}
          aria-label="Previous photo"
          className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {currentIndex >= 0 && currentIndex < photos.length - 1 && (
        <button
          type="button"
          onClick={() => onSelectPhoto(photos[currentIndex + 1])}
          aria-label="Next photo"
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
        >
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      <div className="max-h-[90vh] max-w-4xl space-y-3 text-center">
        {activePhoto.signedUrl && (
          <img
            src={activePhoto.signedUrl}
            alt={activePhoto.alt_text || activePhoto.caption || "Travel memory"}
            className="mx-auto max-h-[78vh] rounded-xl object-contain"
          />
        )}
        {activePhoto.caption && (
          <p className="text-sm font-medium text-white">
            {activePhoto.caption}
          </p>
        )}
        <p className="text-xs text-white/70">
          {currentIndex + 1} of {photos.length}
        </p>
      </div>
    </div>
  );
}

