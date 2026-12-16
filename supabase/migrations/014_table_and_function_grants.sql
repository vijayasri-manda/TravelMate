-- ============================================================================
-- TravelMate Phase 10 — Migration 014: Explicit Table, View & Function Grants
-- Ensures `anon` and `authenticated` PostgREST roles hold required SQL
-- privileges across all tables, views, sequences, and RLS helper functions
-- while Row Level Security enforces row-level authorization.
-- ============================================================================

-- 1. Schema usage
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 2. Public read-only catalog & public sharing tables for anonymous visitors
--    (Note: `profiles` keeps migration 013 column-level grant for `anon` only)
GRANT SELECT ON public.destinations TO anon;
GRANT SELECT ON public.destinations_with_stats TO anon;
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT ON public.journal_entries TO anon;
GRANT SELECT ON public.travel_photos TO anon;

-- 3. Authenticated user table & view privileges (strictly enforced by RLS policies)
GRANT SELECT ON public.destinations, public.destinations_with_stats TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.trips,
  public.trip_members,
  public.itineraries,
  public.expenses,
  public.favorites,
  public.reviews,
  public.travel_photos,
  public.journal_entries
TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- 4. RLS helper & RPC function execution grants
GRANT EXECUTE ON FUNCTION public.is_trip_owner(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_trip_member(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_edit_trip(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_public_published_journal(UUID) TO anon, authenticated;

-- 5. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

