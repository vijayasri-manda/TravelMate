import {
  Ban,
  Calendar,
  Copy,
  Edit3,
  ImageOff,
  MapPin,
  MoreVertical,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { TripStatusBadge } from "@/components/trips/TripStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { TripWithRelations } from "@/types/trip";
import {
  formatTripCurrency,
  formatTripDateRange,
} from "@/utils/tripHelpers";

interface TripCardProps {
  trip: TripWithRelations;
  onCancelRequest: (trip: TripWithRelations) => void;
  onDeleteRequest: (trip: TripWithRelations) => void;
  onCopyLink: (tripId: string) => void;
}

export function TripCard({
  trip,
  onCancelRequest,
  onDeleteRequest,
  onCopyLink,
}: TripCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isOwner = trip.userRole === "owner";
  const destName = trip.destination?.name ?? "Custom Destination";
  const destCountry = trip.destination?.country ?? "";

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
      {/* Destination Image Header */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
        {imageError || !trip.destination?.image_url ? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/15 to-secondary/15 text-muted-foreground">
            <ImageOff className="h-7 w-7" aria-hidden="true" />
          </div>
        ) : (
          <img
            src={trip.destination.image_url}
            alt={destName}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <TripStatusBadge status={trip.effectiveStatus} />
          {!isOwner && (
            <Badge variant="outline" className="bg-background/90 backdrop-blur-sm">
              Shared ({trip.userRole})
            </Badge>
          )}
        </div>

        {/* More Actions Menu */}
        <div className="absolute right-3 top-3">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`More actions for ${trip.trip_name}`}
            aria-expanded={menuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-background/90 text-foreground backdrop-blur-sm hover:bg-background"
          >
            <MoreVertical className="h-4 w-4" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border border-border bg-popover p-1.5 shadow-elevated">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onCopyLink(trip.id);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground hover:bg-muted"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Trip Link
              </button>

              {isOwner && trip.effectiveStatus !== "cancelled" && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onCancelRequest(trip);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-warning-foreground hover:bg-muted"
                >
                  <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                  Cancel Trip
                </button>
              )}

              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteRequest(trip);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Trip
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2.5">
          <div>
            <h3 className="line-clamp-1 font-display text-lg font-bold">
              <Link to={`/trips/${trip.id}`} className="hover:text-primary">
                {trip.trip_name}
              </Link>
            </h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
              <span className="truncate">
                {destName}
                {destCountry ? `, ${destCountry}` : ""}
              </span>
            </p>
          </div>

          <div className="space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{formatTripDateRange(trip.start_date, trip.end_date)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                {trip.number_of_travellers} traveller
                {trip.number_of_travellers === 1 ? "" : "s"}
              </span>
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Wallet className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                {formatTripCurrency(trip.estimated_budget, trip.currency)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-border/80 pt-3">
          <Button variant="default" size="sm" className="flex-1" asChild>
            <Link to={`/trips/${trip.id}`}>View Details</Link>
          </Button>
          {isOwner && (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/trips/${trip.id}/edit`}>
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

