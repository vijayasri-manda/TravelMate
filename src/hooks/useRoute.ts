import { useCallback, useState } from "react";
import { routingService } from "@/services/routingService";
import type {
  CalculatedRouteResult,
  ProposedRouteOrder,
  RouteStop,
  RouteTravelMode,
} from "@/types/route";

export function useRoute() {
  const capabilities = routingService.getCapabilities();
  const [routeResult, setRouteResult] = useState<CalculatedRouteResult | null>(
    null
  );
  const [isCalculating, setIsCalculating] = useState(false);
  const [proposedOrder, setProposedOrder] =
    useState<ProposedRouteOrder | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationError, setOptimizationError] = useState<string | null>(
    null
  );

  const calculate = useCallback(
    async (stops: RouteStop[], mode: RouteTravelMode) => {
      setIsCalculating(true);
      setProposedOrder(null);
      setOptimizationError(null);

      try {
        const res = await routingService.calculateRoute(stops, mode);
        setRouteResult(res);
        return res;
      } finally {
        setIsCalculating(false);
      }
    },
    []
  );

  const proposeOptimization = useCallback(
    async (stops: RouteStop[], mode: RouteTravelMode) => {
      setIsOptimizing(true);
      setOptimizationError(null);
      try {
        const proposal = await routingService.proposeOptimizedOrder(
          stops,
          mode
        );
        setProposedOrder(proposal);
        return proposal;
      } catch (err) {
        setOptimizationError(
          err instanceof Error
            ? err.message
            : "Unable to optimize route order."
        );
        return null;
      } finally {
        setIsOptimizing(false);
      }
    },
    []
  );

  const clearRoute = useCallback(() => {
    setRouteResult(null);
    setProposedOrder(null);
    setOptimizationError(null);
  }, []);

  return {
    capabilities,
    routeResult,
    isCalculating,
    calculate,
    proposedOrder,
    isOptimizing,
    optimizationError,
    proposeOptimization,
    clearProposedOrder: () => setProposedOrder(null),
    clearRoute,
  };
}

