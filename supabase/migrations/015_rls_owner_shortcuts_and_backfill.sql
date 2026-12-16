-- ============================================================================
-- TravelMate Phase 10 — Migration 015: Owner-Direct RLS Shortcuts, Profile
-- Backfill & Storage Receipt Regex Hardening
-- ============================================================================

-- 1. Backfill any auth.users row created prior to trigger setup so FK
--    references on trips/favorites/reviews/journal_entries never fail.
INSERT INTO public.profiles (id, full_name, username, email, avatar_url)
SELECT
  u.id,
  COALESCE(trim(u.raw_user_meta_data ->> 'full_name'), ''),
  NULLIF(trim(u.raw_user_meta_data ->> 'username'), ''),
  COALESCE(u.email, ''),
  NULLIF(trim(u.raw_user_meta_data ->> 'avatar_url'), '')
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- 2. Short-circuit owner access directly in trips & trip_members SELECT policies
--    before evaluating helper functions.
DROP POLICY IF EXISTS "Users can view own or shared trips" ON public.trips;
CREATE POLICY "Users can view own or shared trips"
  ON public.trips FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_trip_member(id, auth.uid())
  );

DROP POLICY IF EXISTS "Trip participants can view members" ON public.trip_members;
CREATE POLICY "Trip participants can view members"
  ON public.trip_members FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_trip_owner(trip_id, auth.uid())
    OR public.is_trip_member(trip_id, auth.uid())
  );

-- 3. Harden receipts bucket storage policy with UUID regex validation on
--    second path segment (matching migration 012's travel-photos guard).
DROP POLICY IF EXISTS "Users can view receipts for accessible trips" ON storage.objects;
CREATE POLICY "Users can view receipts for accessible trips"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'receipts'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (
        (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
        AND public.is_trip_member(((storage.foldername(name))[2])::uuid, auth.uid())
      )
    )
  );

-- 4. Re-assert grants & refresh schema cache
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.destinations, public.destinations_with_stats TO anon, authenticated;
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
GRANT EXECUTE ON FUNCTION public.is_trip_owner(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_trip_member(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_edit_trip(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_public_published_journal(UUID) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';

