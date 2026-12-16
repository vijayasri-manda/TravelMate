import { Compass, Loader2, MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { nearbyAttractionsService } from "@/services/nearbyAttractionsService";
import type {
  NearbyAttractionCategory,
  NearbyAttractionItem,
} from "@/types/map";

interface NearbyAttractionsPanelProps {
  centerLabel: string;
  centerLatitude: number | null;
  centerLongitude: number | null;
  canAddToItinerary: boolean;
  onAddAttractionMarker?: (item: NearbyAttractionItem) => void;
  onAddToItinerary?: (item: NearbyAttractionItem) => void;
}

const NEARBY_CATEGORIES: { value: NearbyAttractionCategory; label: string }[] = [
  { value: "all", label: "All Nearby Places" },
  { value: "attraction", label: "Tourist Attractions" },
  { value: "restaurant", label: "Restaurants & Cafes" },
  { value: "historic", label: "Historical Monuments" },
  { value: "museum", label: "Museums" },
  { value: "park", label: "Parks" },
  { value: "beach", label: "Beaches" },
  { value: "shopping", label: "Shopping Areas" },
  { value: "religious", label: "Religious Attractions" },
];

export function NearbyAttractionsPanel({
  centerLabel,
  centerLatitude,
  centerLongitude,
  canAddToItinerary,
  onAddAttractionMarker,
  onAddToItinerary,
}: NearbyAttractionsPanelProps) {
  const [category, setCategory] = useState<NearbyAttractionCategory>("all");
  const [items, setItems] = useState<NearbyAttractionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const hasCoords =
    centerLatitude !== null &&
    centerLongitude !== null &&
    !Number.isNaN(centerLatitude) &&
    !Number.isNaN(centerLongitude);

  const handleDiscover = async () => {
    if (!hasCoords) return;
    setError(null);
    setLoading(true);
    setHasSearched(true);

    try {
      const results = await nearbyAttractionsService.fetchNearby(
        centerLatitude!,
        centerLongitude!,
        category,
        3000
      );
      setItems(results);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to query nearby places right now."
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Compass className="h-4 w-4 text-secondary" aria-hidden="true" />
          Nearby Attractions Discovery
        </CardTitle>
        <CardDescription>
          Search OpenStreetMap POIs within 3 km of{" "}
          <strong>{centerLabel || "your selected location"}</strong>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasCoords ? (
          <p className="text-xs text-muted-foreground">
            Select a destination or itinerary stop with valid coordinates to
            discover nearby attractions.
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                aria-label="Nearby attraction category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as NearbyAttractionCategory)
                }
                className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-xs font-medium"
              >
                {NEARBY_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={loading}
                onClick={() => void handleDiscover()}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Searching...
                  </>
                ) : (
                  "Discover Nearby"
                )}
              </Button>
            </div>

            <ErrorMessage message={error} />

            {hasSearched && !loading && !error && items.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No named places found within 3 km for this category in
                OpenStreetMap.
              </p>
            )}

            {items.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] text-muted-foreground">
                  Source: OpenStreetMap contributors via Overpass API
                </p>
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-muted/20 p-3 text-xs sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-semibold text-foreground">
                          {item.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <Badge variant="outline" className="text-[10px]">
                            {item.categoryLabel}
                          </Badge>
                          <span>
                            {item.distanceMeters < 1000
                              ? `${item.distanceMeters} m away`
                              : `${(item.distanceMeters / 1000).toFixed(1)} km away`}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {onAddAttractionMarker && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => onAddAttractionMarker(item)}
                          >
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            Pin
                          </Button>
                        )}
                        {canAddToItinerary && onAddToItinerary && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onAddToItinerary(item)}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            Add
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

