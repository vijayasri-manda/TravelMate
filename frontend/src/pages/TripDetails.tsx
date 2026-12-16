import {
  ArrowLeft,
  Ban,
  Calendar,
  CalendarClock,
  Compass,
  Copy,
  Edit3,
  ImageOff,
  Lock,
  MapPin,
  Navigation,
  Share2,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { TripMembers } from "@/components/trips/TripMembers";
import { TripStatusBadge } from "@/components/trips/TripStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTripDetails } from "@/hooks/useTripDetails";
import { cn } from "@/lib/utils";
import { formatLocationLabel } from "@/utils/destinationHelpers";
import { mapAuthError } from "@/utils/errorMapper";
import {
  formatTripCurrency,
  formatTripDateRange,
  parseTripPreferences,
} from "@/utils/tripHelpers";
import { getTripDurationDays } from "@/utils/tripStatus";

type TripDetailTab = "overview" | "itinerary" | "budget" | "members";

export function TripDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    trip,
    isLoading,
    error,
    refetch,
    cancelTrip,
    isCancellingTrip,
    deleteTrip,
    isDeletingTrip,
  } = useTripDetails(id);

  const locationState = location.state as {
    createdMessage?: string;
    updatedMessage?: string;
  } | null;

  const [activeTab, setActiveTab] = useState<TripDetailTab>("overview");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(
    locationState?.createdMessage
      ? { type: "success", message: locationState.createdMessage }
      : locationState?.updatedMessage
        ? { type: "success", message: locationState.updatedMessage }
        : null
  );

  if (isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading trip details..." />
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
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={Lock}
            title="Trip unavailable or access restricted"
            description="This trip does not exist, or you are not listed as its owner or an authorized collaborator."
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

  const isOwner = trip.userRole === "owner";
  const durationDays = getTripDurationDays(trip.start_date, trip.end_date);
  const prefs = parseTripPreferences(trip.travel_preferences);
  const destLocation = trip.destination
    ? formatLocationLabel(
        trip.destination.city,
        trip.destination.state,
        trip.destination.country
      )
    : "Destination details unavailable";

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/trips/${trip.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setBanner({
        type: "success",
        message:
          "Private trip link copied. Only authorized trip members signed into TravelMate can open it.",
      });
    } catch {
      setBanner({
        type: "error",
        message: "Clipboard access failed. Copy the URL from your browser address bar.",
      });
    }
  };

  const handleConfirmCancel = async () => {
    try {
      await cancelTrip();
      setCancelOpen(false);
      setBanner({
        type: "success",
        message: "Trip cancelled. All trip records remain saved for your history.",
      });
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteTrip();
      navigate("/my-trips", { replace: true });
    } catch (err) {
      setBanner({ type: "error", message: mapAuthError(err) });
      setDeleteOpen(false);
    }
  };

  const tabs: { key: TripDetailTab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "itinerary", label: "Itinerary" },
    { key: "budget", label: "Budget" },
    { key: "members", label: `Members (${trip.membersCount})` },
  ];

  return (
    <div className="container space-y-6 py-8 md:py-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/my-trips">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to My Trips
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopyShareLink()}
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Share Trip
          </Button>

          {trip.destination && (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/destinations/${trip.destination.id}`}>
                <Compass className="h-4 w-4" aria-hidden="true" />
                View Destination
              </Link>
            </Button>
          )}

          <Button variant="outline" size="sm" asChild>
            <Link to={`/trips/${trip.id}/map`}>
              <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
              Trip Map
            </Link>
          </Button>

          {isOwner && (
            <>
              <Button variant="default" size="sm" asChild>
                <Link to={`/trips/${trip.id}/edit`}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  Edit Trip
                </Link>
              </Button>
              {trip.effectiveStatus !== "cancelled" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCancelOpen(true)}
                >
                  <Ban className="h-4 w-4" aria-hidden="true" />
                  Cancel
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            </>
          )}
        </div>
      </div>

      {banner && <ErrorMessage variant={banner.type} message={banner.message} />}

      {/* Hero Header */}
      <Card className="overflow-hidden">
        <div className="grid lg:grid-cols-12">
          <div className="relative aspect-[16/10] bg-muted lg:col-span-5 lg:aspect-auto">
            {imageError || !trip.destination?.image_url ? (
              <div className="flex h-full min-h-[220px] w-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
                <ImageOff className="h-8 w-8" aria-hidden="true" />
                <span className="text-xs">Destination photo unavailable</span>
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

          <CardContent className="flex flex-col justify-between gap-5 p-6 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <TripStatusBadge status={trip.effectiveStatus} />
                <Badge variant="outline">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Private Trip &bull; Role: {trip.userRole}
                </Badge>
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight">
                {trip.trip_name}
              </h1>

              <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                <span>
                  {trip.destination?.name ?? "Destination"} &bull; {destLocation}
                </span>
              </p>

              {trip.description && (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {trip.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Dates
                </div>
                <p className="mt-1 text-xs font-semibold">
                  {formatTripDateRange(trip.start_date, trip.end_date)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {durationDays} day{durationDays === 1 ? "" : "s"}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Navigation className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  Origin
                </div>
                <p className="mt-1 truncate text-xs font-semibold">
                  {trip.starting_location}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Travellers
                </div>
                <p className="mt-1 text-sm font-bold">
                  {trip.number_of_travellers}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Wallet className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Est. Budget
                </div>
                <p className="mt-1 text-sm font-bold">
                  {formatTripCurrency(trip.estimated_budget, trip.currency)}
                </p>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>

      {/* Trip Section Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Trip sections"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeTab === tab.key
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Travel Preferences &amp; Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Selected Themes
                </p>
                {prefs.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {prefs.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    No specific preferences selected.
                  </p>
                )}
              </div>

              {prefs.budgetNotes && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Budget Notes
                  </p>
                  <p className="mt-1 text-foreground">{prefs.budgetNotes}</p>
                </div>
              )}

              {prefs.specialRequirements && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Special Requirements
                  </p>
                  <p className="mt-1 text-foreground">
                    {prefs.specialRequirements}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Private Sharing &amp; Collaboration</CardTitle>
              <CardDescription>
                Trip visibility is enforced at the PostgreSQL Row Level Security
                layer.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p className="text-muted-foreground">
                Sharing the link below only grants access to authenticated
                TravelMate users explicitly added under the{" "}
                <strong>Members</strong> tab.
              </p>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyShareLink()}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy Trip Link
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab("members")}
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Manage Members
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "itinerary" && (
        <EmptyState
          icon={CalendarClock}
          title="Day-wise Itinerary Scheduler"
          description={`Plan day-by-day activities, timings, locations, and estimated activity costs across all ${durationDays} days of "${trip.trip_name}".`}
          action={
            <Button variant="accent" asChild>
              <Link to={`/trips/${trip.id}/itinerary`}>
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                Open Your Travel Itinerary
              </Link>
            </Button>
          }
        />
      )}

      {activeTab === "budget" && (
        <EmptyState
          icon={Wallet}
          title="Travel Budget & Expense Tracker"
          description={`Track actual spending, upload private receipts, and monitor alerts against your ${formatTripCurrency(trip.estimated_budget, trip.currency)} budget.`}
          action={
            <Button variant="accent" asChild>
              <Link to={`/trips/${trip.id}/budget`}>
                <Wallet className="h-4 w-4" aria-hidden="true" />
                Open Travel Budget &amp; Expenses
              </Link>
            </Button>
          }
        />
      )}

      {activeTab === "members" && (
        <TripMembers tripId={trip.id} isOwner={isOwner} />
      )}

      <ConfirmDialog
        open={cancelOpen}
        variant="warning"
        title="Cancel this trip?"
        description={`"${trip.trip_name}" will be marked as cancelled. All linked itinerary, budget, and photo records remain preserved.`}
        confirmLabel="Confirm Cancellation"
        isPending={isCancellingTrip}
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => void handleConfirmCancel()}
      />

      <ConfirmDialog
        open={deleteOpen}
        variant="destructive"
        title="Permanently delete this trip?"
        description={`Deleting "${trip.trip_name}" permanently removes the trip, memberships, itineraries, expenses, and travel photos. This cannot be undone.`}
        confirmLabel="Delete Permanently"
        isPending={isDeletingTrip}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

