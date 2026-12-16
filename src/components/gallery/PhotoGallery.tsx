import { Camera } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { PhotoCard } from "@/components/gallery/PhotoCard";
import { PhotoLightbox } from "@/components/gallery/PhotoLightbox";
import type { TravelPhotoItem } from "@/types/journal";

interface PhotoGalleryProps {
  photos: TravelPhotoItem[];
  currentUserId: string | undefined;
  onSaveCaption: (photoId: string, caption: string) => Promise<void>;
  onDeletePhoto: (photo: TravelPhotoItem) => void;
}

export function PhotoGallery({
  photos,
  currentUserId,
  onSaveCaption,
  onDeletePhoto,
}: PhotoGalleryProps) {
  const [activePhoto, setActivePhoto] = useState<TravelPhotoItem | null>(null);

  if (photos.length === 0) {
    return (
      <EmptyState
        icon={Camera}
        title="No travel photographs yet"
        description="Upload photographs above to build your private trip gallery."
      />
    );
  }

  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {photos.map((photo) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            isOwner={Boolean(currentUserId && photo.user_id === currentUserId)}
            onOpenLightbox={setActivePhoto}
            onSaveCaption={onSaveCaption}
            onDelete={onDeletePhoto}
          />
        ))}
      </div>

      <PhotoLightbox
        photos={photos}
        activePhoto={activePhoto}
        onSelectPhoto={setActivePhoto}
        onClose={() => setActivePhoto(null)}
      />
    </>
  );
}

