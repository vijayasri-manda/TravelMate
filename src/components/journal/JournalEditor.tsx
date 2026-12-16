import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Bold,
  Eye,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  PenLine,
  RotateCcw,
  Save,
  Send,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { JournalPreview } from "@/components/journal/JournalPreview";
import { JournalVisibilitySelector } from "@/components/journal/JournalVisibilitySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTrips } from "@/hooks/useTrips";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import {
  journalFormSchema,
  type JournalFormValues,
} from "@/schemas/journalSchemas";
import { tripService } from "@/services/tripService";
import type { JournalStatus } from "@/types/database.types";
import type {
  JournalEntryWithRelations,
  JournalUpsertInput,
} from "@/types/journal";
import { mapAuthError } from "@/utils/errorMapper";
import { countWordsAndChars } from "@/utils/journalHelpers";

interface JournalEditorProps {
  mode: "create" | "edit";
  initialEntry?: JournalEntryWithRelations | null;
  onSubmitEntry: (input: JournalUpsertInput) => Promise<void>;
  onCancel: () => void;
}

export function JournalEditor({
  mode,
  initialEntry,
  onSubmitEntry,
  onCancel,
}: JournalEditorProps) {
  const configured = isSupabaseConfigured();
  const { trips } = useTrips();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [tab, setTab] = useState<"write" | "preview">("write");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [recoverableDraft, setRecoverableDraft] =
    useState<Partial<JournalFormValues> | null>(null);

  const draftStorageKey = `travelmate-journal-draft-${initialEntry?.id ?? "new"}`;

  const destinationsQuery = useQuery({
    queryKey: ["journal", "destinations-options"],
    queryFn: () => tripService.searchDestinationsForSelect("", 50),
    enabled: configured,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<JournalFormValues>({
    resolver: zodResolver(journalFormSchema),
    defaultValues: {
      title: initialEntry?.title ?? "",
      content: initialEntry?.content ?? "",
      entry_date: initialEntry?.entry_date ?? format(new Date(), "yyyy-MM-dd"),
      trip_id: initialEntry?.trip_id ?? "",
      destination_id: initialEntry?.destination_id ?? "",
      location_name: initialEntry?.location_name ?? "",
      tags_text: (initialEntry?.tags ?? []).join(", "),
      visibility: initialEntry?.visibility ?? "private",
      status: initialEntry?.status ?? "draft",
    },
  });

  const watchedTitle = watch("title");
  const watchedContent = watch("content");
  const watchedVisibility = watch("visibility");
  const watchedStatus = watch("status");

  // Check for unsaved local draft on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(draftStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<JournalFormValues>;
        if (parsed.title || parsed.content) {
          setRecoverableDraft(parsed);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [draftStorageKey]);

  // Persist unsaved edits locally while writing
  useEffect(() => {
    if (!isDirty) return;
    try {
      window.localStorage.setItem(
        draftStorageKey,
        JSON.stringify({
          title: watchedTitle,
          content: watchedContent,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [draftStorageKey, isDirty, watchedTitle, watchedContent]);

  const applyFormatSnippet = (prefix: string, suffix = "", placeholder = "") => {
    const el = textareaRef.current;
    const current = watchedContent ?? "";
    if (!el) {
      setValue("content", `${current}${prefix}${placeholder}${suffix}`, {
        shouldDirty: true,
      });
      return;
    }

    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || placeholder;
    const nextContent =
      current.slice(0, start) + prefix + selected + suffix + current.slice(end);
    setValue("content", nextContent, { shouldDirty: true, shouldValidate: true });
    window.requestAnimationFrame(() => {
      el.focus();
    });
  };

  const handleRestoreDraft = () => {
    if (!recoverableDraft) return;
    reset({
      ...watch(),
      title: recoverableDraft.title ?? watch("title"),
      content: recoverableDraft.content ?? watch("content"),
    });
    setRecoverableDraft(null);
  };

  const submitWithStatus = (targetStatus: JournalStatus) => {
    setValue("status", targetStatus, { shouldValidate: false });
    if (targetStatus === "draft" && watchedVisibility === "public") {
      setValue("visibility", "private", { shouldValidate: false });
    }
    void handleSubmit(onSubmit)();
  };

  const onSubmit = async (values: JournalFormValues) => {
    setSubmitError(null);

    const parsedTags = (values.tags_text ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await onSubmitEntry({
        title: values.title,
        content: values.content,
        entry_date: values.entry_date,
        trip_id: values.trip_id || null,
        destination_id: values.destination_id || null,
        location_name: values.location_name || null,
        tags: parsedTags,
        visibility:
          values.status === "draft" && values.visibility === "public"
            ? "private"
            : values.visibility,
        status: values.status,
      });
      try {
        window.localStorage.removeItem(draftStorageKey);
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      setSubmitError(mapAuthError(err));
    }
  };

  const { words, characters } = countWordsAndChars(watchedContent ?? "");
  const contentRegistration = register("content");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <ErrorMessage message={submitError} />

      {recoverableDraft && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs">
          <span>
            Found unsaved local changes for this journal entry. Would you like to
            restore them?
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={handleRestoreDraft}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore Draft
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setRecoverableDraft(null);
                window.localStorage.removeItem(draftStorageKey);
              }}
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      <Card>
        <CardContent className="space-y-5 p-6">
          {/* Title & Date */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="journal-title" className="text-sm font-medium">
                Journal Title
              </label>
              <Input
                id="journal-title"
                placeholder="e.g. Exploring the Streets of Kyoto"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="journal-date" className="text-sm font-medium">
                Journal Date
              </label>
              <Input
                id="journal-date"
                type="date"
                {...register("entry_date")}
              />
              {errors.entry_date && (
                <p className="text-xs text-destructive">
                  {errors.entry_date.message}
                </p>
              )}
            </div>
          </div>

          {/* Trip, Destination & Location */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="journal-trip" className="text-sm font-medium">
                Associated Trip (Optional)
              </label>
              <select
                id="journal-trip"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                {...register("trip_id")}
              >
                <option value="">No trip linked</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.trip_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="journal-destination"
                className="text-sm font-medium"
              >
                Destination (Optional)
              </label>
              <select
                id="journal-destination"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                {...register("destination_id")}
              >
                <option value="">Select destination</option>
                {(destinationsQuery.data ?? []).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.country})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="journal-location" className="text-sm font-medium">
                Specific Location (Optional)
              </label>
              <Input
                id="journal-location"
                placeholder="e.g. Old Quarter, Fontainhas"
                {...register("location_name")}
              />
            </div>
          </div>

          {/* Mood / Experience Tags */}
          <div className="space-y-1.5">
            <label htmlFor="journal-tags" className="text-sm font-medium">
              Mood &amp; Experience Tags (comma-separated)
            </label>
            <Input
              id="journal-tags"
              placeholder="e.g. Solo Travel, Sunset, Street Food, Heritage"
              {...register("tags_text")}
            />
          </div>

          {/* Markdown Editor & Live Preview */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="journal-content" className="text-sm font-medium">
                Your Story (Markdown supported)
              </label>

              <div className="inline-flex rounded-lg border border-border bg-muted/40 p-1">
                <button
                  type="button"
                  onClick={() => setTab("write")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
                    tab === "write"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setTab("preview")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
                    tab === "preview"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Preview
                </button>
              </div>
            </div>

            {tab === "write" ? (
              <div className="overflow-hidden rounded-xl border border-input bg-background">
                <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/30 px-2.5 py-1.5">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label="Insert heading"
                    onClick={() => applyFormatSnippet("## ", "", "Section Heading")}
                  >
                    <Heading2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label="Bold text"
                    onClick={() => applyFormatSnippet("**", "**", "bold text")}
                  >
                    <Bold className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label="Italic text"
                    onClick={() => applyFormatSnippet("*", "*", "italic text")}
                  >
                    <Italic className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label="Bullet list"
                    onClick={() => applyFormatSnippet("\n- ", "", "List item")}
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label="Numbered list"
                    onClick={() => applyFormatSnippet("\n1. ", "", "First item")}
                  >
                    <ListOrdered className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label="Insert link"
                    onClick={() =>
                      applyFormatSnippet("[", "](https://example.com)", "link label")
                    }
                  >
                    <Link2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                <textarea
                  id="journal-content"
                  rows={12}
                  placeholder="Write about the highlights, hidden cafés, people you met, and moments worth remembering..."
                  className="w-full resize-y bg-transparent px-4 py-3 text-sm leading-relaxed focus:outline-none"
                  {...contentRegistration}
                  ref={(el) => {
                    contentRegistration.ref(el);
                    textareaRef.current = el;
                  }}
                />
              </div>
            ) : (
              <div className="min-h-[260px] rounded-xl border border-border bg-card p-5">
                <JournalPreview content={watchedContent ?? ""} />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {errors.content ? (
                  <span className="text-destructive">{errors.content.message}</span>
                ) : (
                  "HTML tags are never executed; links must use http:// or https://."
                )}
              </span>
              <span>
                {words} words &bull; {characters} characters
              </span>
            </div>
          </div>

          <JournalVisibilitySelector
            value={watchedVisibility}
            status={watchedStatus}
            onChange={(next) =>
              setValue("visibility", next, { shouldValidate: true })
            }
          />
          {errors.visibility && (
            <p className="text-xs text-destructive">
              {errors.visibility.message}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => submitWithStatus("draft")}
              >
                {isSubmitting && watchedStatus === "draft" ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                Save as Draft
              </Button>

              <Button
                type="button"
                variant="accent"
                disabled={isSubmitting}
                onClick={() => submitWithStatus("published")}
              >
                {isSubmitting && watchedStatus === "published" ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                {mode === "edit" && initialEntry?.status === "published"
                  ? "Update Published Entry"
                  : "Publish Journal Entry"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

