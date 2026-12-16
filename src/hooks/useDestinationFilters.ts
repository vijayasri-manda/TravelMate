import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { DESTINATION_CATEGORIES, type DestinationCategory } from "@/types/database.types";
import type {
  BudgetTier,
  DestinationFiltersState,
  DestinationSortOption,
} from "@/types/destination";
import { DEFAULT_DESTINATION_FILTERS } from "@/utils/destinationHelpers";

function parseCategory(value: string | null): DestinationCategory | "" {
  if (!value) return "";
  return DESTINATION_CATEGORIES.includes(value as DestinationCategory)
    ? (value as DestinationCategory)
    : "";
}

function parseBudgetTier(value: string | null): BudgetTier {
  if (value === "budget" || value === "moderate" || value === "premium") {
    return value;
  }
  return "all";
}

function parseSort(value: string | null): DestinationSortOption {
  if (
    value === "popular" ||
    value === "rating_desc" ||
    value === "budget_asc" ||
    value === "budget_desc" ||
    value === "newest"
  ) {
    return value;
  }
  return "popular";
}

export function useDestinationFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: DestinationFiltersState = useMemo(() => {
    const rawPage = Number(searchParams.get("page") ?? "1");
    return {
      search: searchParams.get("q") ?? "",
      category: parseCategory(searchParams.get("category")),
      country: searchParams.get("country") ?? "",
      state: searchParams.get("state") ?? "",
      city: searchParams.get("city") ?? "",
      budgetTier: parseBudgetTier(searchParams.get("tier")),
      minBudget: searchParams.get("minBudget") ?? "",
      maxBudget: searchParams.get("maxBudget") ?? "",
      minRating: searchParams.get("rating") ?? "",
      travelStyle: searchParams.get("style") ?? "",
      sortBy: parseSort(searchParams.get("sort")),
      page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<DestinationFiltersState>, resetPage: boolean = true) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          const merged: DestinationFiltersState = {
            search: patch.search ?? prev.get("q") ?? "",
            category:
              patch.category !== undefined
                ? patch.category
                : parseCategory(prev.get("category")),
            country:
              patch.country !== undefined
                ? patch.country
                : prev.get("country") ?? "",
            state:
              patch.state !== undefined ? patch.state : prev.get("state") ?? "",
            city:
              patch.city !== undefined ? patch.city : prev.get("city") ?? "",
            budgetTier:
              patch.budgetTier !== undefined
                ? patch.budgetTier
                : parseBudgetTier(prev.get("tier")),
            minBudget:
              patch.minBudget !== undefined
                ? patch.minBudget
                : prev.get("minBudget") ?? "",
            maxBudget:
              patch.maxBudget !== undefined
                ? patch.maxBudget
                : prev.get("maxBudget") ?? "",
            minRating:
              patch.minRating !== undefined
                ? patch.minRating
                : prev.get("rating") ?? "",
            travelStyle:
              patch.travelStyle !== undefined
                ? patch.travelStyle
                : prev.get("style") ?? "",
            sortBy:
              patch.sortBy !== undefined
                ? patch.sortBy
                : parseSort(prev.get("sort")),
            page: resetPage
              ? 1
              : patch.page ?? Math.max(1, Number(prev.get("page") ?? "1") || 1),
          };

          // Prevent conflicting location hierarchy states
          if (patch.country !== undefined && patch.country !== (prev.get("country") ?? "")) {
            merged.state = "";
            merged.city = "";
          }
          if (patch.state !== undefined && patch.state !== (prev.get("state") ?? "")) {
            merged.city = "";
          }

          // Prevent conflicting budget tier vs custom range
          if (patch.budgetTier !== undefined && patch.budgetTier !== "all") {
            merged.minBudget = "";
            merged.maxBudget = "";
          }
          if (patch.minBudget !== undefined || patch.maxBudget !== undefined) {
            if (merged.minBudget !== "" || merged.maxBudget !== "") {
              merged.budgetTier = "all";
            }
          }

          const entries: [string, string][] = [
            ["q", merged.search.trim()],
            ["category", merged.category],
            ["country", merged.country],
            ["state", merged.state],
            ["city", merged.city],
            ["tier", merged.budgetTier === "all" ? "" : merged.budgetTier],
            ["minBudget", merged.minBudget.trim()],
            ["maxBudget", merged.maxBudget.trim()],
            ["rating", merged.minRating],
            ["style", merged.travelStyle],
            ["sort", merged.sortBy === "popular" ? "" : merged.sortBy],
            ["page", merged.page > 1 ? String(merged.page) : ""],
          ];

          for (const [key, val] of entries) {
            if (val) {
              next.set(key, val);
            } else {
              next.delete(key);
            }
          }

          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearAllFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.search.trim() !== "" ||
      filters.category !== "" ||
      filters.country !== "" ||
      filters.state !== "" ||
      filters.city !== "" ||
      filters.budgetTier !== DEFAULT_DESTINATION_FILTERS.budgetTier ||
      filters.minBudget !== "" ||
      filters.maxBudget !== "" ||
      filters.minRating !== "" ||
      filters.travelStyle !== ""
    );
  }, [filters]);

  return {
    filters,
    updateFilters,
    clearAllFilters,
    hasActiveFilters,
  };
}

