import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { photoService } from "@/services/photoService";

export function useTravelPhotos() {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["travel-photos", "all", user?.id],
    queryFn: () => photoService.listAccessiblePhotos(),
    enabled: Boolean(
      configured && isAuthenticated && isEmailVerified && user?.id
    ),
  });
}

export function useEntryPhotos(journalEntryId: string | undefined) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["travel-photos", "entry", journalEntryId],
    queryFn: () => photoService.listPhotosByJournalEntry(journalEntryId!),
    enabled: Boolean(configured && journalEntryId),
  });
}

export function usePhotoMutations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: ({
      file,
      tripId,
      journalEntryId,
      caption,
      altText,
      displayOrder,
    }: {
      file: File;
      tripId?: string | null;
      journalEntryId?: string | null;
      caption?: string | null;
      altText?: string | null;
      displayOrder?: number;
    }) => {
      if (!user?.id) {
        throw new Error("You must be signed in to upload travel photos.");
      }
      return photoService.uploadPhoto(user.id, file, {
        tripId,
        journalEntryId,
        caption,
        altText,
        displayOrder,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["travel-photos"] });
    },
  });

  const updateCaptionMutation = useMutation({
    mutationFn: ({
      photoId,
      caption,
      altText,
    }: {
      photoId: string;
      caption?: string | null;
      altText?: string | null;
    }) => {
      if (!user?.id) {
        throw new Error("You must be signed in to edit photo captions.");
      }
      return photoService.updatePhotoMetadata(photoId, user.id, {
        caption,
        altText,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["travel-photos"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({
      photoId,
      storagePath,
    }: {
      photoId: string;
      storagePath?: string | null;
    }) => {
      if (!user?.id) {
        throw new Error("You must be signed in to delete travel photos.");
      }
      return photoService.deletePhoto(photoId, user.id, storagePath);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["travel-photos"] });
    },
  });

  return {
    uploadPhoto: uploadMutation.mutateAsync,
    isUploadingPhoto: uploadMutation.isPending,
    updatePhotoCaption: updateCaptionMutation.mutateAsync,
    isUpdatingCaption: updateCaptionMutation.isPending,
    deletePhoto: deleteMutation.mutateAsync,
    isDeletingPhoto: deleteMutation.isPending,
  };
}

