import { useQuery } from "@tanstack/react-query";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { mapService } from "@/services/mapService";
import type { DestinationMapFilters } from "@/types/map";

export function useDestinationMap(filters: DestinationMapFilters) {
  const configured = isSupabaseConfigured();

  return useQuery({
    queryKey: ["maps", "destinations", filters],
    queryFn: () => mapService.listDestinationMarkers(filters),
    enabled: configured,
  });
}

