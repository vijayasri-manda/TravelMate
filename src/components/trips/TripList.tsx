import {
  Ban,
  Calendar,
  Copy,
  Edit3,
  MapPin,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { TripStatusBadge } from "@/components/trips/TripStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { TripWithRelations } from "@/types/trip";
import {
  formatTripCurrency,
  formatTripDateRange,
} from "@/utils/tripHelpers";

interface TripListProps {
  trips: TripWithRelations[];
  onCancelRequest: (trip: TripWithRelations) => void;
  onDeleteRequest: (trip: TripWithRelations) => void;
  onCopyLink: (tripId: string) => void;
}

export function TripList({
  trips,
  onCancelRequest,
  onDeleteRequest,
  onCopyLink,
}: TripListProps) {
  return (
    <div className="space-y-3">
      {trips.map((trip) => {
        const isOwner = trip.userRole === "owner";
        const destName = trip.destination?.name ?? "Custom Destination";
        const destCountry = trip.destination?.country ?? "";

        return (
          <Card key={trip.id} className="overflow-hidden">
            <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                {trip.destination?.image_url && (
                  <img
                    src={trip.destination.image_url}
                    alt={destName}
                    loading="lazy"
                    className="hidden h-20 w-28 shrink-0 rounded-xl object-cover sm:block"
                  />
                )}

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold">
                      <Link
                        to={`/trips/${trip.id}`}
                        className="hover:text-primary"
                      >
                        {trip.trip_name}
                      </Link>
                    </h3>
                    <TripStatusBadge status={trip.effectiveStatus} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      {destName}
                      {destCountry ? `, ${destCountry}` : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {formatTripDateRange(trip.start_date, trip.end_date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {trip.number_of_travellers}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-foreground">
                      <Wallet className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      {formatTripCurrency(trip.estimated_budget, trip.currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="default" size="sm" asChild>
                  <Link to={`/trips/${trip.id}`}>Details</Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Copy link for ${trip.trip_name}`}
                  onClick={() => onCopyLink(trip.id)}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                </Button>
                {isOwner && (
                  <>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/trips/${trip.id}/edit`}>
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Link>
                    </Button>
                    {trip.effectiveStatus !== "cancelled" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Cancel ${trip.trip_name}`}
                        onClick={() => onCancelRequest(trip)}
                      >
                        <Ban className="h-4 w-4 text-warning-foreground" aria-hidden="true" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${trip.trip_name}`}
                      onClick={() => onDeleteRequest(trip)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

