import { useMutation, useQueryClient } from "@tanstack/react-query";
import { itineraryService } from "@/services/itineraryService";
import type { ActivityUpsertInput, ItineraryActivity } from "@/types/itinerary";

export function useActivityMutations(tripId: string | undefined) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (input: ActivityUpsertInput) =>
      itineraryService.createActivity(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["itineraries", tripId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      activityId,
      input,
    }: {
      activityId: string;
      input: ActivityUpsertInput;
    }) => itineraryService.updateActivity(activityId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["itineraries", tripId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (activityId: string) =>
      itineraryService.deleteActivity(activityId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["itineraries", tripId] });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: ({
      activityDate,
      orderedIds,
    }: {
      activityDate: string;
      orderedIds: string[];
    }) => {
      if (!tripId) {
        throw new Error("Trip ID is required to reorder activities.");
      }
      return itineraryService.reorderDayActivities(
        tripId,
        activityDate,
        orderedIds
      );
    },
    onMutate: async ({ activityDate, orderedIds }) => {
      await queryClient.cancelQueries({ queryKey: ["itineraries", tripId] });
      const previous = queryClient.getQueryData<ItineraryActivity[]>([
        "itineraries",
        tripId,
      ]);

      if (previous) {
        const orderLookup = new Map<string, number>();
        orderedIds.forEach((id, index) => orderLookup.set(id, index));

        const optimistic = previous.map((item) => {
          if (item.activity_date !== activityDate) return item;
          const nextOrder = orderLookup.get(item.id);
          if (nextOrder === undefined) return item;
          return {
            ...item,
            display_order: nextOrder,
            is_manual_order: true,
          };
        });

        queryClient.setQueryData(["itineraries", tripId], optimistic);
      }

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["itineraries", tripId], context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["itineraries", tripId] });
    },
  });

  const resetOrderMutation = useMutation({
    mutationFn: (activityDate: string) => {
      if (!tripId) {
        throw new Error("Trip ID is required.");
      }
      return itineraryService.resetDayToTimeOrder(tripId, activityDate);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["itineraries", tripId] });
    },
  });

  return {
    createActivity: createMutation.mutateAsync,
    isCreatingActivity: createMutation.isPending,
    updateActivity: updateMutation.mutateAsync,
    isUpdatingActivity: updateMutation.isPending,
    deleteActivity: deleteMutation.mutateAsync,
    isDeletingActivity: deleteMutation.isPending,
    reorderDayActivities: reorderMutation.mutateAsync,
    isReordering: reorderMutation.isPending,
    resetDayToTimeOrder: resetOrderMutation.mutateAsync,
    isResettingOrder: resetOrderMutation.isPending,
  };
}

