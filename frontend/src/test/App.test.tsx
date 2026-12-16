import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AppRoutes } from "@/routes/AppRoutes";

function renderApp(initialRoute = "/") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter
            initialEntries={[initialRoute]}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe("TravelMate Phase 1 Application Shell", () => {
  it("renders the landing page hero and core navigation links", () => {
    renderApp("/");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /plan every journey with clarity & confidence/i,
      })
    ).toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: /primary navigation/i });
    expect(nav).toHaveTextContent("Home");
    expect(nav).toHaveTextContent("Explore");
    expect(nav).toHaveTextContent("My Trips");
    expect(nav).toHaveTextContent("Itinerary");
    expect(nav).toHaveTextContent("Budget");
    expect(nav).toHaveTextContent("Favourites");
    expect(nav).toHaveTextContent("Travel Journal");
    expect(nav).toHaveTextContent("Profile");
  });

  it("toggles between light and dark themes", () => {
    renderApp("/");

    const toggleButton = screen.getByRole("button", {
      name: /switch to dark mode/i,
    });
    fireEvent.click(toggleButton);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(
      screen.getByRole("button", { name: /switch to light mode/i })
    ).toBeInTheDocument();
  });

  it("toggles the mobile navigation drawer", () => {
    renderApp("/");

    const menuButton = screen.getByRole("button", {
      name: /open navigation menu/i,
    });
    fireEvent.click(menuButton);

    expect(
      screen.getByRole("navigation", { name: /mobile navigation/i })
    ).toBeInTheDocument();
  });

  it("renders explore destinations page cleanly", () => {
    renderApp("/explore");
    expect(
      screen.getByRole("heading", { level: 1, name: /explore the world/i })
    ).toBeInTheDocument();
  });

  it("renders 404 page for unknown routes", () => {
    renderApp("/non-existent-path");
    expect(
      screen.getByRole("heading", { name: /page not found/i })
    ).toBeInTheDocument();
  });
});
