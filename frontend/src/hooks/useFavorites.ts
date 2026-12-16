import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { favoriteService } from "@/services/favoriteService";
import { mapAuthError } from "@/utils/errorMapper";

export function useFavorites() {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  const configured = isSupabaseConfigured();
  const canPersistFavorites = Boolean(
    configured && isAuthenticated && isEmailVerified && user?.id
  );

  const favoriteIdsQuery = useQuery({
    queryKey: ["favorites", "ids", user?.id],
    queryFn: () => favoriteService.getUserFavoriteIds(user!.id),
    enabled: canPersistFavorites,
  });

  const favoritesListQuery = useQuery({
    queryKey: ["favorites", "list", user?.id],
    queryFn: () => favoriteService.getUserFavorites(user!.id),
    enabled: canPersistFavorites,
  });

  const favoriteIdsSet = useMemo(
    () => new Set(favoriteIdsQuery.data ?? []),
    [favoriteIdsQuery.data]
  );

  const toggleMutation = useMutation({
    mutationFn: async ({
      destinationId,
      currentlyFavorite,
    }: {
      destinationId: string;
      currentlyFavorite: boolean;
    }) => {
      if (!user?.id) {
        throw new Error("Please sign in to save favourite destinations.");
      }

      if (currentlyFavorite) {
        await favoriteService.removeFavorite(user.id, destinationId);
      } else {
        await favoriteService.addFavorite(user.id, destinationId);
      }
    },
    onMutate: async ({ destinationId, currentlyFavorite }) => {
      setFavoriteError(null);
      await queryClient.cancelQueries({
        queryKey: ["favorites", "ids", user?.id],
      });

      const previousIds =
        queryClient.getQueryData<string[]>(["favorites", "ids", user?.id]) ?? [];

      const optimisticIds = currentlyFavorite
        ? previousIds.filter((id) => id !== destinationId)
        : Array.from(new Set([...previousIds, destinationId]));

      queryClient.setQueryData(["favorites", "ids", user?.id], optimisticIds);
      return { previousIds };
    },
    onError: (err, _vars, context) => {
      if (context?.previousIds) {
        queryClient.setQueryData(
          ["favorites", "ids", user?.id],
          context.previousIds
        );
      }
      setFavoriteError(mapAuthError(err));
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: ["favorites", "ids", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["favorites", "list", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["destinations"],
      });
    },
  });

  const isFavorite = useCallback(
    (destinationId: string) => favoriteIdsSet.has(destinationId),
    [favoriteIdsSet]
  );

  const toggleFavorite = useCallback(
    async (destinationId: string) => {
      if (!isAuthenticated || !user) {
        navigate("/login", { state: { from: location } });
        return;
      }

      if (!isEmailVerified) {
        navigate("/verify-email", {
          state: { email: user.email, from: location },
        });
        return;
      }

      await toggleMutation.mutateAsync({
        destinationId,
        currentlyFavorite: favoriteIdsSet.has(destinationId),
      });
    },
    [
      isAuthenticated,
      isEmailVerified,
      user,
      navigate,
      location,
      toggleMutation,
      favoriteIdsSet,
    ]
  );

  return {
    favoriteIds: favoriteIdsSet,
    favorites: favoritesListQuery.data ?? [],
    isLoadingFavorites:
      favoriteIdsQuery.isLoading || favoritesListQuery.isLoading,
    favoritesLoadError: favoritesListQuery.error
      ? mapAuthError(favoritesListQuery.error)
      : null,
    favoriteActionError: favoriteError,
    clearFavoriteError: () => setFavoriteError(null),
    isFavorite,
    toggleFavorite,
    isTogglingFavorite: toggleMutation.isPending,
    refetchFavorites: favoritesListQuery.refetch,
  };
}

