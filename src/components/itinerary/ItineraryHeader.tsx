import {
  ArrowLeft,
  Calendar,
  ImageOff,
  ListChecks,
  Map as MapIcon,
  MapPin,
  Plus,
  Printer,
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
import { formatTripCurrency, formatTripDateRange } from "@/utils/tripHelpers";
import { getTripDurationDays } from "@/utils/tripStatus";

interface ItineraryHeaderProps {
  trip: TripWithRelations;
  totalActivities: number;
  totalEstimatedCost: number;
  canEdit: boolean;
  onAddActivity: () => void;
  onPrint: () => void;
}

export function ItineraryHeader({
  trip,
  totalActivities,
  totalEstimatedCost,
  canEdit,
  onAddActivity,
  onPrint,
}: ItineraryHeaderProps) {
  const [imageError, setImageError] = useState(false);
  const durationDays = getTripDurationDays(trip.start_date, trip.end_date);

  return (
    <div className="space-y-5 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to={`/trips/${trip.id}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Trip Overview
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/trips/${trip.id}/itinerary/map`}>
              <MapIcon className="h-4 w-4 text-secondary" aria-hidden="true" />
              Itinerary Map
            </Link>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onPrint}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Itinerary
          </Button>
          {canEdit && (
            <Button
              type="button"
              variant="accent"
              size="sm"
              onClick={onAddActivity}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Activity
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Badge variant="secondary">Day-wise Itinerary Planner</Badge>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Your Travel Itinerary
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Plan every moment of your journey and make the most of your trip.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="grid md:grid-cols-12">
          <div className="relative aspect-[16/10] bg-muted md:col-span-4 md:aspect-auto">
            {imageError || !trip.destination?.image_url ? (
              <div className="flex h-full min-h-[160px] items-center justify-center text-muted-foreground">
                <ImageOff className="h-7 w-7" aria-hidden="true" />
              </div>
            ) : (
              <img
                src={trip.destination.image_url}
                alt={trip.destination.name}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <CardContent className="flex flex-col justify-between gap-4 p-5 md:col-span-8">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold">
                  {trip.trip_name}
                </h2>
                <TripStatusBadge status={trip.effectiveStatus} />
                {!canEdit && (
                  <Badge variant="outline">Viewer (Read-only)</Badge>
                )}
              </div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                {trip.destination?.name ?? "Custom Destination"}
                {trip.destination?.country ? `, ${trip.destination.country}` : ""}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Dates &amp; Duration
                </span>
                <p className="mt-1 text-xs font-semibold">
                  {formatTripDateRange(trip.start_date, trip.end_date)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {durationDays} day{durationDays === 1 ? "" : "s"}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Users className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  Travellers
                </span>
                <p className="mt-1 text-base font-bold">
                  {trip.number_of_travellers}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <ListChecks className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Planned Activities
                </span>
                <p className="mt-1 text-base font-bold">{totalActivities}</p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Wallet className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Planned Cost
                </span>
                <p className="mt-1 text-base font-bold">
                  {formatTripCurrency(totalEstimatedCost, trip.currency)}
                </p>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}

