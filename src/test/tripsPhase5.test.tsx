import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Session, User } from "@supabase/supabase-js";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { TripForm } from "@/components/trips/TripForm";
import { TripSummary } from "@/components/trips/TripSummary";
import { AuthContext } from "@/contexts/auth-context";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { addTripMemberSchema, tripFormSchema } from "@/schemas/tripSchemas";
import type { AuthContextValue } from "@/types/auth";
import type { TripWithRelations } from "@/types/trip";
import {
  calculateTripStats,
  formatTripCurrency,
  parseTripPreferences,
} from "@/utils/tripHelpers";
import { computeTripStatus, getTripDurationDays } from "@/utils/tripStatus";

const DEST_UUID = "22222222-2222-4222-8222-222222222222";
const TRIP_UUID = "33333333-3333-4333-8333-333333333333";
const OWNER_UUID = "11111111-1111-4111-8111-111111111111";

const mockUser = {
  id: OWNER_UUID,
  email: "owner@example.com",
  email_confirmed_at: "2026-12-16T08:00:00Z",
} as unknown as User;

const mockSession = {
  access_token: "token",
  user: mockUser,
} as unknown as Session;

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

function makeSampleTrip(
  overrides: Partial<TripWithRelations> = {}
): TripWithRelations {
  return {
    id: TRIP_UUID,
    user_id: OWNER_UUID,
    destination_id: DEST_UUID,
    trip_name: "Goa Coastal Retreat",
    starting_location: "Bengaluru",
    start_latitude: 12.9716,
    start_longitude: 77.5946,
    start_date: "2027-01-10",
    end_date: "2027-01-15",
    number_of_travellers: 2,
    estimated_budget: 900,
    currency: "USD",
    travel_preferences: {
      tags: ["Relaxation", "Food and culture"],
      budgetNotes: "Includes train tickets",
      specialRequirements: "",
    },
    description: "5 days along South Goa beaches",
    status: "upcoming",
    created_at: "2026-12-16T08:00:00Z",
    updated_at: "2026-12-16T08:00:00Z",
    destination: {
      id: DEST_UUID,
      name: "Palolem Beach",
      country: "India",
      state: "Goa",
      city: "Canacona",
      image_url: "https://example.com/palolem.jpg",
      category: "Beaches",
      estimated_daily_budget: 45,
      latitude: 15.01,
      longitude: 74.0233,
    },
    effectiveStatus: "upcoming",
    userRole: "owner",
    membersCount: 1,
    ...overrides,
  };
}

function renderAppRoute(
  initialRoute: string,
  authOverrides: Partial<AuthContextValue> = {}
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthContext.Provider value={buildAuth(authOverrides)}>
          <MemoryRouter
            initialEntries={[initialRoute]}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <AppRoutes />
          </MemoryRouter>
        </AuthContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe("Phase 5 Trip Status, Helpers & Validation Schemas", () => {
  it("computes upcoming, ongoing, completed, and sticky cancelled statuses", () => {
    const dec16 = new Date("2026-12-16T12:00:00");

    expect(computeTripStatus("2026-12-20", "2026-12-25", "upcoming", dec16)).toBe(
      "upcoming"
    );
    expect(computeTripStatus("2026-12-15", "2026-12-18", "upcoming", dec16)).toBe(
      "ongoing"
    );
    expect(computeTripStatus("2026-12-01", "2026-12-10", "upcoming", dec16)).toBe(
      "completed"
    );
    // Cancelled must never be overwritten by date checks
    expect(computeTripStatus("2026-12-20", "2026-12-25", "cancelled", dec16)).toBe(
      "cancelled"
    );
    expect(computeTripStatus("2026-12-01", "2026-12-10", "cancelled", dec16)).toBe(
      "cancelled"
    );
  });

  it("calculates trip duration, stats, currency formatting, and preferences", () => {
    expect(getTripDurationDays("2027-01-10", "2027-01-15")).toBe(6);
    expect(formatTripCurrency(1250.5, "USD")).toContain("1,250.5");

    const parsed = parseTripPreferences({
      tags: ["Adventure", "Nature"],
      budgetNotes: "Rail pass",
      specialRequirements: "Vegetarian",
    });
    expect(parsed.tags).toEqual(["Adventure", "Nature"]);
    expect(parsed.budgetNotes).toBe("Rail pass");

    const stats = calculateTripStats([
      makeSampleTrip({ effectiveStatus: "upcoming" }),
      makeSampleTrip({ id: "a", effectiveStatus: "ongoing" }),
      makeSampleTrip({ id: "b", effectiveStatus: "completed" }),
      makeSampleTrip({ id: "c", effectiveStatus: "cancelled" }),
    ]);
    expect(stats).toEqual({
      total: 4,
      upcoming: 1,
      ongoing: 1,
      completed: 1,
      cancelled: 1,
    });
  });

  it("validates tripFormSchema and addTripMemberSchema rules", () => {
    expect(
      tripFormSchema.safeParse({
        trip_name: "Goa Escape",
        destination_id: DEST_UUID,
        starting_location: "Mumbai",
        start_date: "2027-01-10",
        end_date: "2027-01-14",
        number_of_travellers: 2,
        estimated_budget: 800,
        currency: "INR",
        preference_tags: ["Relaxation"],
      }).success
    ).toBe(true);

    expect(
      tripFormSchema.safeParse({
        trip_name: "Invalid Dates",
        destination_id: DEST_UUID,
        starting_location: "Mumbai",
        start_date: "2027-01-14",
        end_date: "2027-01-10",
        number_of_travellers: 2,
        estimated_budget: 800,
        currency: "INR",
        preference_tags: [],
      }).success
    ).toBe(false);

    expect(
      tripFormSchema.safeParse({
        trip_name: "Negative Budget",
        destination_id: DEST_UUID,
        starting_location: "Mumbai",
        start_date: "2027-01-10",
        end_date: "2027-01-14",
        number_of_travellers: 0,
        estimated_budget: -100,
        currency: "INR",
        preference_tags: [],
      }).success
    ).toBe(false);

    expect(
      addTripMemberSchema.safeParse({
        identifier: "@friend",
        role: "editor",
      }).success
    ).toBe(true);
  });
});

describe("Phase 5 Trip Routes, Summary & Form UI", () => {
  it("redirects guests from /my-trips and /trips/create to login", () => {
    renderAppRoute("/my-trips", { isAuthenticated: false });
    expect(
      screen.getByRole("heading", { level: 1, name: /welcome back/i })
    ).toBeInTheDocument();

    renderAppRoute("/trips/create", { isAuthenticated: false });
    expect(
      screen.getAllByRole("heading", { level: 1, name: /welcome back/i }).length
    ).toBeGreaterThanOrEqual(1);
  });

  it("renders My Trips dashboard for verified users", () => {
    renderAppRoute("/my-trips", {
      user: mockUser,
      session: mockSession,
      isAuthenticated: true,
      isEmailVerified: true,
    });

    expect(
      screen.getByRole("heading", { level: 1, name: /my trips/i })
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /create new trip/i }).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Total Trips")).toBeInTheDocument();
  });

  it("renders TripSummary statistics accurately", () => {
    render(
      <TripSummary
        stats={{ total: 5, upcoming: 2, ongoing: 1, completed: 1, cancelled: 1 }}
      />
    );
    expect(screen.getByText("Total Trips")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("Cancelled Trips")).toBeInTheDocument();
  });

  it("validates required fields in TripForm before submission", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const onSubmit = vi.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <MemoryRouter
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <TripForm
              mode="create"
              onSubmitTrip={onSubmit}
              onCancel={vi.fn()}
            />
          </MemoryRouter>
        </ThemeProvider>
      </QueryClientProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /create trip/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/please select a destination from the catalog/i)
      ).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
