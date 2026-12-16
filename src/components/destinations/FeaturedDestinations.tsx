import { Flame, Sparkles, TrendingUp } from "lucide-react";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { DestinationSkeleton } from "@/components/destinations/DestinationSkeleton";
import { Badge } from "@/components/ui/badge";
import type { DestinationWithStats } from "@/types/destination";

interface SpotlightSectionProps {
  title: string;
  subtitle: string;
  badgeText: string;
  icon: "featured" | "popular" | "trending";
  destinations: DestinationWithStats[];
  isLoading: boolean;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  isTogglingFavorite?: boolean;
}

export function FeaturedDestinations({
  title,
  subtitle,
  badgeText,
  icon,
  destinations,
  isLoading,
  isFavorite,
  onToggleFavorite,
  isTogglingFavorite,
}: SpotlightSectionProps) {
  if (!isLoading && destinations.length === 0) {
    return null;
  }

  const Icon =
    icon === "featured"
      ? Sparkles
      : icon === "popular"
        ? Flame
        : TrendingUp;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <Badge variant={icon === "featured" ? "accent" : "secondary"}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {badgeText}
          </Badge>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <DestinationSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              isFavorite={isFavorite(destination.id)}
              onToggleFavorite={onToggleFavorite}
              isTogglingFavorite={isTogglingFavorite}
            />
          ))}
        </div>
      )}
    </section>
  );
}

