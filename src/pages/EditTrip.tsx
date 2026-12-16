import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { TripForm } from "@/components/trips/TripForm";
import { Button } from "@/components/ui/button";
import { useTripDetails } from "@/hooks/useTripDetails";
import type { TripUpsertInput } from "@/types/trip";
import { mapAuthError } from "@/utils/errorMapper";

export function EditTripPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trip, isLoading, error, refetch, updateTrip } = useTripDetails(id);

  const handleUpdate = async (payload: TripUpsertInput) => {
    const updated = await updateTrip(payload);
    navigate(`/trips/${updated.id}`, {
      replace: true,
      state: { updatedMessage: "Trip updated successfully!" },
    });
  };

  if (isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading trip editor..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-12">
        <ErrorState
          title="Unable to load trip"
          message={mapAuthError(error)}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShieldAlert}
          title="Trip not found"
          description="This trip could not be found or you do not have access."
          action={
            <Button asChild>
              <Link to="/my-trips">Back to My Trips</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (trip.userRole !== "owner") {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShieldAlert}
          title="Owner permission required"
          description="Only the trip owner can edit trip-level dates, destination, budget, or status."
          action={
            <Button asChild>
              <Link to={`/trips/${trip.id}`}>Back to Trip Overview</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <SectionHeader
          title={`Edit: ${trip.trip_name}`}
          description="Update trip details, dates, budget, or travel preferences."
          actions={
            <Button variant="outline" size="sm" asChild>
              <Link to={`/trips/${trip.id}`}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Trip
              </Link>
            </Button>
          }
        />

        <TripForm
          mode="edit"
          initialTrip={trip}
          onSubmitTrip={handleUpdate}
          onCancel={() => navigate(`/trips/${trip.id}`)}
        />
      </div>
    </div>
  );
}

