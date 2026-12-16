import { TripCard } from "@/components/trips/TripCard";
import type { TripWithRelations } from "@/types/trip";

interface TripGridProps {
  trips: TripWithRelations[];
  onCancelRequest: (trip: TripWithRelations) => void;
  onDeleteRequest: (trip: TripWithRelations) => void;
  onCopyLink: (tripId: string) => void;
}

export function TripGrid({
  trips,
  onCancelRequest,
  onDeleteRequest,
  onCopyLink,
}: TripGridProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {trips.map((trip) => (
        <TripCard
          key={trip.id}
          trip={trip}
          onCancelRequest={onCancelRequest}
          onDeleteRequest={onDeleteRequest}
          onCopyLink={onCopyLink}
        />
      ))}
    </div>
  );
}

