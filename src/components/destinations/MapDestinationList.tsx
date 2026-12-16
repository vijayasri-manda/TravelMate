import { ExternalLink, MapPin, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MapMarkerItem } from "@/types/map";
import { formatDailyBudget } from "@/utils/destinationHelpers";

interface MapDestinationListProps {
  markers: MapMarkerItem[];
  selectedMarkerId: string | null;
  onSelectMarker: (marker: MapMarkerItem) => void;
}

export function MapDestinationList({
  markers,
  selectedMarkerId,
  onSelectMarker,
}: MapDestinationListProps) {
  if (markers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
        No mappable destinations match your current filters.
      </div>
    );
  }

  return (
    <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
      {markers.map((item) => {
        const isSelected = item.id === selectedMarkerId;
        return (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelectMarker(item)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectMarker(item);
              }
            }}
            className={cn(
              "cursor-pointer rounded-xl border bg-card p-3.5 transition-all hover:border-primary/50",
              isSelected
                ? "border-primary bg-primary/[0.04] ring-1 ring-primary"
                : "border-border"
            )}
          >
            <div className="flex gap-3">
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-16 w-20 shrink-0 rounded-lg object-cover"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-display text-sm font-bold text-foreground">
                    {item.title}
                  </h3>
                  {item.rating !== undefined && item.rating > 0 && (
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold">
                      <Star
                        className="h-3 w-3 fill-warning text-warning"
                        aria-hidden="true"
                      />
                      {item.rating.toFixed(1)}
                    </span>
                  )}
                </div>

                {item.subtitle && (
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0 text-secondary" aria-hidden="true" />
                    <span className="truncate">{item.subtitle}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    {item.category && (
                      <Badge variant="secondary" className="text-[10px]">
                        {item.category}
                      </Badge>
                    )}
                    {item.dailyBudget !== undefined && (
                      <span className="font-semibold text-foreground">
                        {formatDailyBudget(item.dailyBudget)}
                      </span>
                    )}
                  </div>

                  {item.destinationId && (
                    <Link
                      to={`/destinations/${item.destinationId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      Details
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

