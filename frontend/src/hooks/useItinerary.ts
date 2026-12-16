import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { itineraryService } from "@/services/itineraryService";

export function useItinerary(tripId: string | undefined) {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const configured = isSupabaseConfigured();

  const canQuery = Boolean(
    configured && isAuthenticated && isEmailVerified && user?.id && tripId
  );

  return useQuery({
    queryKey: ["itineraries", tripId],
    queryFn: () => itineraryService.listByTripId(tripId!),
    enabled: canQuery,
  });
}

