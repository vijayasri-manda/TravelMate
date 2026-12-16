import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { reviewService } from "@/services/reviewService";
import type { ReviewSortOption, ReviewUpsertInput } from "@/types/review";
import { calculateDestinationRatingStats } from "@/utils/ratingHelpers";

export function useDestinationReviewsList(
  destinationId: string | undefined,
  sortBy: ReviewSortOption = "newest"
) {
  const configured = isSupabaseConfigured();

  const query = useQuery({
    queryKey: ["reviews", "destination", destinationId, sortBy],
    queryFn: () => reviewService.listByDestination(destinationId!, sortBy),
    enabled: Boolean(configured && destinationId),
  });

  const stats = useMemo(
    () => calculateDestinationRatingStats(query.data ?? []),
    [query.data]
  );

  return {
    reviews: query.data ?? [],
    stats,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useReviewMutations(destinationId: string | undefined) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const invalidate = () => {
    void queryClient.invalidateQueries({
      queryKey: ["reviews", "destination", destinationId],
    });
    void queryClient.invalidateQueries({
      queryKey: ["destinations"],
    });
  };

  const createMutation = useMutation({
    mutationFn: (input: ReviewUpsertInput) => {
      if (!user?.id || !destinationId) {
        throw new Error("Sign in and select a destination to submit a review.");
      }
      return reviewService.createReview(user.id, destinationId, input);
    },
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      reviewId,
      input,
    }: {
      reviewId: string;
      input: ReviewUpsertInput;
    }) => {
      if (!user?.id) {
        throw new Error("You must be signed in to update your review.");
      }
      return reviewService.updateReview(reviewId, user.id, input);
    },
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => {
      if (!user?.id) {
        throw new Error("You must be signed in to delete your review.");
      }
      return reviewService.deleteReview(reviewId, user.id);
    },
    onSuccess: invalidate,
  });

  return {
    createReview: createMutation.mutateAsync,
    isCreatingReview: createMutation.isPending,
    updateReview: updateMutation.mutateAsync,
    isUpdatingReview: updateMutation.isPending,
    deleteReview: deleteMutation.mutateAsync,
    isDeletingReview: deleteMutation.isPending,
  };
}

