-- ============================================================================
-- TravelMate Phase 6 — Migration 009: Itinerary Categories, Manual Ordering
-- Flag & Atomic Reorder RPC
-- ============================================================================

-- 1. Add structured activity category & manual ordering flag to itineraries
ALTER TABLE public.itineraries
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Other',
  ADD COLUMN IF NOT EXISTS is_manual_order BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.itineraries
  DROP CONSTRAINT IF EXISTS itineraries_category_chk;

ALTER TABLE public.itineraries
  ADD CONSTRAINT itineraries_category_chk CHECK (
    category IN (
      'Food and Dining',
      'Sightseeing',
      'Adventure',
      'Transportation',
      'Accommodation',
      'Shopping',
      'Nature',
      'Entertainment',
      'Religious and Cultural Visits',
      'Other'
    )
  );

-- 2. Atomic RPC to persist sequential display_order within a trip day
-- Enforces can_edit_trip(trip_id, auth.uid()) at the database layer.
CREATE OR REPLACE FUNCTION public.reorder_itinerary_activities(
  p_trip_id UUID,
  p_activity_date DATE,
  p_ordered_ids UUID[]
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_id UUID := auth.uid();
  v_item_id UUID;
  v_index INTEGER := 0;
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  IF NOT public.can_edit_trip(p_trip_id, v_caller_id) THEN
    RAISE EXCEPTION 'You do not have permission to reorder activities for this trip.';
  END IF;

  IF p_ordered_ids IS NULL OR array_length(p_ordered_ids, 1) IS NULL THEN
    RETURN;
  END IF;

  FOREACH v_item_id IN ARRAY p_ordered_ids LOOP
    UPDATE public.itineraries
    SET
      display_order = v_index,
      is_manual_order = true
    WHERE id = v_item_id
      AND trip_id = p_trip_id
      AND activity_date = p_activity_date;

    v_index := v_index + 1;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.reorder_itinerary_activities(UUID, DATE, UUID[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reorder_itinerary_activities(UUID, DATE, UUID[]) TO authenticated;

