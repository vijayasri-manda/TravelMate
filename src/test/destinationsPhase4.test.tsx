import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import type { Session, User } from "@supabase/supabase-js";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { CategoryNavigation } from "@/components/destinations/CategoryNavigation";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { DestinationGrid } from "@/components/destinations/DestinationGrid";
import { AuthContext } from "@/contexts/auth-context";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { DestinationDetailsPage } from "@/pages/DestinationDetails";
import { ExploreDestinationsPage } from "@/pages/ExploreDestinations";
import { FavoritesPage } from "@/pages/Favorites";
import {
  destinationFilterQuerySchema,
  uuidSchema,
} from "@/schemas/destinationSchemas";
import type { AuthContextValue } from "@/types/auth";
import type { Destination } from "@/types/destination";
import {
  DEFAULT_DESTINATION_FILTERS,
  formatDailyBudget,
  formatLocationLabel,
  getEffectiveBudgetBounds,
  sanitizeSearchTerm,
} from "@/utils/destinationHelpers";

const SAMPLE_DESTINATION: Destination = {
  id: "22222222-2222-4222-8222-222222222222",
  name: "Palolem Beach",
  country: "India",
  state: "Goa",
  city: "Canacona",
  description:
    "A crescent-shaped tropical bay framed by coconut palms and calm kayaking waters.",
  category: "Beaches",
  image_url: "https://example.com/palolem.jpg",
  latitude: 15.01,
  longitude: 74.0233,
  estimated_daily_budget: 45,
  best_time_to_visit: "November to February",
  average_rating: 4.7,
  is_featured: true,
  attractions: ["Palolem Crescent Bay", "Butterfly Beach"],
  travel_styles: ["Solo Explorer", "Budget & Backpacker"],
  created_at: "2026-12-16T08:00:00Z",
  updated_at: "2026-12-16T08:00:00Z",
};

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

function wrapRender(
  ui: React.ReactElement,
  initialRoute = "/",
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
            {ui}
          </MemoryRouter>
        </AuthContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe("Phase 4 Destination Helpers & Schemas", () => {
  it("sanitizes search queries and resolves budget bounds without conflicts", () => {
    expect(sanitizeSearchTerm("Goa, (Beach)*%")).toBe("Goa   Beach");

    expect(
      getEffectiveBudgetBounds({
        ...DEFAULT_DESTINATION_FILTERS,
        budgetTier: "budget",
      })
    ).toEqual({ min: 0, max: 60 });

    expect(
      getEffectiveBudgetBounds({
        ...DEFAULT_DESTINATION_FILTERS,
        budgetTier: "budget",
        minBudget: "80",
        maxBudget: "150",
      })
    ).toEqual({ min: 80, max: 150 });
  });

  it("formats budgets, locations, and validates filter schemas", () => {
    expect(formatDailyBudget(45.4)).toBe("~$45/day");
    expect(formatLocationLabel("Canacona", "Goa", "India")).toBe(
      "Canacona, Goa, India"
    );
    expect(formatLocationLabel("Goa", "Goa", "India")).toBe("Goa, India");

    expect(uuidSchema.safeParse(SAMPLE_DESTINATION.id).success).toBe(true);
    expect(uuidSchema.safeParse("not-a-uuid").success).toBe(false);

    expect(
      destinationFilterQuerySchema.safeParse({
        minBudget: 200,
        maxBudget: 100,
      }).success
    ).toBe(false);
  });
});

describe("Phase 4 Explore, Cards, Categories & Favorites UI", () => {
  it("renders Explore the World page with search bar and categories for guests", () => {
    wrapRender(<ExploreDestinationsPage />, "/explore");

    expect(
      screen.getByRole("heading", { level: 1, name: /explore the world/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /discover incredible destinations and plan your next unforgettable journey/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("searchbox", { name: /search destinations/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /beaches/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /waterfalls/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /international destinations/i })
    ).toBeInTheDocument();
  });

  it("renders DestinationCard and toggles favourite callback", () => {
    const onToggleFavorite = vi.fn();
    wrapRender(
      <DestinationCard
        destination={SAMPLE_DESTINATION}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
      />
    );

    expect(screen.getByText("Palolem Beach")).toBeInTheDocument();
    expect(screen.getByText("Canacona, India")).toBeInTheDocument();
    expect(screen.getByText("4.7")).toBeInTheDocument();
    expect(screen.getByText("~$45/day")).toBeInTheDocument();

    const favButton = screen.getByRole("button", {
      name: /save palolem beach to favourites/i,
    });
    expect(favButton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(favButton);
    expect(onToggleFavorite).toHaveBeenCalledWith(SAMPLE_DESTINATION.id);
  });

  it("renders DestinationGrid loading, error, and empty states cleanly", () => {
    const { rerender } = wrapRender(
      <DestinationGrid
        destinations={[]}
        isLoading={true}
        isFavorite={() => false}
        onToggleFavorite={vi.fn()}
      />
    );
    expect(screen.getByLabelText(/loading destinations/i)).toBeInTheDocument();

    const onRetry = vi.fn();
    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <ThemeProvider>
          <AuthContext.Provider value={buildAuth()}>
            <MemoryRouter
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <DestinationGrid
                destinations={[]}
                isLoading={false}
                errorMessage="Database timeout"
                onRetry={onRetry}
                isFavorite={() => false}
                onToggleFavorite={vi.fn()}
              />
            </MemoryRouter>
          </AuthContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>
    );
    expect(screen.getByText("Database timeout")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    const onClear = vi.fn();
    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <ThemeProvider>
          <AuthContext.Provider value={buildAuth()}>
            <MemoryRouter
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <DestinationGrid
                destinations={[]}
                isLoading={false}
                isFavorite={() => false}
                onToggleFavorite={vi.fn()}
                hasActiveFilters={true}
                onClearFilters={onClear}
              />
            </MemoryRouter>
          </AuthContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>
    );
    expect(
      screen.getByText(/no destinations match your filters/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /clear all filters/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("selects and clears category filters in CategoryNavigation", () => {
    const onSelect = vi.fn();
    wrapRender(
      <CategoryNavigation selectedCategory="Mountains" onSelectCategory={onSelect} />
    );

    const mountainsBtn = screen.getByRole("button", { name: /mountains/i });
    expect(mountainsBtn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: /clear category/i }));
    expect(onSelect).toHaveBeenCalledWith("");
  });

  it("handles DestinationDetails unconfigured state and Favorites empty state cleanly", () => {
    wrapRender(
      <Routes>
        <Route path="/destinations/:id" element={<DestinationDetailsPage />} />
      </Routes>,
      `/destinations/${SAMPLE_DESTINATION.id}`
    );
    expect(
      screen.getByText(/Supabase is not configured in \.env yet/i)
    ).toBeInTheDocument();

    const verifiedUser = {
      id: "11111111-1111-4111-8111-111111111111",
      email: "user@example.com",
      email_confirmed_at: "2026-12-16T08:00:00Z",
    } as unknown as User;

    wrapRender(<FavoritesPage />, "/favorites", {
      user: verifiedUser,
      session: { access_token: "token", user: verifiedUser } as unknown as Session,
      isAuthenticated: true,
      isEmailVerified: true,
    });

    expect(
      screen.getByRole("heading", { level: 1, name: /favourite destinations/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no favourite destinations saved yet/i)
    ).toBeInTheDocument();
  });
});

