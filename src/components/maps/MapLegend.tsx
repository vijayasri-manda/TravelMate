import type { MapMarkerType } from "@/types/map";
import { MARKER_VISUAL_CONFIG } from "@/utils/mapHelpers";

interface MapLegendProps {
  types: MapMarkerType[];
}

export function MapLegend({ types }: MapLegendProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-xs">
      <span className="font-semibold text-muted-foreground">Legend:</span>
      {types.map((type) => {
        const cfg = MARKER_VISUAL_CONFIG[type];
        return (
          <span key={type} className="inline-flex items-center gap-1.5">
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white"
              style={{ backgroundColor: cfg.color }}
              aria-hidden="true"
            >
              {cfg.badgeText}
            </span>
            <span className="text-foreground">{cfg.label}</span>
          </span>
        );
      })}
    </div>
  );
}

