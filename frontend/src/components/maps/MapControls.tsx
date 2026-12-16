import { Crosshair, Loader2, Maximize2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapControlsProps {
  onFitAll: () => void;
  onLocateMe: () => void;
  onClearLocation: () => void;
  hasUserLocation: boolean;
  locating: boolean;
  hasMarkers: boolean;
}

export function MapControls({
  onFitAll,
  onLocateMe,
  onClearLocation,
  hasUserLocation,
  locating,
  hasMarkers,
}: MapControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!hasMarkers}
        onClick={onFitAll}
      >
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
        Fit Map to Markers
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={locating}
        onClick={onLocateMe}
      >
        {locating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Locating...
          </>
        ) : (
          <>
            <Crosshair className="h-4 w-4 text-primary" aria-hidden="true" />
            Locate Me
          </>
        )}
      </Button>

      {hasUserLocation && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClearLocation}
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Hide My Location
        </Button>
      )}
    </div>
  );
}

