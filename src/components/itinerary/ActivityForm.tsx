import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2, Save, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createActivityFormSchema,
  type ActivityFormValues,
} from "@/schemas/itinerarySchemas";
import { ACTIVITY_CATEGORIES } from "@/types/database.types";
import type {
  ActivityUpsertInput,
  GeneratedItineraryDay,
  ItineraryActivity,
} from "@/types/itinerary";
import { mapAuthError } from "@/utils/errorMapper";
import { formatActivityTimeRange } from "@/utils/itineraryHelpers";
import { findConflictingActivitiesForCandidate } from "@/utils/scheduleValidation";

interface ActivityFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  tripId: string;
  destinationId: string | null;
  tripStartDate: string;
  tripEndDate: string;
  currency: string;
  days: GeneratedItineraryDay[];
  existingActivities: ItineraryActivity[];
  initialDate: string;
  initialActivity?: ItineraryActivity | null;
  onSave: (input: ActivityUpsertInput, activityId?: string) => Promise<void>;
  onClose: () => void;
}

export function ActivityForm({
  open,
  mode,
  tripId,
  destinationId,
  tripStartDate,
  tripEndDate,
  currency,
  days,
  existingActivities,
  initialDate,
  initialActivity,
  onSave,
  onClose,
}: ActivityFormModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const schema = useMemo(
    () => createActivityFormSchema(tripStartDate, tripEndDate),
    [tripStartDate, tripEndDate]
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      activity_name: initialActivity?.activity_name ?? "",
      category: initialActivity?.category ?? "Sightseeing",
      activity_description: initialActivity?.activity_description ?? "",
      activity_date:
        initialActivity?.activity_date ?? initialDate ?? tripStartDate,
      start_time: initialActivity?.start_time?.slice(0, 5) ?? "",
      end_time: initialActivity?.end_time?.slice(0, 5) ?? "",
      location_name: initialActivity?.location_name ?? "",
      latitude:
        initialActivity?.latitude !== null &&
        initialActivity?.latitude !== undefined
          ? String(initialActivity.latitude)
          : "",
      longitude:
        initialActivity?.longitude !== null &&
        initialActivity?.longitude !== undefined
          ? String(initialActivity.longitude)
          : "",
      estimated_cost: initialActivity?.estimated_cost ?? 0,
    },
  });

  const watchedDate = watch("activity_date");
  const watchedStart = watch("start_time");
  const watchedEnd = watch("end_time");

  const potentialConflicts = useMemo(() => {
    return findConflictingActivitiesForCandidate(existingActivities, {
      id: initialActivity?.id,
      activity_date: watchedDate,
      start_time: watchedStart || null,
      end_time: watchedEnd || null,
    });
  }, [
    existingActivities,
    initialActivity?.id,
    watchedDate,
    watchedStart,
    watchedEnd,
  ]);

  if (!open) return null;

  const onSubmit = async (values: ActivityFormValues) => {
    setSubmitError(null);

    const parsedLat = values.latitude?.trim() ? Number(values.latitude) : null;
    const parsedLng = values.longitude?.trim() ? Number(values.longitude) : null;

    try {
      await onSave(
        {
          trip_id: tripId,
          destination_id: destinationId,
          activity_name: values.activity_name,
          category: values.category,
          activity_description: values.activity_description || null,
          activity_date: values.activity_date,
          start_time: values.start_time || null,
          end_time: values.end_time || null,
          location_name: values.location_name || null,
          latitude: parsedLat,
          longitude: parsedLng,
          estimated_cost: values.estimated_cost,
        },
        initialActivity?.id
      );
      onClose();
    } catch (err) {
      setSubmitError(mapAuthError(err));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="my-8 w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-elevated">
        <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2
              id="activity-form-title"
              className="font-display text-xl font-bold"
            >
              {mode === "create" ? "Add Itinerary Activity" : "Edit Activity"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Schedule timings, locations, and estimated costs ({tripStartDate} to{" "}
              {tripEndDate}).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close activity form"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <ErrorMessage message={submitError} />

          {potentialConflicts.length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-warning/40 bg-warning/15 p-3 text-xs"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-warning-foreground"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Timing overlap warning
                </p>
                <p className="text-muted-foreground">
                  This time range overlaps with{" "}
                  {potentialConflicts
                    .map(
                      (c) =>
                        `"${c.activity_name}" (${formatActivityTimeRange(c.start_time, c.end_time)})`
                    )
                    .join(", ")}
                  . Adjust the timings or save if intentional.
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="activity-name" className="text-sm font-medium">
                Activity Name
              </label>
              <Input
                id="activity-name"
                placeholder="e.g. Sunrise Visit to Fushimi Inari"
                {...register("activity_name")}
              />
              {errors.activity_name && (
                <p className="text-xs text-destructive">
                  {errors.activity_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="activity-category" className="text-sm font-medium">
                Category
              </label>
              <select
                id="activity-category"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("category")}
              >
                {ACTIVITY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs text-destructive">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="activity-date" className="text-sm font-medium">
                Trip Day / Date
              </label>
              {days.length > 0 ? (
                <select
                  id="activity-date"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register("activity_date")}
                >
                  {days.map((d) => (
                    <option key={d.date} value={d.date}>
                      Day {d.dayNumber} &ndash; {d.formattedDate}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id="activity-date"
                  type="date"
                  min={tripStartDate}
                  max={tripEndDate}
                  {...register("activity_date")}
                />
              )}
              {errors.activity_date && (
                <p className="text-xs text-destructive">
                  {errors.activity_date.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="activity-start" className="text-sm font-medium">
                Start Time (Optional)
              </label>
              <Input
                id="activity-start"
                type="time"
                {...register("start_time")}
              />
              {errors.start_time && (
                <p className="text-xs text-destructive">
                  {errors.start_time.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="activity-end" className="text-sm font-medium">
                End Time (Optional)
              </label>
              <Input id="activity-end" type="time" {...register("end_time")} />
              {errors.end_time && (
                <p className="text-xs text-destructive">
                  {errors.end_time.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="activity-location" className="text-sm font-medium">
                Location Name (Optional)
              </label>
              <Input
                id="activity-location"
                placeholder="e.g. Baga Beach North Entrance"
                {...register("location_name")}
              />
              {errors.location_name && (
                <p className="text-xs text-destructive">
                  {errors.location_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="activity-cost" className="text-sm font-medium">
                Estimated Cost ({currency})
              </label>
              <Input
                id="activity-cost"
                type="number"
                min={0}
                step="0.01"
                {...register("estimated_cost", { valueAsNumber: true })}
              />
              {errors.estimated_cost && (
                <p className="text-xs text-destructive">
                  {errors.estimated_cost.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="activity-lat" className="text-sm font-medium">
                Latitude (Optional)
              </label>
              <Input
                id="activity-lat"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 15.5553"
                {...register("latitude")}
              />
              {errors.latitude && (
                <p className="text-xs text-destructive">
                  {errors.latitude.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="activity-lng" className="text-sm font-medium">
                Longitude (Optional)
              </label>
              <Input
                id="activity-lng"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 73.7517"
                {...register("longitude")}
              />
              {errors.longitude && (
                <p className="text-xs text-destructive">
                  {errors.longitude.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="activity-desc" className="text-sm font-medium">
              Description (Optional)
            </label>
            <textarea
              id="activity-desc"
              rows={3}
              placeholder="Notes, booking references, dress code, or transport tips..."
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("activity_description")}
            />
            {errors.activity_description && (
              <p className="text-xs text-destructive">
                {errors.activity_description.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {mode === "create" ? "Add Activity" : "Save Changes"}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

