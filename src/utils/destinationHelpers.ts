import {
  Building2,
  Compass,
  Droplets,
  Flame,
  Globe,
  Landmark,
  Mountain,
  Trees,
  Umbrella,
  Waves,
  type LucideIcon,
} from "lucide-react";
import type { DestinationCategory } from "@/types/database.types";
import type {
  BudgetTier,
  DestinationFiltersState,
  DestinationSortOption,
} from "@/types/destination";

export interface CategoryMeta {
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

export const CATEGORY_META: Record<DestinationCategory, CategoryMeta> = {
  Beaches: {
    label: "Beaches",
    shortLabel: "Beaches",
    icon: Umbrella,
  },
  Mountains: {
    label: "Mountains",
    shortLabel: "Mountains",
    icon: Mountain,
  },
  "Hill stations": {
    label: "Hill Stations",
    shortLabel: "Hill Stations",
    icon: Waves,
  },
  "Historical places": {
    label: "Historical Places",
    shortLabel: "Historical",
    icon: Landmark,
  },
  "Religious destinations": {
    label: "Religious Destinations",
    shortLabel: "Religious",
    icon: Flame,
  },
  "Adventure destinations": {
    label: "Adventure",
    shortLabel: "Adventure",
    icon: Compass,
  },
  Wildlife: {
    label: "Wildlife",
    shortLabel: "Wildlife",
    icon: Trees,
  },
  Waterfalls: {
    label: "Waterfalls",
    shortLabel: "Waterfalls",
    icon: Droplets,
  },
  Cities: {
    label: "Cities",
    shortLabel: "Cities",
    icon: Building2,
  },
  "International destinations": {
    label: "International Destinations",
    shortLabel: "International",
    icon: Globe,
  },
};

export const BUDGET_TIER_OPTIONS: {
  value: BudgetTier;
  label: string;
  hint: string;
  min?: number;
  max?: number;
}[] = [
  { value: "all", label: "All Budgets", hint: "Any daily budget" },
  { value: "budget", label: "Budget-friendly", hint: "Up to $60 / day", min: 0, max: 60 },
  { value: "moderate", label: "Moderate", hint: "$61 – $140 / day", min: 61, max: 140 },
  { value: "premium", label: "Premium", hint: "$141+ / day", min: 141 },
];

export const RATING_FILTER_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "4.5", label: "4.5 & above" },
  { value: "4.0", label: "4.0 & above" },
  { value: "3.5", label: "3.5 & above" },
];

export const SORT_OPTIONS: { value: DestinationSortOption; label: string }[] = [
  { value: "popular", label: "Most Popular" },
  { value: "rating_desc", label: "Highest Rated" },
  { value: "budget_asc", label: "Budget: Low to High" },
  { value: "budget_desc", label: "Budget: High to Low" },
  { value: "newest", label: "Recently Added" },
];

export const DEFAULT_DESTINATION_FILTERS: DestinationFiltersState = {
  search: "",
  category: "",
  country: "",
  state: "",
  city: "",
  budgetTier: "all",
  minBudget: "",
  maxBudget: "",
  minRating: "",
  travelStyle: "",
  sortBy: "popular",
  page: 1,
};

/**
 * Strips characters that could interfere with PostgREST `.or()` filter grammar.
 */
export function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[,()%*]/g, " ").trim().slice(0, 100);
}

/**
 * Resolves effective min/max daily budget bounds without conflicting tier vs custom inputs.
 */
export function getEffectiveBudgetBounds(filters: DestinationFiltersState): {
  min: number | null;
  max: number | null;
} {
  const customMin =
    filters.minBudget.trim() !== "" && !Number.isNaN(Number(filters.minBudget))
      ? Math.max(0, Number(filters.minBudget))
      : null;
  const customMax =
    filters.maxBudget.trim() !== "" && !Number.isNaN(Number(filters.maxBudget))
      ? Math.max(0, Number(filters.maxBudget))
      : null;

  if (customMin !== null || customMax !== null) {
    return { min: customMin, max: customMax };
  }

  const tier = BUDGET_TIER_OPTIONS.find((item) => item.value === filters.budgetTier);
  return {
    min: tier?.min ?? null,
    max: tier?.max ?? null,
  };
}

export function formatDailyBudget(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "Est. budget unavailable";
  }
  return `~$${Math.round(Number(amount))}/day`;
}

export function formatLocationLabel(
  city?: string | null,
  state?: string | null,
  country?: string | null
): string {
  const parts = [city, state, country]
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p));

  const unique = parts.filter((part, idx) => parts.indexOf(part) === idx);
  return unique.join(", ") || "Location details pending";
}

