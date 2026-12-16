import { Calendar, Heart, ImageOff, MapPin, Star } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Destination } from "@/types/destination";
import {
  CATEGORY_META,
  formatDailyBudget,
  formatLocationLabel,
} from "@/utils/destinationHelpers";

interface DestinationCardProps {
  destination: Destination;
  isFavorite: boolean;
  onToggleFavorite: (destinationId: string) => void;
  isTogglingFavorite?: boolean;
}

export function DestinationCard({
  destination,
  isFavorite,
  onToggleFavorite,
  isTogglingFavorite = false,
}: DestinationCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const categoryMeta = destination.category
    ? CATEGORY_META[destination.category]
    : undefined;
  const locationLabel = formatLocationLabel(
    destination.city,
    null,
    destination.country
  );
  const ratingValue = Number(destination.average_rating ?? 0);

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-elevated">
      {/* Destination Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 animate-pulse bg-muted" />
        )}

        {imageError || !destination.image_url ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-primary/15 to-secondary/15 text-muted-foreground">
            <ImageOff className="h-7 w-7" aria-hidden="true" />
            <span className="text-xs font-medium">Photo unavailable</span>
          </div>
        ) : (
          <img
            src={destination.image_url}
            alt={`${destination.name} in ${destination.country}`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={cn(
              "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
              imageLoaded ? "opacity-100" : "opacity-0"
            )}
          />
        )}

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-sm">
            {categoryMeta?.shortLabel || destination.category || "Destination"}
          </Badge>
          {destination.is_featured && (
            <Badge variant="accent" className="shadow-sm">
              Featured
            </Badge>
          )}
        </div>

        {/* Favourite toggle button */}
        <button
          type="button"
          onClick={() => onToggleFavorite(destination.id)}
          disabled={isTogglingFavorite}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remove ${destination.name} from favourites`
              : `Save ${destination.name} to favourites`
          }
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border/50 bg-background/85 backdrop-blur-sm transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isFavorite
              ? "text-destructive"
              : "text-muted-foreground hover:text-destructive"
          )}
        >
          <Heart
            className={cn("h-4 w-4", isFavorite && "fill-current")}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Card Body */}
      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-bold leading-snug text-foreground line-clamp-1">
              <Link
                to={`/destinations/${destination.id}`}
                className="hover:text-primary"
              >
                {destination.name}
              </Link>
            </h3>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-foreground">
              <Star
                className="h-3.5 w-3.5 fill-warning text-warning"
                aria-hidden="true"
              />
              {ratingValue > 0 ? ratingValue.toFixed(1) : "New"}
            </span>
          </div>

          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
            <span className="truncate">{locationLabel}</span>
          </p>

          <p className="line-clamp-2 text-sm text-muted-foreground">
            {destination.description}
          </p>
        </div>

        <div className="space-y-3 border-t border-border/80 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1 truncate">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">{destination.best_time_to_visit}</span>
            </span>
            <span
              className="shrink-0 font-semibold text-foreground"
              title="Illustrative daily budget estimate"
            >
              {formatDailyBudget(destination.estimated_daily_budget)}
            </span>
          </div>

          <Button variant="outline" size="sm" className="w-full" asChild>
            <Link to={`/destinations/${destination.id}`}>View Details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

