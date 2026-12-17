import {
  ArrowLeft,
  Calendar,
  Compass,
  ExternalLink,
  Heart,
  ImageOff,
  Luggage,
  MapPin,
  MessageSquare,
  Star,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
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
import {
  useDestinationDetails,
  useDestinationReviews,
} from "@/hooks/useDestinations";
import { useFavorites } from "@/hooks/useFavorites";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import {
  CATEGORY_META,
  formatDailyBudget,
  formatLocationLabel,
} from "@/utils/destinationHelpers";
import { mapAuthError } from "@/utils/errorMapper";

export function DestinationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isEmailVerified, user } = useAuth();
  const configured = isSupabaseConfigured();

  const [imageError, setImageError] = useState(false);

  const destinationQuery = useDestinationDetails(id);
  const reviewsQuery = useDestinationReviews(id);
  const {
    isFavorite,
    toggleFavorite,
    isTogglingFavorite,
    favoriteActionError,
  } = useFavorites();

  const destination = destinationQuery.data;

  const handlePlanTrip = () => {
    if (!destination) return;
    if (!isAuthenticated || !user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    if (!isEmailVerified) {
      navigate("/verify-email", { state: { email: user.email, from: location } });
      return;
    }
    navigate(`/trips/create?destinationId=${destination.id}`);
  };

  if (!configured) {
    return (
      <div className="container py-12">
        <ErrorMessage
          variant="info"
          message="Supabase is not configured in .env yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to load destination details."
        />
      </div>
    );
  }

  if (destinationQuery.isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading destination details..." />
      </div>
    );
  }

  if (destinationQuery.error) {
    return (
      <div className="container py-12">
        <ErrorState
          title="Unable to load destination"
          message={mapAuthError(destinationQuery.error)}
          onRetry={() => void destinationQuery.refetch()}
        />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={Compass}
            title="Destination not found"
            description="The destination identifier is invalid or this location is no longer listed."
            action={
              <Button asChild>
                <Link to="/explore">Back to Explore Destinations</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const favorite = isFavorite(destination.id);
  const categoryMeta = destination.category
    ? CATEGORY_META[destination.category]
    : undefined;
  const fullLocation = formatLocationLabel(
    destination.city,
    destination.state,
    destination.country
  );
  const osmLink = `https://www.openstreetmap.org/?mlat=${destination.latitude}&mlon=${destination.longitude}#map=12/${destination.latitude}/${destination.longitude}`;

  return (
    <div className="container space-y-8 py-8 md:py-12">
      {/* Back navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/explore">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Explore Destinations
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={favorite ? "secondary" : "outline"}
            size="sm"
            disabled={isTogglingFavorite}
            onClick={() => void toggleFavorite(destination.id)}
          >
            <Heart
              className={cn("h-4 w-4", favorite && "fill-current")}
              aria-hidden="true"
            />
            {favorite ? "Saved to Favourites" : "Add to Favourites"}
          </Button>
          <Button type="button" variant="accent" size="sm" onClick={handlePlanTrip}>
            <Luggage className="h-4 w-4" aria-hidden="true" />
            Start Planning a Trip
          </Button>
        </div>
      </div>

      <ErrorMessage message={favoriteActionError} />

      {/* Hero Overview Card */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-muted shadow-soft">
            {imageError || !destination.image_url ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImageOff className="h-8 w-8" aria-hidden="true" />
                <span className="text-sm">Destination photo unavailable</span>
              </div>
            ) : (
              <img
                src={destination.image_url}
                alt={`${destination.name}, ${destination.country}`}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {categoryMeta?.label || destination.category}
              </Badge>
              {destination.is_featured && (
                <Badge variant="accent">Featured Destination</Badge>
              )}
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {destination.name}
            </h1>

            <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              <span>{fullLocation}</span>
            </p>

            <p className="leading-relaxed text-muted-foreground">
              {destination.description}
            </p>

            {destination.travel_styles && destination.travel_styles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {destination.travel_styles.map((style) => (
                  <Badge key={style} variant="outline">
                    {style}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Travel Information Grid */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Wallet className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Est. Daily Budget
                </div>
                <p className="mt-1 font-display text-lg font-bold">
                  {formatDailyBudget(destination.estimated_daily_budget)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
                  Visitor Rating
                </div>
                <p className="mt-1 font-display text-lg font-bold">
                  {destination.average_rating > 0
                    ? `${destination.average_rating.toFixed(1)} / 5`
                    : "No ratings yet"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  Best Time to Visit
                </div>
                <p className="mt-1 text-sm font-semibold">
                  {destination.best_time_to_visit}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Coordinates
                </div>
                <a
                  href={osmLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  {destination.latitude.toFixed(4)}, {destination.longitude.toFixed(4)}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Things to Explore (strictly DB-backed) + Reviews Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Things to Explore</CardTitle>
            <CardDescription>
              Database-recorded attractions &amp; points of interest for{" "}
              {destination.name}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {destination.attractions && destination.attractions.length > 0 ? (
              <ul className="space-y-2.5">
                {destination.attractions.map((attraction) => (
                  <li
                    key={attraction}
                    className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5 text-sm font-medium"
                  >
                    <Compass className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                    <span>{attraction}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No attraction entries have been recorded in the database for
                this destination yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
                Community Reviews
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs font-normal text-muted-foreground">
                  {destination.reviews_count} review
                  {destination.reviews_count === 1 ? "" : "s"} &bull;{" "}
                  {destination.favorites_count} save
                  {destination.favorites_count === 1 ? "" : "s"}
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link to={`/destinations/${destination.id}/reviews`}>
                    All Reviews &amp; Rate
                  </Link>
                </Button>
              </div>
            </CardTitle>
            <CardDescription>
              Ratings and reviews submitted by TravelMate explorers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {reviewsQuery.isLoading ? (
              <LoadingSpinner label="Loading reviews..." />
            ) : (reviewsQuery.data ?? []).length === 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  No written reviews yet. Be the first to rate and review{" "}
                  {destination.name}.
                </p>
                <Button asChild size="sm">
                  <Link to={`/destinations/${destination.id}/reviews`}>
                    Write a Review
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {reviewsQuery.data?.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-xl border border-border/80 p-4 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {review.author_name}
                        {review.author_username && (
                          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                            @{review.author_username}
                          </span>
                        )}
                      </span>
                      <Badge variant="outline">
                        <Star
                          className="h-3 w-3 fill-warning text-warning"
                          aria-hidden="true"
                        />
                        {review.rating}/5
                      </Badge>
                    </div>
                    {review.review_text && (
                      <p className="mt-2 text-muted-foreground">
                        {review.review_text}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

