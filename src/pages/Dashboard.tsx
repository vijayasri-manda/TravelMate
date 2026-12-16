import {
  BookOpen,
  CalendarClock,
  Camera,
  CheckCircle2,
  Compass,
  Heart,
  LogOut,
  Luggage,
  MapPin,
  Plus,
  Settings,
  UserCircle,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { useJournalEntries } from "@/hooks/useJournal";
import { useTravelPhotos } from "@/hooks/useJournalPhotos";
import { useTrips } from "@/hooks/useTrips";
import { mapAuthError } from "@/utils/errorMapper";
import {
  calculateTripStats,
  formatTripCurrency,
  formatTripDateRange,
} from "@/utils/tripHelpers";

export function DashboardPage() {
  const { user, profile, isEmailVerified, signOut } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const { trips, isLoading: isLoadingTrips } = useTrips();
  const { favoriteIds } = useFavorites();
  const entriesQuery = useJournalEntries();
  const photosQuery = useTravelPhotos();

  const tripStats = useMemo(() => calculateTripStats(trips), [trips]);

  const upcomingSchedule = useMemo(
    () =>
      trips
        .filter(
          (t) =>
            t.effectiveStatus === "upcoming" ||
            t.effectiveStatus === "ongoing"
        )
        .sort((a, b) => a.start_date.localeCompare(b.start_date))
        .slice(0, 3),
    [trips]
  );

  const displayName =
    profile?.full_name?.trim() ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Traveler";

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await signOut();
      navigate("/", { replace: true });
    } catch (err) {
      setLogoutError(mapAuthError(err));
    }
  };

  return (
    <div className="container py-10 md:py-12">
      <div className="space-y-8">
        <ErrorMessage message={logoutError} />

        {/* Personalized Welcome Banner */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.06] via-card to-secondary/[0.06]">
          <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary/25 bg-primary/10 font-display text-xl font-bold text-primary">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Welcome back, {displayName}
                  </h1>
                  {isEmailVerified && <Badge variant="success">Verified</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">
                  {profile?.username ? `@${profile.username} • ` : ""}
                  {profile?.preferred_travel_style ||
                    "Ready to plan your next journey"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" asChild>
                <Link to="/trips/create">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Plan New Trip
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/profile">
                  <UserCircle className="h-4 w-4" aria-hidden="true" />
                  Profile
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/settings">
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Settings
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Live Travel KPI Summary */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="flex items-center gap-3.5 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Luggage className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Total Trips</p>
                <p className="font-display text-2xl font-extrabold">
                  {tripStats.total}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3.5 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">
                  Upcoming &amp; Ongoing
                </p>
                <p className="font-display text-2xl font-extrabold">
                  {tripStats.upcoming + tripStats.ongoing}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3.5 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/15 text-success">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="font-display text-2xl font-extrabold">
                  {tripStats.completed}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3.5 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <Heart className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">
                  Saved Favourites
                </p>
                <p className="font-display text-2xl font-extrabold">
                  {favoriteIds.size}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3.5 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">
                  Stories &amp; Photos
                </p>
                <p className="font-display text-2xl font-extrabold">
                  {(entriesQuery.data?.length ?? 0) +
                    (photosQuery.data?.length ?? 0)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Travel Schedule & Quick Module Navigation */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Upcoming Travel Schedule</span>
                <Link
                  to="/my-trips"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  View All Trips &rarr;
                </Link>
              </CardTitle>
              <CardDescription>
                Quick access to itineraries, maps, and expense tracking for your
                active and upcoming journeys.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingTrips ? (
                <LoadingSpinner label="Loading upcoming trips..." />
              ) : upcomingSchedule.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    No upcoming trips scheduled yet.
                  </p>
                  <Button asChild size="sm" className="mt-3">
                    <Link to="/trips/create">Create Your First Trip</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingSchedule.map((trip) => (
                    <div
                      key={trip.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-border/80 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/trips/${trip.id}`}
                            className="font-display text-base font-bold hover:text-primary"
                          >
                            {trip.trip_name}
                          </Link>
                          <Badge
                            variant={
                              trip.effectiveStatus === "ongoing"
                                ? "success"
                                : "secondary"
                            }
                          >
                            {trip.effectiveStatus}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {trip.destination
                            ? `${trip.destination.name}, ${trip.destination.country}`
                            : "Custom destination"}{" "}
                          &bull;{" "}
                          {formatTripDateRange(trip.start_date, trip.end_date)}{" "}
                          &bull; Budget{" "}
                          {formatTripCurrency(
                            trip.estimated_budget,
                            trip.currency
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/trips/${trip.id}/itinerary`}>
                            Itinerary
                          </Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/trips/${trip.id}/budget`}>Budget</Link>
                        </Button>
                        <Button asChild variant="ghost" size="sm">
                          <Link to={`/trips/${trip.id}/map`}>Map</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-lg">Workspace Shortcuts</CardTitle>
              <CardDescription>
                Jump directly into any TravelMate module.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              <Link
                to="/explore"
                className="flex items-center justify-between rounded-xl border border-border/80 p-3 text-sm font-medium transition-colors hover:bg-muted/60"
              >
                <span className="flex items-center gap-2.5">
                  <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
                  Explore Destinations
                </span>
                <span className="text-xs text-muted-foreground">&rarr;</span>
              </Link>
              <Link
                to="/explore/map"
                className="flex items-center justify-between rounded-xl border border-border/80 p-3 text-sm font-medium transition-colors hover:bg-muted/60"
              >
                <span className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                  Interactive World Map
                </span>
                <span className="text-xs text-muted-foreground">&rarr;</span>
              </Link>
              <Link
                to="/itinerary"
                className="flex items-center justify-between rounded-xl border border-border/80 p-3 text-sm font-medium transition-colors hover:bg-muted/60"
              >
                <span className="flex items-center gap-2.5">
                  <CalendarClock
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  Day-wise Itinerary Planner
                </span>
                <span className="text-xs text-muted-foreground">&rarr;</span>
              </Link>
              <Link
                to="/budget"
                className="flex items-center justify-between rounded-xl border border-border/80 p-3 text-sm font-medium transition-colors hover:bg-muted/60"
              >
                <span className="flex items-center gap-2.5">
                  <Wallet className="h-4 w-4 text-accent" aria-hidden="true" />
                  Budget &amp; Expense Analytics
                </span>
                <span className="text-xs text-muted-foreground">&rarr;</span>
              </Link>
              <Link
                to="/journal"
                className="flex items-center justify-between rounded-xl border border-border/80 p-3 text-sm font-medium transition-colors hover:bg-muted/60"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-secondary" aria-hidden="true" />
                  Travel Journal &amp; Photo Gallery
                </span>
                <span className="text-xs text-muted-foreground">&rarr;</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
