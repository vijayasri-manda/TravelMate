import { Clock, Compass, Info, Route } from "lucide-react";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CalculatedRouteResult } from "@/types/route";
import { formatRouteDistance, formatRouteDuration } from "@/utils/routeHelpers";

interface RouteSummaryProps {
  routeResult: CalculatedRouteResult | null;
}

export function RouteSummary({ routeResult }: RouteSummaryProps) {
  if (!routeResult) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Route className="h-4 w-4 text-secondary" aria-hidden="true" />
          Route Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {routeResult.status !== "success" && routeResult.message && (
          <ErrorMessage
            variant={routeResult.status === "unavailable" ? "info" : "error"}
            message={routeResult.message}
          />
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Route className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Routed Distance ({routeResult.mode})
            </span>
            <p className="mt-1 font-display text-base font-bold text-foreground">
              {routeResult.status === "success"
                ? formatRouteDistance(routeResult.distanceMeters)
                : "Not routed"}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Est. Travel Time
            </span>
            <p className="mt-1 font-display text-base font-bold text-foreground">
              {routeResult.status === "success"
                ? formatRouteDuration(routeResult.durationSeconds)
                : "Unavailable"}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Compass className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              Straight-Line Reference
            </span>
            <p className="mt-1 font-display text-base font-bold text-foreground">
              {routeResult.straightLineKm.toFixed(1)} km
            </p>
          </div>
        </div>

        <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Straight-line distance is geometric great-circle distance only. Road
            distance and travel time are displayed strictly from the configured
            routing provider.
          </span>
        </p>
      </CardContent>
    </Card>
  );
}

