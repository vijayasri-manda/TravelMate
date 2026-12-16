import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/common/BrandLogo";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card/60 print:hidden">
      <div className="container py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <BrandLogo showTagline />
            <p className="max-w-md text-sm text-muted-foreground">
              Centralized smart travel planning for solo explorers, students,
              families, and group adventures—from destination discovery to
              itineraries, budgets, maps, and journals.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-display text-sm font-semibold">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/explore" className="hover:text-primary">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link to="/trips" className="hover:text-primary">
                  Smart Trip Planner
                </Link>
              </li>
              <li>
                <Link to="/itinerary" className="hover:text-primary">
                  Day-wise Itinerary
                </Link>
              </li>
              <li>
                <Link to="/budget" className="hover:text-primary">
                  Budget &amp; Expenses
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-display text-sm font-semibold">Memories</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/favourites" className="hover:text-primary">
                  Saved Favourites
                </Link>
              </li>
              <li>
                <Link to="/journal" className="hover:text-primary">
                  Travel Journal
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-primary">
                  Traveler Dashboard
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-primary">
                  Account &amp; Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {currentYear} TravelMate. Built with React, Vite &amp; Supabase.</p>
          <div className="flex items-center gap-4">
            <Link to="/explore/map" className="hover:text-primary">
              World Map
            </Link>
            <Link to="/terms" className="hover:text-primary">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-primary">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

