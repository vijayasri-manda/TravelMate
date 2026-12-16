import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { MapDestinationList } from "@/components/destinations/MapDestinationList";
import { RouteSummary } from "@/components/routes/RouteSummary";
import { AuthContext } from "@/contexts/auth-context";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ExploreMapPage } from "@/pages/ExploreMap";
import { AppRoutes } from "@/routes/AppRoutes";
import { routingService } from "@/services/routingService";
import type { AuthContextValue } from "@/types/auth";
import type { MapMarkerItem } from "@/types/map";
import {
  calculateTotalStraightLineKm,
  haversineDistanceKm,
  isValidCoordinatePair,
} from "@/utils/coordinateValidation";
import {
  clusterMapMarkers,
  mapActivityCategoryToMarkerType,
} from "@/utils/mapHelpers";
import { formatRouteDistance, formatRouteDuration } from "@/utils/routeHelpers";

function buildAuth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    session: null,
    profile: null,
    loading: false,
    profileLoading: false,
    profileError: null,
    isConfigured: true,
    isAuthenticated: false,
    isEmailVerified: false,
    signOut: vi.fn().mockResolvedValue(undefined),
    refreshProfile: vi.fn().mockResolvedValue(null),
    setProfile: vi.fn(),
    ...overrides,
  };
}

describe("Phase 8 Coordinate Validation, Clustering & Routing Math", () => {
  it("validates latitude/longitude bounds and computes straight-line Haversine distance", () => {
    expect(isValidCoordinatePair(15.01, 74.0233)).toBe(true);
    expect(isValidCoordinatePair(95, 74)).toBe(false);
    expect(isValidCoordinatePair(15, 185)).toBe(false);
    expect(isValidCoordinatePair(NaN, 74)).toBe(false);
    expect(isValidCoordinatePair(null, null)).toBe(false);

    // Goa (15.01, 74.02) to Bengaluru (12.97, 77.59) is ~444 km straight-line
    const dist = haversineDistanceKm(
      { latitude: 15.01, longitude: 74.02 },
      { latitude: 12.97, longitude: 77.59 }
    );
    expect(dist).toBeGreaterThan(400);
    expect(dist).toBeLessThan(500);

    expect(
      calculateTotalStraightLineKm([
        { latitude: 15.01, longitude: 74.02 },
        { latitude: 12.97, longitude: 77.59 },
      ])
    ).toBe(dist);
  });

  it("clusters dense markers at low zoom and keeps individuals at high zoom", () => {
    const markers: MapMarkerItem[] = Array.from({ length: 30 }).map((_, idx) => ({
      id: `m-${idx}`,
      type: "destination",
      title: `Place ${idx}`,
      latitude: 15 + (idx % 3) * 0.1,
      longitude: 74 + (idx % 3) * 0.1,
    }));

    const lowZoom = clusterMapMarkers(markers, 3);
    expect(lowZoom.some((n) => n.kind === "cluster")).toBe(true);

    const highZoom = clusterMapMarkers(markers, 10);
    expect(highZoom).toHaveLength(30);
    expect(highZoom.every((n) => n.kind === "single")).toBe(true);
  });

  it("maps activity categories and formats route distance/duration", () => {
    expect(mapActivityCategoryToMarkerType("Accommodation")).toBe(
      "accommodation"
    );
    expect(mapActivityCategoryToMarkerType("Food and Dining")).toBe(
      "restaurant"
    );
    expect(mapActivityCategoryToMarkerType("Sightseeing")).toBe("activity");

    expect(formatRouteDistance(850)).toBe("850 m");
    expect(formatRouteDistance(12460)).toBe("12.5 km");
    expect(formatRouteDuration(2700)).toBe("45 min");
    expect(formatRouteDuration(5400)).toBe("1 hr 30 min");
  });

  it("never fabricates road routes when routing provider is unconfigured", async () => {
    const res = await routingService.calculateRoute(
      [
        { id: "a", label: "Start", latitude: 15.01, longitude: 74.02 },
        { id: "b", label: "End", latitude: 12.97, longitude: 77.59 },
      ],
      "driving"
    );

    expect(res.status).toBe("unavailable");
    expect(res.coordinates).toEqual([]);
    expect(res.distanceMeters).toBeNull();
    expect(res.durationSeconds).toBeNull();
    expect(res.straightLineKm).toBeGreaterThan(400);
  });
});

describe("Phase 8 ExploreMap, Privacy, Synchronized List & RouteSummary UI", () => {
  it("renders Explore Destinations on the Map for guests without auto-requesting geolocation", () => {
    const getCurrentPositionMock = vi.fn();
    Object.defineProperty(globalThis.navigator, "geolocation", {
      value: { getCurrentPosition: getCurrentPositionMock },
      configurable: true,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthContext.Provider value={buildAuth()}>
            <MemoryRouter
              initialEntries={["/explore/map"]}
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <ExploreMapPage />
            </MemoryRouter>
          </AuthContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /explore destinations on the map/i,
      })
    ).toBeInTheDocument();

    // Must never ask for geolocation automatically on mount
    expect(getCurrentPositionMock).not.toHaveBeenCalled();

    // Clicking Locate Me explicitly triggers browser geolocation
    fireEvent.click(screen.getByRole("button", { name: /locate me/i }));
    expect(getCurrentPositionMock).toHaveBeenCalledTimes(1);
  });

  it("redirects guests from private trip maps (/trips/:id/map) to login", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthContext.Provider value={buildAuth({ isAuthenticated: false })}>
            <MemoryRouter
              initialEntries={["/trips/33333333-3333-4333-8333-333333333333/map"]}
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <AppRoutes />
            </MemoryRouter>
          </AuthContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /welcome back/i })
    ).toBeInTheDocument();
  });

  it("synchronizes MapDestinationList selection and renders RouteSummary cleanly", () => {
    const onSelect = vi.fn();
    const markers: MapMarkerItem[] = [
      {
        id: "dest-1",
        destinationId: "dest-1",
        type: "destination",
        title: "Hampi Heritage Ruins",
        subtitle: "Hampi, Karnataka, India",
        category: "Historical places",
        rating: 4.8,
        dailyBudget: 38,
        latitude: 15.335,
        longitude: 76.46,
      },
    ];

    render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <MapDestinationList
          markers={markers}
          selectedMarkerId={null}
          onSelectMarker={onSelect}
        />
        <RouteSummary
          routeResult={{
            status: "success",
            provider: "openrouteservice",
            mode: "driving",
            coordinates: [
              [15.01, 74.02],
              [15.335, 76.46],
            ],
            distanceMeters: 285000,
            durationSeconds: 18000,
            straightLineKm: 263.4,
            instructions: [],
          }}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Hampi Heritage Ruins"));
    expect(onSelect).toHaveBeenCalledWith(markers[0]);

    expect(screen.getByText("285.0 km")).toBeInTheDocument();
    expect(screen.getByText("5 hr")).toBeInTheDocument();
    expect(screen.getByText("263.4 km")).toBeInTheDocument();
  });
});

