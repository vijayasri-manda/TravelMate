import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { SectionHeader } from "@/components/common/SectionHeader";
import { JournalEditor } from "@/components/journal/JournalEditor";
import { Button } from "@/components/ui/button";
import { useJournalMutations } from "@/hooks/useJournal";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import type { JournalUpsertInput } from "@/types/journal";

export function CreateJournalPage() {
  const navigate = useNavigate();
  const configured = isSupabaseConfigured();
  const { createEntry } = useJournalMutations();

  const handleCreate = async (input: JournalUpsertInput) => {
    const created = await createEntry(input);
    navigate(`/journal/${created.id}`);
  };

  if (!configured) {
    return (
      <div className="container py-12">
        <ErrorMessage message="Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to create journal entries." />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl space-y-6 py-10">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/journal">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Travel Journal
        </Link>
      </Button>

      <SectionHeader
        title="Write a Travel Journal Entry"
        description="Capture your story with safe Markdown formatting, associate a trip or destination, and save as a private draft or publish."
      />

      <JournalEditor
        mode="create"
        onSubmitEntry={handleCreate}
        onCancel={() => navigate("/journal")}
      />
    </div>
  );
}
