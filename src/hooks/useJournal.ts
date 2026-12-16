import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { journalService } from "@/services/journalService";
import type { JournalUpsertInput } from "@/types/journal";

export function useJournalEntries() {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["journal", "list", user?.id ?? "anon"],
    queryFn: () => journalService.listEntries(),
    enabled: Boolean(
      configured && isAuthenticated && isEmailVerified && user?.id
    ),
  });
}

export function useJournalEntryDetails(entryId: string | undefined) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["journal", "detail", entryId],
    queryFn: () => journalService.getEntryById(entryId!),
    enabled: Boolean(configured && entryId),
  });
}

export function useJournalMutations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (input: JournalUpsertInput) => {
      if (!user?.id) {
        throw new Error("You must be signed in to create a journal entry.");
      }
      return journalService.createEntry(user.id, input);
    },
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ["journal"] });
      queryClient.setQueryData(["journal", "detail", created.id], created);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      entryId,
      input,
      existingPublishedAt,
    }: {
      entryId: string;
      input: JournalUpsertInput;
      existingPublishedAt?: string | null;
    }) => {
      if (!user?.id) {
        throw new Error("You must be signed in to update this journal entry.");
      }
      return journalService.updateEntry(
        entryId,
        user.id,
        input,
        existingPublishedAt
      );
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["journal"] });
      queryClient.setQueryData(["journal", "detail", updated.id], updated);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (entryId: string) => {
      if (!user?.id) {
        throw new Error("You must be signed in to delete this journal entry.");
      }
      return journalService.deleteEntry(entryId, user.id);
    },
    onSuccess: (_data, entryId) => {
      void queryClient.invalidateQueries({ queryKey: ["journal"] });
      queryClient.removeQueries({ queryKey: ["journal", "detail", entryId] });
    },
  });

  return {
    createEntry: createMutation.mutateAsync,
    isCreatingEntry: createMutation.isPending,
    updateEntry: updateMutation.mutateAsync,
    isUpdatingEntry: updateMutation.isPending,
    deleteEntry: deleteMutation.mutateAsync,
    isDeletingEntry: deleteMutation.isPending,
  };
}

