import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { profileService } from "@/services/profileService";
import type { ProfileUpdatePayload } from "@/types/profile";

export function useProfile() {
  const { user, profile, profileLoading, profileError, refreshProfile, setProfile } =
    useAuth();

  const updateProfileMutation = useMutation({
    mutationFn: async (payload: ProfileUpdatePayload) => {
      if (!user) {
        throw new Error("You must be signed in to update your profile.");
      }
      return profileService.updateProfile(user.id, payload);
    },
    onSuccess: (updated) => {
      setProfile(updated);
    },
  });

  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!user) {
        throw new Error("You must be signed in to upload a profile picture.");
      }
      return profileService.uploadAvatar(user.id, file, profile?.avatar_url);
    },
    onSuccess: (updated) => {
      setProfile(updated);
    },
  });

  const removeAvatarMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error("You must be signed in to remove your profile picture.");
      }
      return profileService.removeAvatar(user.id, profile?.avatar_url ?? null);
    },
    onSuccess: (updated) => {
      setProfile(updated);
    },
  });

  return {
    profile,
    profileLoading,
    profileError,
    refreshProfile,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
    uploadAvatar: uploadAvatarMutation.mutateAsync,
    isUploadingAvatar: uploadAvatarMutation.isPending,
    removeAvatar: removeAvatarMutation.mutateAsync,
    isRemovingAvatar: removeAvatarMutation.isPending,
  };
}

