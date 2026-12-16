import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { tripService } from "@/services/tripService";
import type { TripUpsertInput } from "@/types/trip";

export function useTripDetails(tripId: string | undefined) {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const queryClient = useQueryClient();
  const configured = isSupabaseConfigured();

  const canQuery = Boolean(
    configured && isAuthenticated && isEmailVerified && user?.id && tripId
  );

  const detailQuery = useQuery({
    queryKey: ["trips", "detail", tripId, user?.id],
    queryFn: () => tripService.getTripById(tripId!, user!.id),
    enabled: canQuery,
  });

  const updateTripMutation = useMutation({
    mutationFn: (input: TripUpsertInput) => {
      if (!user?.id || !tripId) {
        throw new Error("Authentication and trip ID are required.");
      }
      return tripService.updateTrip(tripId, user.id, input);
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(
        ["trips", "detail", updated.id, user?.id],
        updated
      );
      void queryClient.invalidateQueries({ queryKey: ["trips", "list"] });
    },
  });

  const cancelTripMutation = useMutation({
    mutationFn: () => {
      if (!user?.id || !tripId) {
        throw new Error("Authentication and trip ID are required.");
      }
      return tripService.cancelTrip(tripId, user.id);
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(
        ["trips", "detail", updated.id, user?.id],
        updated
      );
      void queryClient.invalidateQueries({ queryKey: ["trips", "list"] });
    },
  });

  const deleteTripMutation = useMutation({
    mutationFn: () => {
      if (!user?.id || !tripId) {
        throw new Error("Authentication and trip ID are required.");
      }
      return tripService.deleteTrip(tripId, user.id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
    },
  });

  return {
    trip: detailQuery.data ?? null,
    isLoading: detailQuery.isLoading,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
    updateTrip: updateTripMutation.mutateAsync,
    isUpdatingTrip: updateTripMutation.isPending,
    cancelTrip: cancelTripMutation.mutateAsync,
    isCancellingTrip: cancelTripMutation.isPending,
    deleteTrip: deleteTripMutation.mutateAsync,
    isDeletingTrip: deleteTripMutation.isPending,
  };
}

