import { Compass, Heart, Luggage, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { DestinationGridSkeleton } from "@/components/destinations/DestinationSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFavorites } from "@/hooks/useFavorites";
import {
  formatDailyBudget,
  formatLocationLabel,
} from "@/utils/destinationHelpers";

export function FavoritesPage() {
  const navigate = useNavigate();
  const {
    favorites,
    isLoadingFavorites,
    favoritesLoadError,
    favoriteActionError,
    toggleFavorite,
    isTogglingFavorite,
    refetchFavorites,
  } = useFavorites();

  return (
    <div className="container space-y-6 py-10 md:py-12">
      <SectionHeader
        title="Favourite Destinations"
        description="Your saved travel inspirations. Turn any bookmarked place into a personalized trip."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to="/explore">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Explore More
            </Link>
          </Button>
        }
      />

      <ErrorMessage message={favoriteActionError} />

      {isLoadingFavorites ? (
        <DestinationGridSkeleton count={3} />
      ) : favoritesLoadError ? (
        <ErrorState
          title="Unable to load favourites"
          message={favoritesLoadError}
          onRetry={() => void refetchFavorites()}
        />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourite destinations saved yet"
          description="Browse Explore Destinations and click the heart icon on any place you want to keep for future trips."
          action={
            <Button variant="accent" asChild>
              <Link to="/explore">Explore Destinations</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map(({ id, destination }) => (
            <Card key={id} className="flex flex-col overflow-hidden">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                <img
                  src={destination.image_url}
                  alt={destination.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <Badge
                  variant="secondary"
                  className="absolute left-3 top-3 bg-background/90 text-foreground"
                >
                  {destination.category}
                </Badge>
              </div>

              <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-bold">
                    <Link
                      to={`/destinations/${destination.id}`}
                      className="hover:text-primary"
                    >
                      {destination.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {formatLocationLabel(
                      destination.city,
                      destination.state,
                      destination.country
                    )}
                  </p>
                  <p className="text-xs font-semibold text-foreground">
                    {formatDailyBudget(destination.estimated_daily_budget)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border/80 pt-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="accent"
                    className="flex-1"
                    onClick={() =>
                      navigate(`/trips/create?destinationId=${destination.id}`)
                    }
                  >
                    <Luggage className="h-4 w-4" aria-hidden="true" />
                    Plan Trip
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isTogglingFavorite}
                    aria-label={`Remove ${destination.name} from favourites`}
                    onClick={() => void toggleFavorite(destination.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

