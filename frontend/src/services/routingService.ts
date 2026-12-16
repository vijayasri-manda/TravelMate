import type {
  CalculatedRouteResult,
  ProposedRouteOrder,
  RouteStepInstruction,
  RouteStop,
  RouteTravelMode,
  RoutingCapabilities,
  RoutingProviderKind,
} from "@/types/route";
import { calculateTotalStraightLineKm } from "@/utils/coordinateValidation";

function getConfiguredProvider(): RoutingProviderKind {
  const raw = (import.meta.env.VITE_ROUTING_PROVIDER ?? "none")
    .trim()
    .toLowerCase();
  if (raw === "openrouteservice" || raw === "osrm") {
    return raw;
  }
  return "none";
}

export function getRoutingCapabilities(): RoutingCapabilities {
  const provider = getConfiguredProvider();
  const orsKey = (import.meta.env.VITE_ORS_API_KEY ?? "").trim();
  const osrmBase = (import.meta.env.VITE_ROUTING_BASE_URL ?? "").trim();

  if (provider === "openrouteservice") {
    if (!orsKey) {
      return {
        configured: false,
        provider,
        supportedModes: [],
        supportsOptimization: false,
        reason:
          "VITE_ROUTING_PROVIDER is set to openrouteservice, but VITE_ORS_API_KEY is missing in .env.",
      };
    }
    return {
      configured: true,
      provider,
      supportedModes: ["driving", "walking", "cycling"],
      supportsOptimization: true,
    };
  }

  if (provider === "osrm") {
    if (!osrmBase) {
      return {
        configured: false,
        provider,
        supportedModes: [],
        supportsOptimization: false,
        reason:
          "VITE_ROUTING_PROVIDER is set to osrm, but VITE_ROUTING_BASE_URL is missing in .env.",
      };
    }
    return {
      configured: true,
      provider,
      supportedModes: ["driving", "walking", "cycling"],
      supportsOptimization: false,
    };
  }

  return {
    configured: false,
    provider: "none",
    supportedModes: [],
    supportsOptimization: false,
    reason:
      "Routing provider is not configured (set VITE_ROUTING_PROVIDER and VITE_ORS_API_KEY or VITE_ROUTING_BASE_URL in .env). Straight-line reference distance is shown without fabricating road routes.",
  };
}

function mapModeToOrsProfile(mode: RouteTravelMode): string {
  if (mode === "walking") return "foot-walking";
  if (mode === "cycling") return "cycling-regular";
  return "driving-car";
}

export const routingService = {
  getCapabilities: getRoutingCapabilities,

  async calculateRoute(
    stops: RouteStop[],
    mode: RouteTravelMode
  ): Promise<CalculatedRouteResult> {
    const straightLineKm = calculateTotalStraightLineKm(stops);
    const caps = getRoutingCapabilities();

    if (stops.length < 2) {
      return {
        status: "error",
        provider: caps.provider,
        mode,
        coordinates: [],
        distanceMeters: null,
        durationSeconds: null,
        straightLineKm,
        instructions: [],
        message: "Select at least two mappable stops to calculate a route.",
      };
    }

    if (!caps.configured) {
      return {
        status: "unavailable",
        provider: caps.provider,
        mode,
        coordinates: [],
        distanceMeters: null,
        durationSeconds: null,
        straightLineKm,
        instructions: [],
        message: caps.reason,
      };
    }

    try {
      if (caps.provider === "openrouteservice") {
        const orsKey = (import.meta.env.VITE_ORS_API_KEY ?? "").trim();
        const profile = mapModeToOrsProfile(mode);
        const response = await fetch(
          `https://api.openrouteservice.org/v2/directions/${profile}/geojson`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: orsKey,
            },
            body: JSON.stringify({
              coordinates: stops.map((s) => [s.longitude, s.latitude]),
            }),
            signal: AbortSignal.timeout(12000),
          }
        );

        if (!response.ok) {
          throw new Error(`Routing service responded with ${response.status}.`);
        }

        const payload = (await response.json()) as {
          features?: {
            geometry?: { coordinates?: [number, number][] };
            properties?: {
              summary?: { distance?: number; duration?: number };
              segments?: {
                steps?: {
                  instruction?: string;
                  distance?: number;
                  duration?: number;
                }[];
              }[];
            };
          }[];
        };

        const feature = payload.features?.[0];
        const coords =
          feature?.geometry?.coordinates?.map(
            ([lng, lat]) => [lat, lng] as [number, number]
          ) ?? [];

        const instructions: RouteStepInstruction[] = [];
        for (const seg of feature?.properties?.segments ?? []) {
          for (const step of seg.steps ?? []) {
            if (step.instruction) {
              instructions.push({
                instruction: step.instruction,
                distanceMeters: Number(step.distance ?? 0),
                durationSeconds: Number(step.duration ?? 0),
              });
            }
          }
        }

        return {
          status: "success",
          provider: "openrouteservice",
          mode,
          coordinates: coords,
          distanceMeters: Number(
            feature?.properties?.summary?.distance ?? 0
          ),
          durationSeconds: Number(
            feature?.properties?.summary?.duration ?? 0
          ),
          straightLineKm,
          instructions,
        };
      }

      // Configured custom OSRM instance
      const baseUrl = (import.meta.env.VITE_ROUTING_BASE_URL ?? "")
        .trim()
        .replace(/\/+$/, "");
      const coordString = stops
        .map((s) => `${s.longitude},${s.latitude}`)
        .join(";");
      const response = await fetch(
        `${baseUrl}/route/v1/${mode}/${coordString}?overview=full&geometries=geojson&steps=true`,
        { signal: AbortSignal.timeout(12000) }
      );

      if (!response.ok) {
        throw new Error(`OSRM service responded with ${response.status}.`);
      }

      const payload = (await response.json()) as {
        routes?: {
          geometry?: { coordinates?: [number, number][] };
          distance?: number;
          duration?: number;
          legs?: {
            steps?: {
              name?: string;
              maneuver?: { type?: string; modifier?: string };
              distance?: number;
              duration?: number;
            }[];
          }[];
        }[];
      };

      const route = payload.routes?.[0];
      const coords =
        route?.geometry?.coordinates?.map(
          ([lng, lat]) => [lat, lng] as [number, number]
        ) ?? [];

      const instructions: RouteStepInstruction[] = [];
      for (const leg of route?.legs ?? []) {
        for (const step of leg.steps ?? []) {
          const action = [step.maneuver?.type, step.maneuver?.modifier]
            .filter(Boolean)
            .join(" ");
          const road = step.name ? ` onto ${step.name}` : "";
          instructions.push({
            instruction: `${action || "Continue"}${road}`.trim(),
            distanceMeters: Number(step.distance ?? 0),
            durationSeconds: Number(step.duration ?? 0),
          });
        }
      }

      return {
        status: "success",
        provider: "osrm",
        mode,
        coordinates: coords,
        distanceMeters: Number(route?.distance ?? 0),
        durationSeconds: Number(route?.duration ?? 0),
        straightLineKm,
        instructions,
      };
    } catch (err) {
      return {
        status: "error",
        provider: caps.provider,
        mode,
        coordinates: [],
        distanceMeters: null,
        durationSeconds: null,
        straightLineKm,
        instructions: [],
        message:
          err instanceof Error
            ? `Routing request failed: ${err.message}`
            : "Unable to calculate route at this time.",
      };
    }
  },

  /**
   * Proposes an optimized multi-stop visit sequence when OpenRouteService is configured.
   * Returns a preview only — never mutates saved itinerary order without explicit confirmation.
   */
  async proposeOptimizedOrder(
    stops: RouteStop[],
    mode: RouteTravelMode
  ): Promise<ProposedRouteOrder> {
    const caps = getRoutingCapabilities();
    if (!caps.configured || !caps.supportsOptimization) {
      throw new Error(
        "Route optimization requires an OpenRouteService configuration."
      );
    }
    if (stops.length < 3) {
      throw new Error("At least 3 stops are required for route optimization.");
    }

    const orsKey = (import.meta.env.VITE_ORS_API_KEY ?? "").trim();
    const profile = mapModeToOrsProfile(mode);

    const response = await fetch(
      "https://api.openrouteservice.org/optimization",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: orsKey,
        },
        body: JSON.stringify({
          jobs: stops.slice(1).map((stop, idx) => ({
            id: idx + 1,
            location: [stop.longitude, stop.latitude],
          })),
          vehicles: [
            {
              id: 1,
              profile,
              start: [stops[0].longitude, stops[0].latitude],
            },
          ],
        }),
        signal: AbortSignal.timeout(12000),
      }
    );

    if (!response.ok) {
      throw new Error(`Optimization request failed (${response.status}).`);
    }

    const data = (await response.json()) as {
      routes?: {
        steps?: { type?: string; job?: number }[];
        distance?: number;
        duration?: number;
      }[];
    };

    const route = data.routes?.[0];
    const orderedIds = [stops[0].id];
    for (const step of route?.steps ?? []) {
      if (step.type === "job" && typeof step.job === "number") {
        const matched = stops[step.job];
        if (matched) orderedIds.push(matched.id);
      }
    }

    return {
      orderedStopIds: orderedIds,
      distanceMeters: Number(route?.distance ?? 0),
      durationSeconds: Number(route?.duration ?? 0),
      provider: "openrouteservice",
    };
  },
};

