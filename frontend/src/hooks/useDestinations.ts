import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { destinationService } from "@/services/destinationService";
import type { DestinationFiltersState } from "@/types/destination";

export function useDestinations(filters: DestinationFiltersState) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["destinations", "list", filters],
    queryFn: () => destinationService.listDestinations(filters),
    enabled: configured,
    placeholderData: keepPreviousData,
  });
}

export function useFeaturedDestinations(limit = 4) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["destinations", "featured", limit],
    queryFn: () => destinationService.getFeaturedDestinations(limit),
    enabled: configured,
  });
}

export function usePopularDestinations(limit = 4) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["destinations", "popular", limit],
    queryFn: () => destinationService.getPopularDestinations(limit),
    enabled: configured,
  });
}

export function useTrendingDestinations(limit = 4) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["destinations", "trending", limit],
    queryFn: () => destinationService.getTrendingDestinations(limit),
    enabled: configured,
  });
}

export function useDestinationDetails(id: string | undefined) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["destinations", "detail", id],
    queryFn: () => destinationService.getDestinationById(id ?? ""),
    enabled: configured && Boolean(id),
  });
}

export function useDestinationReviews(destinationId: string | undefined) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["destinations", "reviews", destinationId],
    queryFn: () => destinationService.getDestinationReviews(destinationId ?? ""),
    enabled: configured && Boolean(destinationId),
  });
}

export function useDestinationFilterOptions(country?: string) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["destinations", "filter-options", country ?? "all"],
    queryFn: () => destinationService.getFilterOptions(country || undefined),
    enabled: configured,
  });
}

