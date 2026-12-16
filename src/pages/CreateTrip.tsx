import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { SectionHeader } from "@/components/common/SectionHeader";
import { TripForm } from "@/components/trips/TripForm";
import { Button } from "@/components/ui/button";
import { useTrips } from "@/hooks/useTrips";
import type { TripUpsertInput } from "@/types/trip";

export function CreateTripPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedDestinationId = searchParams.get("destinationId");
  const { createTrip } = useTrips();

  const handleCreate = async (payload: TripUpsertInput) => {
    const created = await createTrip(payload);
    navigate(`/trips/${created.id}`, {
      replace: true,
      state: { createdMessage: "Trip created successfully!" },
    });
  };

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <SectionHeader
          title="Create a New Trip"
          description="Plan your destination, dates, budget, and travel preferences in one place."
          actions={
            <Button variant="outline" size="sm" asChild>
              <Link to="/my-trips">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to My Trips
              </Link>
            </Button>
          }
        />

        <TripForm
          mode="create"
          preselectedDestinationId={preselectedDestinationId}
          onSubmitTrip={handleCreate}
          onCancel={() => navigate("/my-trips")}
        />
      </div>
    </div>
  );
}

