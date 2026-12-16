import {
  ChevronLeft,
  ChevronRight,
  Info,
  Map as MapIcon,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { CategoryNavigation } from "@/components/destinations/CategoryNavigation";
import { DestinationFilters, ActiveFilterChips } from "@/components/destinations/DestinationFilters";
import { DestinationGrid } from "@/components/destinations/DestinationGrid";
import { DestinationSearch } from "@/components/destinations/DestinationSearch";
import { FeaturedDestinations } from "@/components/destinations/FeaturedDestinations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDestinationFilters } from "@/hooks/useDestinationFilters";
import {
  useDestinationFilterOptions,
  useDestinations,
  useFeaturedDestinations,
  usePopularDestinations,
  useTrendingDestinations,
} from "@/hooks/useDestinations";
import { useFavorites } from "@/hooks/useFavorites";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import type { DestinationSortOption } from "@/types/destination";
import {
  DESTINATIONS_PAGE_SIZE,
} from "@/services/destinationService";
import { SORT_OPTIONS } from "@/utils/destinationHelpers";
import { mapAuthError } from "@/utils/errorMapper";

export function ExploreDestinationsPage() {
  const configured = isSupabaseConfigured();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { filters, updateFilters, clearAllFilters, hasActiveFilters } =
    useDestinationFilters();

  const destinationsQuery = useDestinations(filters);
  const featuredQuery = useFeaturedDestinations(4);
  const popularQuery = usePopularDestinations(4);
  const trendingQuery = useTrendingDestinations(4);
  const filterOptionsQuery = useDestinationFilterOptions(filters.country);

  const {
    isFavorite,
    toggleFavorite,
    isTogglingFavorite,
    favoriteActionError,
  } = useFavorites();

  const listResult = destinationsQuery.data;
  const items = listResult?.items ?? [];
  const totalCount = listResult?.totalCount ?? 0;
  const totalPages = listResult?.totalPages ?? 1;
  const currentPage = filters.page;

  const showSpotlights = !hasActiveFilters && currentPage === 1;

  return (
    <div>
      {/* Hero Banner */}
      <section className="border-b border-border/70 bg-gradient-to-b from-primary/[0.06] via-background to-background">
        <div className="container space-y-6 py-10 md:py-14">
          <div className="max-w-3xl space-y-2.5">
            <Badge variant="secondary">Destination Discovery</Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
              Explore the World
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              Discover incredible destinations and plan your next unforgettable
              journey.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1 max-w-3xl">
              <DestinationSearch
                value={filters.search}
                onSearchChange={(nextSearch) =>
                  updateFilters({ search: nextSearch })
                }
              />
            </div>
            <Button variant="outline" className="h-12 shrink-0 rounded-xl" asChild>
              <Link to="/explore/map">
                <MapIcon className="h-4 w-4 text-primary" aria-hidden="true" />
                Explore on Map
              </Link>
            </Button>
          </div>

          <CategoryNavigation
            selectedCategory={filters.category}
            onSelectCategory={(category) => updateFilters({ category })}
          />
        </div>
      </section>

      <div className="container space-y-12 py-10">
        {!configured && (
          <ErrorMessage
            variant="info"
            message="Supabase is not configured in .env yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and run migrations 001–007 to load live destinations from PostgreSQL."
          />
        )}

        <ErrorMessage message={favoriteActionError} />

        {/* Spotlight Sections when browsing default catalog */}
        {configured && showSpotlights && (
          <div className="space-y-12">
            <FeaturedDestinations
              title="Featured Destinations"
              subtitle="Handpicked highlights from our database catalog across beaches, mountains, heritage cities, and international icons."
              badgeText="Featured"
              icon="featured"
              destinations={featuredQuery.data ?? []}
              isLoading={featuredQuery.isLoading}
              isFavorite={isFavorite}
              onToggleFavorite={(id) => void toggleFavorite(id)}
              isTogglingFavorite={isTogglingFavorite}
            />

            <FeaturedDestinations
              title="Popular Destinations"
              subtitle="Ranked by community engagement: (Average Rating × 2) + Saved Favourites + Reviews."
              badgeText="Most Popular"
              icon="popular"
              destinations={popularQuery.data ?? []}
              isLoading={popularQuery.isLoading}
              isFavorite={isFavorite}
              onToggleFavorite={(id) => void toggleFavorite(id)}
              isTogglingFavorite={isTogglingFavorite}
            />

            <FeaturedDestinations
              title="Trending Now"
              subtitle="Destinations travellers are bookmarking and reviewing most often."
              badgeText="Trending"
              icon="trending"
              destinations={trendingQuery.data ?? []}
              isLoading={trendingQuery.isLoading}
              isFavorite={isFavorite}
              onToggleFavorite={(id) => void toggleFavorite(id)}
              isTogglingFavorite={isTogglingFavorite}
            />
          </div>
        )}

        {/* Full Catalog + Server-side Filters */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight">
                {filters.category
                  ? `${filters.category}`
                  : filters.search
                    ? `Results for "${filters.search}"`
                    : "All Destinations"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {configured
                  ? `${totalCount} destination${totalCount === 1 ? "" : "s"} found`
                  : "Connect Supabase to query destinations"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="lg:hidden"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                aria-expanded={mobileFiltersOpen}
              >
                {mobileFiltersOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                )}
                Filters
              </Button>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-destinations"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Sort by
                </label>
                <select
                  id="sort-destinations"
                  value={filters.sortBy}
                  onChange={(e) =>
                    updateFilters({
                      sortBy: e.target.value as DestinationSortOption,
                    })
                  }
                  className="h-9 rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <ActiveFilterChips
            filters={filters}
            onUpdateFilters={(patch) => updateFilters(patch)}
            onClearAll={clearAllFilters}
          />

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Responsive Filter Sidebar / Drawer */}
            <aside
              aria-label="Destination filters"
              className={`lg:col-span-3 ${
                mobileFiltersOpen ? "block" : "hidden lg:block"
              }`}
            >
              <DestinationFilters
                filters={filters}
                options={
                  filterOptionsQuery.data ?? {
                    countries: [],
                    states: [],
                    cities: [],
                  }
                }
                onUpdateFilters={(patch) => updateFilters(patch)}
                onClearAll={clearAllFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </aside>

            {/* Results Grid + Pagination */}
            <div className="space-y-6 lg:col-span-9">
              <DestinationGrid
                destinations={items}
                isLoading={configured && destinationsQuery.isLoading}
                errorMessage={
                  destinationsQuery.error
                    ? mapAuthError(destinationsQuery.error)
                    : null
                }
                onRetry={() => void destinationsQuery.refetch()}
                isFavorite={isFavorite}
                onToggleFavorite={(id) => void toggleFavorite(id)}
                isTogglingFavorite={isTogglingFavorite}
                onClearFilters={clearAllFilters}
                hasActiveFilters={hasActiveFilters}
              />

              {/* Pagination Controls */}
              {configured && totalCount > DESTINATIONS_PAGE_SIZE && (
                <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
                  <p className="text-xs text-muted-foreground">
                    Page {currentPage} of {totalPages} ({totalCount} total)
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={currentPage <= 1 || destinationsQuery.isFetching}
                      onClick={() =>
                        updateFilters({ page: currentPage - 1 }, false)
                      }
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={
                        currentPage >= totalPages || destinationsQuery.isFetching
                      }
                      onClick={() =>
                        updateFilters({ page: currentPage + 1 }, false)
                      }
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-xl border border-border/80 bg-muted/40 p-3.5 text-xs text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Daily budget figures are illustrative sample estimates in USD
                  for trip planning guidance, not live booking quotes.
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

