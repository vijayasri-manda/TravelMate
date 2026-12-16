-- ============================================================================
-- TravelMate Phase 10 — Migration 013: Database Security Hardening &
-- Query Performance Indexes
-- ============================================================================

-- 1. Prevent anonymous PostgREST queries from reading private profile columns
--    (email, phone, bio, country, preferred_travel_style, preferred_destinations)
--    while preserving public display joins (full_name, username, avatar_url)
--    for published reviews and public journal entries.
REVOKE SELECT ON public.profiles FROM anon;
GRANT SELECT (id, full_name, username, avatar_url) ON public.profiles TO anon;

-- 2. Enforce immutable search_path on trigger & security functions where omitted
ALTER FUNCTION public.set_updated_at() SET search_path = public;
ALTER FUNCTION public.prevent_trip_ownership_transfer() SET search_path = public;
ALTER FUNCTION public.prevent_journal_ownership_transfer() SET search_path = public;
ALTER FUNCTION public.prevent_review_reassignment() SET search_path = public;

-- 3. Additional composite indexes for high-frequency filtered & sorted queries
CREATE INDEX IF NOT EXISTS idx_expenses_trip_date_desc
  ON public.expenses (trip_id, expense_date DESC);

CREATE INDEX IF NOT EXISTS idx_itineraries_trip_date_order
  ON public.itineraries (trip_id, activity_date ASC, display_order ASC);

CREATE INDEX IF NOT EXISTS idx_reviews_destination_created_desc
  ON public.reviews (destination_id, created_at DESC);

-- 4. Refresh PostgREST schema cache so new RPCs, views, and columns are visible immediately
NOTIFY pgrst, 'reload schema';

