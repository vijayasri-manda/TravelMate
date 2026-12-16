import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  Check,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { tripFormSchema, type TripFormValues } from "@/schemas/tripSchemas";
import { tripService } from "@/services/tripService";
import {
  SUPPORTED_CURRENCIES,
  TRIP_PREFERENCE_TAGS,
  type TripDestinationSummary,
  type TripUpsertInput,
  type TripWithRelations,
} from "@/types/trip";
import { formatDailyBudget, formatLocationLabel } from "@/utils/destinationHelpers";
import { mapAuthError } from "@/utils/errorMapper";
import { formatTripCurrency, parseTripPreferences } from "@/utils/tripHelpers";
import { getTripDurationDays } from "@/utils/tripStatus";

interface TripFormProps {
  mode: "create" | "edit";
  initialTrip?: TripWithRelations | null;
  preselectedDestinationId?: string | null;
  onSubmitTrip: (payload: TripUpsertInput) => Promise<void>;
  onCancel: () => void;
}

export function TripForm({
  mode,
  initialTrip,
  preselectedDestinationId,
  onSubmitTrip,
  onCancel,
}: TripFormProps) {
  const configured = isSupabaseConfigured();
  const parsedPrefs = parseTripPreferences(initialTrip?.travel_preferences);

  const [destinationSearch, setDestinationSearch] = useState("");
  const debouncedDestSearch = useDebounce(destinationSearch, 300);
  const [selectedDestination, setSelectedDestination] =
    useState<TripDestinationSummary | null>(initialTrip?.destination ?? null);
  const [changingDestination, setChangingDestination] = useState(
    !initialTrip?.destination
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: {
      trip_name: initialTrip?.trip_name ?? "",
      destination_id:
        initialTrip?.destination_id ?? preselectedDestinationId ?? "",
      starting_location: initialTrip?.starting_location ?? "",
      start_date: initialTrip?.start_date ?? "",
      end_date: initialTrip?.end_date ?? "",
      number_of_travellers: initialTrip?.number_of_travellers ?? 1,
      estimated_budget: initialTrip?.estimated_budget ?? 0,
      currency:
        (initialTrip?.currency as TripFormValues["currency"]) ?? "USD",
      budget_notes: parsedPrefs.budgetNotes,
      preference_tags: parsedPrefs.tags,
      description: initialTrip?.description ?? "",
      special_requirements: parsedPrefs.specialRequirements,
    },
  });

  // Load preselected destination when arriving from /destinations/:id or /favorites
  const preselectedDestQuery = useQuery({
    queryKey: ["trips", "preselected-destination", preselectedDestinationId],
    queryFn: () =>
      tripService.getDestinationSummaryById(preselectedDestinationId!),
    enabled:
      configured &&
      Boolean(preselectedDestinationId) &&
      !initialTrip?.destination,
  });

  useEffect(() => {
    if (preselectedDestQuery.data && !selectedDestination) {
      setSelectedDestination(preselectedDestQuery.data);
      setValue("destination_id", preselectedDestQuery.data.id, {
        shouldValidate: true,
      });
      setChangingDestination(false);
    }
  }, [preselectedDestQuery.data, selectedDestination, setValue]);

  const destinationSearchQuery = useQuery({
    queryKey: ["trips", "destination-picker", debouncedDestSearch],
    queryFn: () => tripService.searchDestinationsForSelect(debouncedDestSearch),
    enabled: configured && changingDestination,
  });

  const selectedTags = watch("preference_tags") ?? [];
  const watchedName = watch("trip_name");
  const watchedStart = watch("start_date");
  const watchedEnd = watch("end_date");
  const watchedTravellers = watch("number_of_travellers");
  const watchedBudget = watch("estimated_budget");
  const watchedCurrency = watch("currency");

  const handleSelectDestination = (dest: TripDestinationSummary) => {
    setSelectedDestination(dest);
    setValue("destination_id", dest.id, { shouldValidate: true });
    setChangingDestination(false);
  };

  const togglePreferenceTag = (tag: string) => {
    const exists = selectedTags.includes(tag);
    const next = exists
      ? selectedTags.filter((item) => item !== tag)
      : [...selectedTags, tag];
    setValue("preference_tags", next, { shouldDirty: true });
  };

  const onSubmit = async (values: TripFormValues) => {
    setSubmitError(null);
    try {
      await onSubmitTrip({
        trip_name: values.trip_name,
        destination_id: values.destination_id,
        starting_location: values.starting_location,
        start_date: values.start_date,
        end_date: values.end_date,
        number_of_travellers: values.number_of_travellers,
        estimated_budget: values.estimated_budget,
        currency: values.currency,
        preference_tags: values.preference_tags,
        budget_notes: values.budget_notes,
        special_requirements: values.special_requirements,
        description: values.description,
      });
    } catch (err) {
      setSubmitError(mapAuthError(err));
    }
  };

  const durationDays =
    watchedStart && watchedEnd && watchedEnd >= watchedStart
      ? getTripDurationDays(watchedStart, watchedEnd)
      : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <ErrorMessage message={submitError} />

      {/* Section A: Basic Trip Information */}
      <Card>
        <CardHeader>
          <CardTitle>A. Basic Trip Information</CardTitle>
          <CardDescription>
            Choose your destination from TravelMate&apos;s catalog and set your
            travel window.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Destination Picker & Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Destination</label>
              {selectedDestination && !changingDestination && (
                <button
                  type="button"
                  onClick={() => setChangingDestination(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Change Destination
                </button>
              )}
            </div>

            <input type="hidden" {...register("destination_id")} />

            {selectedDestination && !changingDestination ? (
              <div className="flex flex-col gap-4 rounded-xl border border-primary/25 bg-primary/[0.04] p-4 sm:flex-row sm:items-center">
                <img
                  src={selectedDestination.image_url}
                  alt={selectedDestination.name}
                  className="h-24 w-full shrink-0 rounded-lg object-cover sm:w-36"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display text-base font-bold">
                      {selectedDestination.name}
                    </h4>
                    <Badge variant="secondary">
                      {selectedDestination.category}
                    </Badge>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                    {formatLocationLabel(
                      selectedDestination.city,
                      selectedDestination.state,
                      selectedDestination.country
                    )}
                  </p>
                  <p className="text-xs font-medium text-foreground">
                    Reference daily budget:{" "}
                    {formatDailyBudget(selectedDestination.estimated_daily_budget)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    type="search"
                    value={destinationSearch}
                    onChange={(e) => setDestinationSearch(e.target.value)}
                    placeholder="Search destinations by name, city, or country..."
                    aria-label="Search destination catalog"
                    className="pl-9"
                  />
                </div>

                {destinationSearchQuery.isLoading ? (
                  <p className="py-3 text-center text-xs text-muted-foreground">
                    Searching destinations...
                  </p>
                ) : (destinationSearchQuery.data ?? []).length === 0 ? (
                  <p className="py-3 text-center text-xs text-muted-foreground">
                    No matching destinations found in the catalog.
                  </p>
                ) : (
                  <div className="grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2">
                    {destinationSearchQuery.data?.map((dest) => {
                      const isChosen = selectedDestination?.id === dest.id;
                      return (
                        <button
                          key={dest.id}
                          type="button"
                          onClick={() => handleSelectDestination(dest)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg border p-2 text-left transition-colors",
                            isChosen
                              ? "border-primary bg-primary/10"
                              : "border-border bg-card hover:border-primary/40"
                          )}
                        >
                          <img
                            src={dest.image_url}
                            alt={dest.name}
                            className="h-12 w-14 shrink-0 rounded-md object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                              {dest.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {dest.city ? `${dest.city}, ` : ""}
                              {dest.country}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedDestination && (
                  <div className="text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setChangingDestination(false)}
                    >
                      Keep {selectedDestination.name}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {errors.destination_id && (
              <p className="text-xs text-destructive">
                {errors.destination_id.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="trip-name" className="text-sm font-medium">
                Trip Name
              </label>
              <Input
                id="trip-name"
                placeholder="e.g. Autumn Kyoto & Osaka Escape"
                {...register("trip_name")}
              />
              {errors.trip_name && (
                <p className="text-xs text-destructive">
                  {errors.trip_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="trip-origin" className="text-sm font-medium">
                Starting Location
              </label>
              <Input
                id="trip-origin"
                placeholder="e.g. Bengaluru, India"
                {...register("starting_location")}
              />
              {errors.starting_location && (
                <p className="text-xs text-destructive">
                  {errors.starting_location.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="trip-start-date" className="text-sm font-medium">
                Travel Start Date
              </label>
              <Input
                id="trip-start-date"
                type="date"
                {...register("start_date")}
              />
              {errors.start_date && (
                <p className="text-xs text-destructive">
                  {errors.start_date.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="trip-end-date" className="text-sm font-medium">
                Travel End Date
              </label>
              <Input id="trip-end-date" type="date" {...register("end_date")} />
              {errors.end_date && (
                <p className="text-xs text-destructive">
                  {errors.end_date.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="trip-travellers" className="text-sm font-medium">
                Number of Travellers
              </label>
              <Input
                id="trip-travellers"
                type="number"
                min={1}
                max={100}
                {...register("number_of_travellers", { valueAsNumber: true })}
              />
              {errors.number_of_travellers && (
                <p className="text-xs text-destructive">
                  {errors.number_of_travellers.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section B: Travel Budget */}
      <Card>
        <CardHeader>
          <CardTitle>B. Travel Budget</CardTitle>
          <CardDescription>
            Set your estimated trip budget and preferred currency for tracking
            expenses.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="trip-budget" className="text-sm font-medium">
                Estimated Total Budget
              </label>
              <Input
                id="trip-budget"
                type="number"
                min={0}
                step="0.01"
                placeholder="1500"
                {...register("estimated_budget", { valueAsNumber: true })}
              />
              {errors.estimated_budget && (
                <p className="text-xs text-destructive">
                  {errors.estimated_budget.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="trip-currency" className="text-sm font-medium">
                Currency
              </label>
              <select
                id="trip-currency"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("currency")}
              >
                {SUPPORTED_CURRENCIES.map((curr) => (
                  <option key={curr} value={curr}>
                    {curr}
                  </option>
                ))}
              </select>
              {errors.currency && (
                <p className="text-xs text-destructive">
                  {errors.currency.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="trip-budget-notes" className="text-sm font-medium">
              Budget Notes (Optional)
            </label>
            <Input
              id="trip-budget-notes"
              placeholder="e.g. Includes rail pass and boutique homestay estimate"
              {...register("budget_notes")}
            />
            {errors.budget_notes && (
              <p className="text-xs text-destructive">
                {errors.budget_notes.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section C: Travel Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>C. Travel Preferences</CardTitle>
          <CardDescription>
            Select all travel themes that shape your itinerary.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {TRIP_PREFERENCE_TAGS.map((tag) => {
              const selected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => togglePreferenceTag(tag)}
                  aria-pressed={selected}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                    selected
                      ? "border-secondary bg-secondary text-secondary-foreground shadow-sm"
                      : "border-border bg-background text-muted-foreground hover:border-secondary/50 hover:text-foreground"
                  )}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{tag}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Section D: Additional Details & Pre-Submit Review */}
      <Card>
        <CardHeader>
          <CardTitle>D. Additional Details &amp; Summary</CardTitle>
          <CardDescription>
            Add notes for yourself or fellow group travellers and review before
            saving.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="trip-description" className="text-sm font-medium">
              Trip Description
            </label>
            <textarea
              id="trip-description"
              rows={3}
              placeholder="Outline your goals, must-see sights, or pace for this journey..."
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="trip-special-requirements"
              className="text-sm font-medium"
            >
              Special Requirements (Optional)
            </label>
            <Input
              id="trip-special-requirements"
              placeholder="e.g. Vegetarian meals, wheelchair access, early check-in"
              {...register("special_requirements")}
            />
            {errors.special_requirements && (
              <p className="text-xs text-destructive">
                {errors.special_requirements.message}
              </p>
            )}
          </div>

          {/* Review Snapshot */}
          <div className="rounded-xl border border-border bg-muted/40 p-4 text-xs">
            <div className="mb-2 flex items-center gap-1.5 font-semibold text-foreground">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
              Trip Summary Preview
            </div>
            <div className="grid gap-2 text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="block font-medium text-foreground">
                  {watchedName?.trim() || "Untitled Trip"}
                </span>
                <span>{selectedDestination?.name || "No destination selected"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>
                  {durationDays
                    ? `${durationDays} day${durationDays === 1 ? "" : "s"}`
                    : "Select dates"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                <span>
                  {Number.isFinite(watchedTravellers) ? watchedTravellers : 1}{" "}
                  traveller{watchedTravellers === 1 ? "" : "s"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <Wallet className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>
                  {formatTripCurrency(
                    Number.isFinite(watchedBudget) ? watchedBudget : 0,
                    watchedCurrency
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {mode === "create" ? "Creating Trip..." : "Saving Updates..."}
                </>
              ) : mode === "create" ? (
                "Create Trip"
              ) : (
                "Save Trip Changes"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

