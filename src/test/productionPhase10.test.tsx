import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { AuthContext } from "@/contexts/auth-context";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { DashboardPage } from "@/pages/Dashboard";
import { AppRoutes } from "@/routes/AppRoutes";
import type { AuthContextValue } from "@/types/auth";
import { mapAuthError } from "@/utils/errorMapper";
import {
  sanitizeTelemetryMessage,
  validateFrontendEnvironment,
} from "@/utils/errorMonitoring";
import { resolveRouteSeoMetadata } from "@/utils/seoMeta";

function buildVerifiedAuth(): AuthContextValue {
  return {
    user: {
      id: "user-10",
      email: "explorer@example.com",
      email_confirmed_at: "2026-01-01T00:00:00Z",
    } as AuthContextValue["user"],
    session: {} as AuthContextValue["session"],
    profile: {
      id: "user-10",
      full_name: "Ananya Verma",
      username: "ananya",
      email: "explorer@example.com",
      avatar_url: null,
      bio: null,
      phone: null,
      country: "India",
      preferred_travel_style: "Cultural & Nature",
      preferred_destinations: ["Goa", "Kyoto"],
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
    loading: false,
    profileLoading: false,
    profileError: null,
    isConfigured: true,
    isAuthenticated: true,
    isEmailVerified: true,
    signOut: vi.fn().mockResolvedValue(undefined),
    refreshProfile: vi.fn().mockResolvedValue(null),
    setProfile: vi.fn(),
  };
}

function ThrowingChild(): JSX.Element {
  throw new Error("Simulated component crash");
}

describe("Phase 10 Error Handling, Telemetry & Environment Validation", () => {
  it("renders friendly ErrorBoundary fallback when a child component throws", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reload page/i })).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it("redacts emails and JWT tokens from telemetry messages", () => {
    const raw =
      "Auth error for alice@example.com with token eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTYifQ.somesig123";
    const sanitized = sanitizeTelemetryMessage(raw);
    expect(sanitized).not.toContain("alice@example.com");
    expect(sanitized).not.toContain("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9");
    expect(sanitized).toContain("[REDACTED_EMAIL]");
    expect(sanitized).toContain("[REDACTED_TOKEN]");
  });

  it("maps duplicate reviews/favorites and shields raw PostgreSQL internals", () => {
    expect(
      mapAuthError(
        new Error('duplicate key value violates unique constraint "reviews_user_destination_key"')
      )
    ).toContain("already submitted a review");

    expect(
      mapAuthError(new Error('relation "public.trips" does not exist'))
    ).toBe("A server request could not be completed. Please try again shortly.");
  });

  it("validates frontend env configuration and flags accidental sensitive VITE_ keys", () => {
    const diag = validateFrontendEnvironment({
      VITE_SUPABASE_URL: "https://your-project-id.supabase.co",
      VITE_SUPABASE_ANON_KEY: "your-public-anon-key",
      VITE_SUPABASE_SERVICE_ROLE_SECRET: "should-never-exist",
      VITE_ROUTING_PROVIDER: "openrouteservice",
      VITE_ORS_API_KEY: "",
    });

    expect(diag.isSupabaseReady).toBe(false);
    expect(
      diag.warnings.some((w) => w.includes("VITE_SUPABASE_SERVICE_ROLE_SECRET"))
    ).toBe(true);
    expect(
      diag.warnings.some((w) => w.includes("VITE_ORS_API_KEY"))
    ).toBe(true);
  });
});

describe("Phase 10 SEO Metadata, Accessibility & Live Dashboard", () => {
  it("marks public discovery routes indexable and private/auth routes noindex", () => {
    expect(resolveRouteSeoMetadata("/").noIndex).toBe(false);
    expect(resolveRouteSeoMetadata("/explore").noIndex).toBe(false);
    expect(resolveRouteSeoMetadata("/explore/map").noIndex).toBe(false);
    expect(resolveRouteSeoMetadata("/destinations/123/reviews").noIndex).toBe(false);

    expect(resolveRouteSeoMetadata("/dashboard").noIndex).toBe(true);
    expect(resolveRouteSeoMetadata("/trips/abc/budget").noIndex).toBe(true);
    expect(resolveRouteSeoMetadata("/login").noIndex).toBe(true);
    expect(resolveRouteSeoMetadata("/journal/create").noIndex).toBe(true);
  });

  it("includes keyboard Skip to main content landmark link in AppLayout", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AuthContext.Provider value={buildVerifiedAuth()}>
            <MemoryRouter
              initialEntries={["/"]}
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <AppRoutes />
            </MemoryRouter>
          </AuthContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>
    );

    const skipLink = screen.getByRole("link", {
      name: /skip to main content/i,
    });
    expect(skipLink.getAttribute("href")).toBe("#main-content");
    expect(document.getElementById("main-content")).not.toBeNull();
  });

  it("renders personalized live Dashboard metrics without stale Phase placeholders", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AuthContext.Provider value={buildVerifiedAuth()}>
            <MemoryRouter
              initialEntries={["/dashboard"]}
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <DashboardPage />
            </MemoryRouter>
          </AuthContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(
      screen.getByRole("heading", { name: /welcome back, ananya verma/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/total trips/i)).toBeInTheDocument();
    expect(screen.getByText(/saved favourites/i)).toBeInTheDocument();
    expect(screen.getByText(/upcoming travel schedule/i)).toBeInTheDocument();
    expect(screen.queryByText(/Phase 5/i)).toBeNull();
  });
});

