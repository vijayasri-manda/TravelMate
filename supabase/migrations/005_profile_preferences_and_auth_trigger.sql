-- ============================================================================
-- TravelMate Phase 3 — Migration 005: Profile Preferences & Auth Trigger Update
-- ============================================================================
-- Additive migration preserving all Phase 2 tables and constraints.

-- 1. Extend profiles with travel preference & location fields
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS country TEXT,
  ADD COLUMN IF NOT EXISTS preferred_travel_style TEXT,
  ADD COLUMN IF NOT EXISTS preferred_destinations TEXT[] NOT NULL DEFAULT '{}';

-- 2. Update handle_new_user() to store username & metadata on registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_username TEXT;
BEGIN
  v_username := NULLIF(trim(NEW.raw_user_meta_data ->> 'username'), '');

  INSERT INTO public.profiles (
    id,
    full_name,
    username,
    email,
    avatar_url,
    country,
    preferred_travel_style
  )
  VALUES (
    NEW.id,
    COALESCE(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    v_username,
    COALESCE(NEW.email, ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'avatar_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'country'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'preferred_travel_style'), '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- 3. Safe RPC for checking username availability without exposing profile PII
CREATE OR REPLACE FUNCTION public.is_username_available(p_username TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE lower(username) = lower(trim(p_username))
  );
$$;

REVOKE ALL ON FUNCTION public.is_username_available(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_username_available(TEXT) TO anon, authenticated;

