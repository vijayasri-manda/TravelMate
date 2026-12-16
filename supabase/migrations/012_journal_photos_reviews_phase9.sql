-- ============================================================================
-- TravelMate Phase 9 — Migration 012: Travel Journal Entries, Enhanced
-- Travel Photos, Review Details & Granular RLS Policies
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. journal_entries table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.journal_entries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trip_id         UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  destination_id  UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  title           TEXT NOT NULL,
  content         TEXT NOT NULL DEFAULT '',
  entry_date      DATE NOT NULL,
  location_name   TEXT,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  visibility      TEXT NOT NULL DEFAULT 'private',
  status          TEXT NOT NULL DEFAULT 'draft',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at    TIMESTAMPTZ,

  CONSTRAINT journal_entries_visibility_chk
    CHECK (visibility IN ('private', 'trip_members', 'public')),
  CONSTRAINT journal_entries_status_chk
    CHECK (status IN ('draft', 'published')),
  CONSTRAINT journal_entries_published_content_chk
    CHECK (status = 'draft' OR char_length(trim(content)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_user_date
  ON public.journal_entries (user_id, entry_date DESC);

CREATE INDEX IF NOT EXISTS idx_journal_entries_trip_id
  ON public.journal_entries (trip_id);

CREATE INDEX IF NOT EXISTS idx_journal_entries_destination_id
  ON public.journal_entries (destination_id);

CREATE INDEX IF NOT EXISTS idx_journal_entries_public_published
  ON public.journal_entries (published_at DESC)
  WHERE visibility = 'public' AND status = 'published';

DROP TRIGGER IF EXISTS trg_journal_entries_updated_at ON public.journal_entries;
CREATE TRIGGER trg_journal_entries_updated_at
  BEFORE UPDATE ON public.journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.prevent_journal_ownership_transfer()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Journal ownership cannot be transferred.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_journal_prevent_ownership_transfer ON public.journal_entries;
CREATE TRIGGER trg_journal_prevent_ownership_transfer
  BEFORE UPDATE ON public.journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.prevent_journal_ownership_transfer();

-- Helper function to check whether a journal entry is publicly published
CREATE OR REPLACE FUNCTION public.is_public_published_journal(p_entry_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.journal_entries je
    WHERE je.id = p_entry_id
      AND je.status = 'published'
      AND je.visibility = 'public'
  );
$$;

-- RLS on journal_entries
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view accessible journal entries" ON public.journal_entries;
CREATE POLICY "Users can view accessible journal entries"
  ON public.journal_entries FOR SELECT
  TO authenticated, anon
  USING (
    auth.uid() = user_id
    OR (
      status = 'published'
      AND (
        visibility = 'public'
        OR (
          visibility = 'trip_members'
          AND trip_id IS NOT NULL
          AND auth.uid() IS NOT NULL
          AND public.is_trip_member(trip_id, auth.uid())
        )
      )
    )
  );

DROP POLICY IF EXISTS "Users can create their own journal entries" ON public.journal_entries;
CREATE POLICY "Users can create their own journal entries"
  ON public.journal_entries FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND (trip_id IS NULL OR public.is_trip_member(trip_id, auth.uid()))
  );

DROP POLICY IF EXISTS "Only owners can update their own journal entries" ON public.journal_entries;
CREATE POLICY "Only owners can update their own journal entries"
  ON public.journal_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND (trip_id IS NULL OR public.is_trip_member(trip_id, auth.uid()))
  );

DROP POLICY IF EXISTS "Only owners can delete their own journal entries" ON public.journal_entries;
CREATE POLICY "Only owners can delete their own journal entries"
  ON public.journal_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 2. Extend travel_photos for journal association, storage_path, alt_text & ordering
-- ----------------------------------------------------------------------------
ALTER TABLE public.travel_photos
  ALTER COLUMN trip_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS journal_entry_id UUID REFERENCES public.journal_entries(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS storage_path TEXT,
  ADD COLUMN IF NOT EXISTS alt_text TEXT,
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0;

UPDATE public.travel_photos
SET storage_path = image_url
WHERE storage_path IS NULL AND image_url IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_travel_photos_journal_entry
  ON public.travel_photos (journal_entry_id, display_order);

-- Update travel_photos RLS policies
DROP POLICY IF EXISTS "Trip members can view travel photos" ON public.travel_photos;
CREATE POLICY "Authorized users can view travel photos"
  ON public.travel_photos FOR SELECT
  TO authenticated, anon
  USING (
    auth.uid() = user_id
    OR (trip_id IS NOT NULL AND auth.uid() IS NOT NULL AND public.is_trip_member(trip_id, auth.uid()))
    OR (journal_entry_id IS NOT NULL AND public.is_public_published_journal(journal_entry_id))
  );

DROP POLICY IF EXISTS "Trip editors and owners can upload travel photos" ON public.travel_photos;
CREATE POLICY "Users can upload travel photos for own or editable trips"
  ON public.travel_photos FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND (trip_id IS NULL OR public.can_edit_trip(trip_id, auth.uid()))
    AND (
      journal_entry_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.journal_entries je
        WHERE je.id = journal_entry_id AND je.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Owners can update their own travel photo metadata" ON public.travel_photos;
CREATE POLICY "Owners can update their own travel photo metadata"
  ON public.travel_photos FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Photo uploader or trip owner can delete travel photos" ON public.travel_photos;
CREATE POLICY "Photo uploader can delete their own travel photos"
  ON public.travel_photos FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Scoped storage policy for travel-photos bucket:
-- Private by default; additionally permits reading objects explicitly attached to a public published journal entry.
DROP POLICY IF EXISTS "Users can view travel photo objects for accessible trips" ON storage.objects;
CREATE POLICY "Authorized access to travel photo storage objects"
  ON storage.objects FOR SELECT
  TO authenticated, anon
  USING (
    bucket_id = 'travel-photos'
    AND (
      (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
      OR (
        auth.uid() IS NOT NULL
        AND (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
        AND public.is_trip_member(((storage.foldername(name))[2])::uuid, auth.uid())
      )
      OR EXISTS (
        SELECT 1
        FROM public.travel_photos tp
        JOIN public.journal_entries je ON je.id = tp.journal_entry_id
        WHERE tp.storage_path = name
          AND je.status = 'published'
          AND je.visibility = 'public'
      )
    )
  );

-- ----------------------------------------------------------------------------
-- 3. Extend reviews with optional title, visit_date & ownership lock
-- ----------------------------------------------------------------------------
ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS title TEXT,
  ADD COLUMN IF NOT EXISTS visit_date DATE;

CREATE OR REPLACE FUNCTION public.prevent_review_reassignment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Review ownership cannot be reassigned.';
  END IF;
  IF NEW.destination_id IS DISTINCT FROM OLD.destination_id THEN
    RAISE EXCEPTION 'Review destination cannot be changed.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reviews_prevent_reassignment ON public.reviews;
CREATE TRIGGER trg_reviews_prevent_reassignment
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.prevent_review_reassignment();

