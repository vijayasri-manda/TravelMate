import { Filter, RotateCcw, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DESTINATION_CATEGORIES,
  type DestinationCategory,
} from "@/types/database.types";
import type {
  DestinationFilterOptions,
  DestinationFiltersState,
} from "@/types/destination";
import { TRAVEL_STYLES } from "@/types/profile";
import {
  BUDGET_TIER_OPTIONS,
  CATEGORY_META,
  RATING_FILTER_OPTIONS,
} from "@/utils/destinationHelpers";

interface DestinationFiltersProps {
  filters: DestinationFiltersState;
  options: DestinationFilterOptions;
  onUpdateFilters: (patch: Partial<DestinationFiltersState>) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

export function DestinationFilters({
  filters,
  options,
  onUpdateFilters,
  onClearAll,
  hasActiveFilters,
}: DestinationFiltersProps) {
  const minVal = filters.minBudget.trim() ? Number(filters.minBudget) : null;
  const maxVal = filters.maxBudget.trim() ? Number(filters.maxBudget) : null;
  const budgetRangeInvalid =
    minVal !== null &&
    maxVal !== null &&
    !Number.isNaN(minVal) &&
    !Number.isNaN(maxVal) &&
    maxVal < minVal;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Filter className="h-4 w-4 text-primary" aria-hidden="true" />
          Refine Results
        </CardTitle>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-5 text-sm">
        {/* Category */}
        <div className="space-y-1.5">
          <label htmlFor="filter-category" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) =>
              onUpdateFilters({
                category: e.target.value as DestinationCategory | "",
              })
            }
            className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All Categories</option>
            {DESTINATION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_META[category].label}
              </option>
            ))}
          </select>
        </div>

        {/* Location: Country, State, City */}
        <div className="space-y-3 border-t border-border/70 pt-4">
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Location
          </span>

          <div className="space-y-1.5">
            <label htmlFor="filter-country" className="text-xs font-medium">
              Country
            </label>
            <select
              id="filter-country"
              value={filters.country}
              onChange={(e) => onUpdateFilters({ country: e.target.value })}
              className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Countries</option>
              {options.countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-state" className="text-xs font-medium">
              State / Region
            </label>
            <select
              id="filter-state"
              value={filters.state}
              onChange={(e) => onUpdateFilters({ state: e.target.value })}
              className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All States / Regions</option>
              {options.states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-city" className="text-xs font-medium">
              City
            </label>
            <select
              id="filter-city"
              value={filters.city}
              onChange={(e) => onUpdateFilters({ city: e.target.value })}
              className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Cities</option>
              {options.cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Budget Tier & Custom Min/Max */}
        <div className="space-y-3 border-t border-border/70 pt-4">
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Daily Budget (Est. USD)
          </span>

          <div className="grid grid-cols-2 gap-1.5">
            {BUDGET_TIER_OPTIONS.map((tier) => (
              <button
                key={tier.value}
                type="button"
                onClick={() => onUpdateFilters({ budgetTier: tier.value })}
                aria-pressed={filters.budgetTier === tier.value}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                  filters.budgetTier === tier.value
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="truncate">{tier.label}</div>
                <div className="truncate text-[10px] opacity-80">{tier.hint}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="space-y-1">
              <label htmlFor="filter-min-budget" className="text-xs font-medium">
                Min ($/day)
              </label>
              <Input
                id="filter-min-budget"
                type="number"
                min={0}
                placeholder="0"
                value={filters.minBudget}
                onChange={(e) => onUpdateFilters({ minBudget: e.target.value })}
                className="h-9"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="filter-max-budget" className="text-xs font-medium">
                Max ($/day)
              </label>
              <Input
                id="filter-max-budget"
                type="number"
                min={0}
                placeholder="300"
                value={filters.maxBudget}
                onChange={(e) => onUpdateFilters({ maxBudget: e.target.value })}
                className="h-9"
              />
            </div>
          </div>

          {budgetRangeInvalid && (
            <p className="text-xs text-destructive">
              Maximum budget should be at least the minimum budget.
            </p>
          )}
        </div>

        {/* Rating */}
        <div className="space-y-1.5 border-t border-border/70 pt-4">
          <label
            htmlFor="filter-rating"
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Minimum Rating
          </label>
          <select
            id="filter-rating"
            value={filters.minRating}
            onChange={(e) => onUpdateFilters({ minRating: e.target.value })}
            className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {RATING_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value || "any"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Travel Preferences */}
        <div className="space-y-1.5 border-t border-border/70 pt-4">
          <label
            htmlFor="filter-travel-style"
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Travel Preference
          </label>
          <select
            id="filter-travel-style"
            value={filters.travelStyle}
            onChange={(e) => onUpdateFilters({ travelStyle: e.target.value })}
            className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Any Travel Style</option>
            {TRAVEL_STYLES.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>
        </div>
      </CardContent>
    </Card>
  );
}

interface ActiveFilterChipsProps {
  filters: DestinationFiltersState;
  onUpdateFilters: (patch: Partial<DestinationFiltersState>) => void;
  onClearAll: () => void;
}

export function ActiveFilterChips({
  filters,
  onUpdateFilters,
  onClearAll,
}: ActiveFilterChipsProps) {
  const chips: { label: string; onRemove: () => void }[] = [];

  if (filters.search.trim()) {
    chips.push({
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () => onUpdateFilters({ search: "" }),
    });
  }
  if (filters.category) {
    chips.push({
      label: `Category: ${CATEGORY_META[filters.category].label}`,
      onRemove: () => onUpdateFilters({ category: "" }),
    });
  }
  if (filters.country) {
    chips.push({
      label: `Country: ${filters.country}`,
      onRemove: () => onUpdateFilters({ country: "" }),
    });
  }
  if (filters.state) {
    chips.push({
      label: `State: ${filters.state}`,
      onRemove: () => onUpdateFilters({ state: "" }),
    });
  }
  if (filters.city) {
    chips.push({
      label: `City: ${filters.city}`,
      onRemove: () => onUpdateFilters({ city: "" }),
    });
  }
  if (filters.budgetTier !== "all") {
    const tierLabel =
      BUDGET_TIER_OPTIONS.find((t) => t.value === filters.budgetTier)?.label ??
      filters.budgetTier;
    chips.push({
      label: `Budget: ${tierLabel}`,
      onRemove: () => onUpdateFilters({ budgetTier: "all" }),
    });
  }
  if (filters.minBudget || filters.maxBudget) {
    chips.push({
      label: `Budget: $${filters.minBudget || "0"} – $${filters.maxBudget || "∞"}/day`,
      onRemove: () => onUpdateFilters({ minBudget: "", maxBudget: "" }),
    });
  }
  if (filters.minRating) {
    chips.push({
      label: `Rating: ${filters.minRating}+`,
      onRemove: () => onUpdateFilters({ minRating: "" }),
    });
  }
  if (filters.travelStyle) {
    chips.push({
      label: `Style: ${filters.travelStyle}`,
      onRemove: () => onUpdateFilters({ travelStyle: "" }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Badge
          key={chip.label}
          variant="outline"
          className="gap-1.5 bg-card py-1 pl-2.5 pr-1.5 text-xs"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={chip.onRemove}
            aria-label={`Remove ${chip.label}`}
            className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </Badge>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-medium text-primary hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}

