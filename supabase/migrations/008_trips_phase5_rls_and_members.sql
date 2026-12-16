-- ============================================================================
-- TravelMate Phase 5 — Migration 008: Trip Ownership Lock, Tightened RLS &
-- Secure Group Member Management RPC
-- ============================================================================

-- 1. Enforce owner-only trip-level edits & prevent ownership transfer
CREATE OR REPLACE FUNCTION public.prevent_trip_ownership_transfer()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Trip ownership cannot be transferred or modified.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_trips_prevent_ownership_transfer ON public.trips;
CREATE TRIGGER trg_trips_prevent_ownership_transfer
  BEFORE UPDATE ON public.trips
  FOR EACH ROW EXECUTE FUNCTION public.prevent_trip_ownership_transfer();

DROP POLICY IF EXISTS "Owners and editors can update trips" ON public.trips;
DROP POLICY IF EXISTS "Only trip owners can update trips" ON public.trips;
CREATE POLICY "Only trip owners can update trips"
  ON public.trips FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. Tighten trip_members policies against privilege escalation
DROP POLICY IF EXISTS "Trip owners can add members" ON public.trip_members;
CREATE POLICY "Trip owners can add members"
  ON public.trip_members FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_trip_owner(trip_id, auth.uid())
    AND role IN ('editor', 'viewer')
    AND user_id <> auth.uid()
  );

DROP POLICY IF EXISTS "Trip owners can update member roles" ON public.trip_members;
CREATE POLICY "Trip owners can update member roles"
  ON public.trip_members FOR UPDATE
  TO authenticated
  USING (
    public.is_trip_owner(trip_id, auth.uid())
    AND user_id <> auth.uid()
    AND role <> 'owner'
  )
  WITH CHECK (
    public.is_trip_owner(trip_id, auth.uid())
    AND user_id <> auth.uid()
    AND role IN ('editor', 'viewer')
  );

-- 3. Secure RPC for adding a registered user to a trip by email or username
CREATE OR REPLACE FUNCTION public.add_trip_member_by_identifier(
  p_trip_id UUID,
  p_identifier TEXT,
  p_role TEXT DEFAULT 'viewer'
)
RETURNS TABLE (
  id UUID,
  trip_id UUID,
  user_id UUID,
  role TEXT,
  joined_at TIMESTAMPTZ,
  full_name TEXT,
  username TEXT,
  avatar_url TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_id UUID := auth.uid();
  v_clean_identifier TEXT;
  v_target_profile public.profiles%ROWTYPE;
  v_inserted public.trip_members%ROWTYPE;
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  IF NOT public.is_trip_owner(p_trip_id, v_caller_id) THEN
    RAISE EXCEPTION 'Only the trip owner can manage trip members.';
  END IF;

  IF p_role NOT IN ('editor', 'viewer') THEN
    RAISE EXCEPTION 'Invalid member role. Choose editor or viewer.';
  END IF;

  v_clean_identifier := lower(trim(leading '@' FROM trim(COALESCE(p_identifier, ''))));
  IF v_clean_identifier = '' THEN
    RAISE EXCEPTION 'Please enter a registered email address or username.';
  END IF;

  SELECT *
  INTO v_target_profile
  FROM public.profiles p
  WHERE lower(p.email) = v_clean_identifier
     OR (p.username IS NOT NULL AND lower(p.username) = v_clean_identifier)
  LIMIT 1;

  IF v_target_profile.id IS NULL THEN
    RAISE EXCEPTION 'No registered TravelMate user matches that email or username.';
  END IF;

  IF v_target_profile.id = v_caller_id THEN
    RAISE EXCEPTION 'You are already the owner of this trip.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.trip_members tm
    WHERE tm.trip_id = p_trip_id
      AND tm.user_id = v_target_profile.id
  ) THEN
    RAISE EXCEPTION 'This user is already a member of the trip.';
  END IF;

  INSERT INTO public.trip_members (trip_id, user_id, role)
  VALUES (p_trip_id, v_target_profile.id, p_role)
  RETURNING * INTO v_inserted;

  RETURN QUERY
  SELECT
    v_inserted.id,
    v_inserted.trip_id,
    v_inserted.user_id,
    v_inserted.role,
    v_inserted.joined_at,
    v_target_profile.full_name,
    v_target_profile.username,
    v_target_profile.avatar_url;
END;
$$;

REVOKE ALL ON FUNCTION public.add_trip_member_by_identifier(UUID, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_trip_member_by_identifier(UUID, TEXT, TEXT) TO authenticated;

