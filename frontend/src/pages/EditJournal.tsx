import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { JournalEditor } from "@/components/journal/JournalEditor";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useJournalEntryDetails, useJournalMutations } from "@/hooks/useJournal";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import type { JournalUpsertInput } from "@/types/journal";
import { mapAuthError } from "@/utils/errorMapper";

export function EditJournalPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const configured = isSupabaseConfigured();
  const { user } = useAuth();
  const entryQuery = useJournalEntryDetails(id);
  const { updateEntry } = useJournalMutations();

  if (!configured) {
    return (
      <div className="container py-12">
        <ErrorMessage message="Supabase environment variables are missing." />
      </div>
    );
  }

  if (entryQuery.isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading journal entry..." />
      </div>
    );
  }

  if (entryQuery.isError) {
    return (
      <div className="container py-12">
        <ErrorState
          title="Could not load journal entry"
          message={mapAuthError(entryQuery.error)}
          onRetry={() => void entryQuery.refetch()}
        />
      </div>
    );
  }

  const entry = entryQuery.data;

  if (!entry) {
    return (
      <div className="container py-12">
        <EmptyState
          icon={ShieldAlert}
          title="Journal entry not found"
          description="This memory does not exist or you do not have permission to access it."
          action={
            <Button asChild variant="outline">
              <Link to="/journal">Back to Travel Journal</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!user || entry.user_id !== user.id) {
    return (
      <div className="container py-12">
        <EmptyState
          icon={ShieldAlert}
          title="Owner access required"
          description="Only the author of a journal entry can edit or delete its contents."
          action={
            <Button asChild variant="outline">
              <Link to={`/journal/${entry.id}`}>View Memory</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const handleUpdate = async (input: JournalUpsertInput) => {
    await updateEntry({
      entryId: entry.id,
      input,
      existingPublishedAt: entry.published_at,
    });
    navigate(`/journal/${entry.id}`);
  };

  return (
    <div className="container max-w-4xl space-y-6 py-10">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to={`/journal/${entry.id}`}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Entry
        </Link>
      </Button>

      <SectionHeader
        title={`Edit: ${entry.title}`}
        description="Update your story, refine visibility settings, or switch between draft and published states."
      />

      <JournalEditor
        mode="edit"
        initialEntry={entry}
        onSubmitEntry={handleUpdate}
        onCancel={() => navigate(`/journal/${entry.id}`)}
      />
    </div>
  );
}
