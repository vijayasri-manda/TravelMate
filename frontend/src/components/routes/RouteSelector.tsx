import { Bike, Car, Footprints, Loader2, Route, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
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
import type {
  ProposedRouteOrder,
  RouteStop,
  RouteTravelMode,
  RoutingCapabilities,
} from "@/types/route";
import { formatRouteDistance, formatRouteDuration } from "@/utils/routeHelpers";

interface RouteSelectorProps {
  stops: RouteStop[];
  capabilities: RoutingCapabilities;
  isCalculating: boolean;
  isOptimizing: boolean;
  proposedOrder: ProposedRouteOrder | null;
  optimizationError: string | null;
  canApplyOrder: boolean;
  onCalculateRoute: (stops: RouteStop[], mode: RouteTravelMode) => void;
  onProposeOptimization: (stops: RouteStop[], mode: RouteTravelMode) => void;
  onApplyProposedOrder?: (orderedIds: string[]) => void;
  onDismissProposal: () => void;
  onClearRoute: () => void;
  hasActiveRoute: boolean;
}

const MODE_LABELS: Record<
  RouteTravelMode,
  { label: string; icon: typeof Car }
> = {
  driving: { label: "Driving", icon: Car },
  walking: { label: "Walking", icon: Footprints },
  cycling: { label: "Cycling", icon: Bike },
};

export function RouteSelector({
  stops,
  capabilities,
  isCalculating,
  isOptimizing,
  proposedOrder,
  optimizationError,
  canApplyOrder,
  onCalculateRoute,
  onProposeOptimization,
  onApplyProposedOrder,
  onDismissProposal,
  onClearRoute,
  hasActiveRoute,
}: RouteSelectorProps) {
  const [routeScope, setRouteScope] = useState<"multi" | "pairwise">(
    stops.length > 2 ? "multi" : "pairwise"
  );
  const [fromStopId, setFromStopId] = useState<string>(stops[0]?.id ?? "");
  const [toStopId, setToStopId] = useState<string>(
    stops[stops.length - 1]?.id ?? ""
  );
  const [travelMode, setTravelMode] = useState<RouteTravelMode>(
    capabilities.supportedModes[0] ?? "driving"
  );

  useEffect(() => {
    if (stops.length > 0 && !stops.some((s) => s.id === fromStopId)) {
      setFromStopId(stops[0].id);
    }
    if (stops.length > 1 && !stops.some((s) => s.id === toStopId)) {
      setToStopId(stops[stops.length - 1].id);
    }
  }, [stops, fromStopId, toStopId]);

  const handleRunRoute = () => {
    if (routeScope === "multi") {
      onCalculateRoute(stops, travelMode);
      return;
    }

    const from = stops.find((s) => s.id === fromStopId);
    const to = stops.find((s) => s.id === toStopId);
    if (!from || !to || from.id === to.id) return;
    onCalculateRoute([from, to], travelMode);
  };

  const stopLookup = new Map(stops.map((s) => [s.id, s]));
  const canRunPairwise =
    routeScope === "pairwise" &&
    fromStopId !== "" &&
    toStopId !== "" &&
    fromStopId !== toStopId;
  const canRun =
    stops.length >= 2 && (routeScope === "multi" || canRunPairwise);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Route className="h-4 w-4 text-primary" aria-hidden="true" />
              Route Planner
            </CardTitle>
            <CardDescription>
              Calculate routes between stops or across your scheduled itinerary.
            </CardDescription>
          </div>
          <Badge variant={capabilities.configured ? "success" : "outline"}>
            {capabilities.configured
              ? `Provider: ${capabilities.provider}`
              : "Routing unconfigured"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 text-xs">
        {!capabilities.configured && capabilities.reason && (
          <ErrorMessage variant="info" message={capabilities.reason} />
        )}

        {stops.length < 2 ? (
          <p className="text-muted-foreground">
            Add coordinates to at least 2 trip locations or itinerary activities
            to calculate a route.
          </p>
        ) : (
          <>
            {/* Scope Selector */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRouteScope("multi")}
                className={`rounded-lg border px-3 py-1.5 font-medium ${
                  routeScope === "multi"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                Multi-stop Sequence ({stops.length} stops)
              </button>
              <button
                type="button"
                onClick={() => setRouteScope("pairwise")}
                className={`rounded-lg border px-3 py-1.5 font-medium ${
                  routeScope === "pairwise"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                Between Two Stops
              </button>
            </div>

            {routeScope === "pairwise" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="route-from" className="font-medium">
                    Starting Point
                  </label>
                  <select
                    id="route-from"
                    value={fromStopId}
                    onChange={(e) => setFromStopId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                  >
                    {stops.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="route-to" className="font-medium">
                    Destination
                  </label>
                  <select
                    id="route-to"
                    value={toStopId}
                    onChange={(e) => setToStopId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                  >
                    {stops.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Supported Travel Modes */}
            {capabilities.supportedModes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-muted-foreground">Mode:</span>
                {capabilities.supportedModes.map((mode) => {
                  const cfg = MODE_LABELS[mode];
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTravelMode(mode)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium ${
                        travelMode === mode
                          ? "border-secondary bg-secondary text-secondary-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="accent"
                disabled={!canRun || isCalculating}
                onClick={handleRunRoute}
              >
                {isCalculating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <Route className="h-3.5 w-3.5" aria-hidden="true" />
                    Show Route
                  </>
                )}
              </Button>

              {capabilities.supportsOptimization &&
                routeScope === "multi" &&
                stops.length >= 3 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isOptimizing}
                    onClick={() => onProposeOptimization(stops, travelMode)}
                  >
                    {isOptimizing ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        Optimizing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Preview Optimal Order
                      </>
                    )}
                  </Button>
                )}

              {hasActiveRoute && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={onClearRoute}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear Route
                </Button>
              )}
            </div>

            <ErrorMessage message={optimizationError} />

            {/* Provider-proposed optimization preview (never auto-applied) */}
            {proposedOrder && (
              <div className="space-y-2.5 rounded-xl border border-secondary/40 bg-secondary/10 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    Provider-Proposed Sequence Preview ({proposedOrder.provider})
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatRouteDistance(proposedOrder.distanceMeters)} &bull;{" "}
                    {formatRouteDuration(proposedOrder.durationSeconds)}
                  </span>
                </div>
                <ol className="list-inside list-decimal space-y-1 text-muted-foreground">
                  {proposedOrder.orderedStopIds.map((id) => (
                    <li key={id} className="text-foreground">
                      {stopLookup.get(id)?.label ?? id}
                    </li>
                  ))}
                </ol>
                <div className="flex flex-wrap gap-2 pt-1">
                  {canApplyOrder && onApplyProposedOrder && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        onApplyProposedOrder(proposedOrder.orderedStopIds)
                      }
                    >
                      Apply Proposed Order to Day
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={onDismissProposal}
                  >
                    Keep Current Order
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

