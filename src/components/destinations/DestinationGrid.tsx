import { Compass } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { DestinationGridSkeleton } from "@/components/destinations/DestinationSkeleton";
import { Button } from "@/components/ui/button";
import type { Destination } from "@/types/destination";

interface DestinationGridProps {
  destinations: Destination[];
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  isTogglingFavorite?: boolean;
  onClearFilters?: () => void;
  hasActiveFilters?: boolean;
}

export function DestinationGrid({
  destinations,
  isLoading,
  errorMessage,
  onRetry,
  isFavorite,
  onToggleFavorite,
  isTogglingFavorite,
  onClearFilters,
  hasActiveFilters = false,
}: DestinationGridProps) {
  if (isLoading) {
    return <DestinationGridSkeleton count={6} />;
  }

  if (errorMessage) {
    return (
      <ErrorState
        title="Could not load destinations"
        message={errorMessage}
        onRetry={onRetry}
      />
    );
  }

  if (destinations.length === 0) {
    return (
      <EmptyState
        icon={Compass}
        title={
          hasActiveFilters
            ? "No destinations match your filters"
            : "No destinations available yet"
        }
        description={
          hasActiveFilters
            ? "Try broadening your search keywords, relaxing your budget range, or clearing active filters."
            : "Destinations seeded in Supabase will appear here automatically."
        }
        action={
          hasActiveFilters && onClearFilters ? (
            <Button type="button" variant="outline" onClick={onClearFilters}>
              Clear All Filters
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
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
  );
}

