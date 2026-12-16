import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { tripService } from "@/services/tripService";
import type { TripUpsertInput } from "@/types/trip";

export function useTrips() {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const queryClient = useQueryClient();
  const configured = isSupabaseConfigured();

  const canQuery = Boolean(
    configured && isAuthenticated && isEmailVerified && user?.id
  );

  const tripsQuery = useQuery({
    queryKey: ["trips", "list", user?.id],
    queryFn: () => tripService.listUserTrips(user!.id),
    enabled: canQuery,
  });

  const createTripMutation = useMutation({
    mutationFn: (input: TripUpsertInput) => {
      if (!user?.id) {
        throw new Error("You must be signed in to create a trip.");
      }
      return tripService.createTrip(user.id, input);
    },
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.setQueryData(["trips", "detail", created.id, user?.id], created);
    },
  });

  const cancelTripMutation = useMutation({
    mutationFn: (tripId: string) => {
      if (!user?.id) {
        throw new Error("You must be signed in to cancel a trip.");
      }
      return tripService.cancelTrip(tripId, user.id);
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.setQueryData(["trips", "detail", updated.id, user?.id], updated);
    },
  });

  const deleteTripMutation = useMutation({
    mutationFn: (tripId: string) => {
      if (!user?.id) {
        throw new Error("You must be signed in to delete a trip.");
      }
      return tripService.deleteTrip(tripId, user.id);
    },
    onSuccess: (_data, tripId) => {
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.removeQueries({ queryKey: ["trips", "detail", tripId] });
    },
  });

  return {
    trips: tripsQuery.data ?? [],
    isLoading: tripsQuery.isLoading,
    isFetching: tripsQuery.isFetching,
    error: tripsQuery.error,
    refetch: tripsQuery.refetch,
    createTrip: createTripMutation.mutateAsync,
    isCreatingTrip: createTripMutation.isPending,
    cancelTrip: cancelTripMutation.mutateAsync,
    isCancellingTrip: cancelTripMutation.isPending,
    deleteTrip: deleteTripMutation.mutateAsync,
    isDeletingTrip: deleteTripMutation.isPending,
  };
}

