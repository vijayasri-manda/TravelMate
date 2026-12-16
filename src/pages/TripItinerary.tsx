import { AlertTriangle, Edit3, Lock, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ActivityForm } from "@/components/itinerary/ActivityForm";
import { DailyCostSummary } from "@/components/itinerary/DailyCostSummary";
import { DayCard } from "@/components/itinerary/DayCard";
import { DayNavigation } from "@/components/itinerary/DayNavigation";
import { ItineraryHeader } from "@/components/itinerary/ItineraryHeader";
import { ItineraryPrintView } from "@/components/itinerary/ItineraryPrintView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useActivityMutations } from "@/hooks/useActivityMutations";
import { useItinerary } from "@/hooks/useItinerary";
import { useItineraryDays } from "@/hooks/useItineraryDays";
import { useTripDetails } from "@/hooks/useTripDetails";
import type { ActivityUpsertInput, ItineraryActivity } from "@/types/itinerary";
import { mapAuthError } from "@/utils/errorMapper";
import { formatTripDate } from "@/utils/tripHelpers";

export function TripItineraryPage() {
  const { id: tripId } = useParams<{ id: string }>();

  const {
    trip,
    isLoading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useTripDetails(tripId);

  const itineraryQuery = useItinerary(tripId);
  const activities = itineraryQuery.data ?? [];
  const { days, outOfRangeActivities, costSummary } = useItineraryDays(
    trip,
    activities
  );

  const {
    createActivity,
    updateActivity,
    deleteActivity,
    isDeletingActivity,
    reorderDayActivities,
    resetDayToTimeOrder,
  } = useActivityMutations(tripId);

  const [selectedDate, setSelectedDate] = useState<string | "all">("all");
  const [formState, setFormState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    initialDate: string;
    activity: ItineraryActivity | null;
  }>({
    open: false,
    mode: "create",
    initialDate: "",
    activity: null,
  });
  const [activityToDelete, setActivityToDelete] =
    useState<ItineraryActivity | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (tripLoading || itineraryQuery.isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading your travel itinerary..." />
      </div>
    );
  }

  if (tripError || itineraryQuery.error) {
    const err = tripError ?? itineraryQuery.error;
    return (
      <div className="container py-12">
        <ErrorState
          title="Unable to load itinerary"
          message={mapAuthError(err)}
          onRetry={() => {
            void refetchTrip();
            void itineraryQuery.refetch();
          }}
        />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={Lock}
            title="Itinerary unavailable or access restricted"
            description="This trip could not be found, or you are not listed as its owner or an authorized participant."
            action={
              <Button asChild>
                <Link to="/my-trips">Back to My Trips</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const canEdit = trip.userRole === "owner" || trip.userRole === "editor";
  const visibleDays =
    selectedDate === "all"
      ? days
      : days.filter((d) => d.date === selectedDate);

  const openCreateModal = (date?: string) => {
    setFormState({
      open: true,
      mode: "create",
      initialDate:
        date ||
        (selectedDate !== "all" ? selectedDate : trip.start_date),
      activity: null,
    });
  };

  const openEditModal = (activity: ItineraryActivity) => {
    setFormState({
      open: true,
      mode: "edit",
      initialDate: activity.activity_date,
      activity,
    });
  };

  const handleSaveActivity = async (
    input: ActivityUpsertInput,
    activityId?: string
  ) => {
    if (formState.mode === "edit" && activityId) {
      await updateActivity({ activityId, input });
      setBanner({
        type: "success",
        message: `"${input.activity_name}" updated in your itinerary.`,
      });
    } else {
      await createActivity(input);
      setBanner({
        type: "success",
        message: `"${input.activity_name}" added to your itinerary.`,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!activityToDelete) return;
    try {
      await deleteActivity(activityToDelete.id);
      setBanner({
        type: "success",
        message: `"${activityToDelete.activity_name}" removed from your itinerary.`,
      });
      setActivityToDelete(null);
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
    }
  };

  const handleReorderDay = async (
    activityDate: string,
    orderedIds: string[]
  ) => {
    try {
      await reorderDayActivities({ activityDate, orderedIds });
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
    }
  };

  const handleResetOrder = async (activityDate: string) => {
    try {
      await resetDayToTimeOrder(activityDate);
      setBanner({
        type: "success",
        message: "Day schedule sorted chronologically by start time.",
      });
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
    }
  };

  return (
    <div className="container space-y-8 py-8 md:py-12">
      <ItineraryHeader
        trip={trip}
        totalActivities={costSummary.totalActivities}
        totalEstimatedCost={costSummary.totalEstimatedCost}
        canEdit={canEdit}
        onAddActivity={() => openCreateModal()}
        onPrint={() => window.print()}
      />

      {banner && (
        <div className="print:hidden">
          <ErrorMessage variant={banner.type} message={banner.message} />
        </div>
      )}

      {/* Out-of-range activities warning (if trip dates were narrowed in Phase 5) */}
      {outOfRangeActivities.length > 0 && (
        <Card className="border-warning/50 bg-warning/10 print:hidden">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle
                className="h-4 w-4 text-warning-foreground"
                aria-hidden="true"
              />
              Activities outside current trip dates ({outOfRangeActivities.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-xs text-muted-foreground">
              Your trip dates changed after these activities were scheduled.
              Edit each activity to move it into{" "}
              <strong>
                {formatTripDate(trip.start_date)} &ndash;{" "}
                {formatTripDate(trip.end_date)}
              </strong>{" "}
              or remove it manually.
            </p>
            <div className="space-y-2">
              {outOfRangeActivities.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3"
                >
                  <div>
                    <p className="font-semibold">{item.activity_name}</p>
                    <p className="text-xs text-muted-foreground">
                      Scheduled date: {formatTripDate(item.activity_date)}
                    </p>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openEditModal(item)}
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Reschedule
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => setActivityToDelete(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <DayNavigation
        days={days}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      <div className="grid gap-8 lg:grid-cols-12 print:hidden">
        <div className="space-y-6 lg:col-span-8">
          {visibleDays.map((day) => (
            <DayCard
              key={day.date}
              day={day}
              currency={trip.currency}
              canEdit={canEdit}
              onAddActivityForDay={(date) => openCreateModal(date)}
              onEditActivity={openEditModal}
              onDeleteActivity={setActivityToDelete}
              onReorderDay={(date, ids) => void handleReorderDay(date, ids)}
              onResetOrder={(date) => void handleResetOrder(date)}
            />
          ))}
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <DailyCostSummary summary={costSummary} currency={trip.currency} />
        </aside>
      </div>

      {/* Print-Friendly View */}
      <ItineraryPrintView
        trip={trip}
        days={days}
        costSummary={costSummary}
      />

      {formState.open && (
        <ActivityForm
          open={formState.open}
          mode={formState.mode}
          tripId={trip.id}
          destinationId={trip.destination_id}
          tripStartDate={trip.start_date}
          tripEndDate={trip.end_date}
          currency={trip.currency}
          days={days}
          existingActivities={activities}
          initialDate={formState.initialDate}
          initialActivity={formState.activity}
          onSave={handleSaveActivity}
          onClose={() =>
            setFormState((prev) => ({ ...prev, open: false, activity: null }))
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(activityToDelete)}
        variant="destructive"
        title="Delete itinerary activity?"
        description={`Remove "${activityToDelete?.activity_name ?? ""}" from your itinerary? Only this activity will be deleted; your trip remains intact.`}
        confirmLabel="Delete Activity"
        cancelLabel="Keep Activity"
        isPending={isDeletingActivity}
        onCancel={() => setActivityToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

