import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { tripMemberService } from "@/services/tripMemberService";

export function useTripMembers(tripId: string | undefined) {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const queryClient = useQueryClient();
  const configured = isSupabaseConfigured();

  const canQuery = Boolean(
    configured && isAuthenticated && isEmailVerified && user?.id && tripId
  );

  const membersQuery = useQuery({
    queryKey: ["trips", "members", tripId],
    queryFn: () => tripMemberService.getTripMembers(tripId!),
    enabled: canQuery,
  });

  const addMemberMutation = useMutation({
    mutationFn: ({
      identifier,
      role,
    }: {
      identifier: string;
      role: "editor" | "viewer";
    }) => {
      if (!tripId) {
        throw new Error("Trip ID is required.");
      }
      return tripMemberService.addTripMember(tripId, identifier, role);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["trips", "members", tripId],
      });
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({
      memberId,
      role,
    }: {
      memberId: string;
      role: "editor" | "viewer";
    }) => tripMemberService.updateMemberRole(memberId, role),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["trips", "members", tripId],
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) => tripMemberService.removeMember(memberId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["trips", "members", tripId],
      });
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
    },
  });

  return {
    members: membersQuery.data ?? [],
    isLoading: membersQuery.isLoading,
    error: membersQuery.error,
    refetch: membersQuery.refetch,
    addMember: addMemberMutation.mutateAsync,
    isAddingMember: addMemberMutation.isPending,
    updateMemberRole: updateRoleMutation.mutateAsync,
    isUpdatingRole: updateRoleMutation.isPending,
    removeMember: removeMemberMutation.mutateAsync,
    isRemovingMember: removeMemberMutation.isPending,
  };
}

