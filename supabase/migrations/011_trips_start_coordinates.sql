-- ============================================================================
-- TravelMate Phase 8 — Migration 011: Optional Trip Starting Coordinates
-- ============================================================================
-- Stores verified user-selected starting location coordinates when available.

ALTER TABLE public.trips
  ADD COLUMN IF NOT EXISTS start_latitude NUMERIC(9, 6),
  ADD COLUMN IF NOT EXISTS start_longitude NUMERIC(9, 6);

ALTER TABLE public.trips
  DROP CONSTRAINT IF EXISTS trips_start_lat_chk,
  DROP CONSTRAINT IF EXISTS trips_start_lng_chk;

ALTER TABLE public.trips
  ADD CONSTRAINT trips_start_lat_chk
    CHECK (start_latitude IS NULL OR start_latitude BETWEEN -90 AND 90),
  ADD CONSTRAINT trips_start_lng_chk
    CHECK (start_longitude IS NULL OR start_longitude BETWEEN -180 AND 180);

