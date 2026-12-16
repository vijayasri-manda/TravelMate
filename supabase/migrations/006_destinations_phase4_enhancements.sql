-- ============================================================================
-- TravelMate Phase 4 — Migration 006: Destination Categories, Attractions,
-- Travel Styles, Search Indexes & Aggregated Popularity View
-- ============================================================================

-- 1. Expand allowed destination categories while keeping all Phase 2 values
ALTER TABLE public.destinations
  DROP CONSTRAINT IF EXISTS destinations_category_chk;

ALTER TABLE public.destinations
  ADD CONSTRAINT destinations_category_chk CHECK (
    category IN (
      'Beaches',
      'Mountains',
      'Hill stations',
      'Historical places',
      'Religious destinations',
      'Adventure destinations',
      'Wildlife',
      'Waterfalls',
      'Cities',
      'International destinations'
    )
  );

-- 2. Add database-backed attractions & travel style tags (additive)
ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS attractions TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS travel_styles TEXT[] NOT NULL DEFAULT '{}';

-- 3. Optimize search & filtering indexes
CREATE INDEX IF NOT EXISTS idx_destinations_state_city
  ON public.destinations (state, city);

CREATE INDEX IF NOT EXISTS idx_destinations_rating
  ON public.destinations (average_rating DESC);

CREATE INDEX IF NOT EXISTS idx_destinations_travel_styles
  ON public.destinations USING GIN (travel_styles);

-- 4. Public aggregated popularity view (exposes ONLY counts, never user PII)
-- Popularity formula:
--   popularity_score = ROUND((average_rating * 2.0)::numeric + favorites_count + reviews_count, 2)
CREATE OR REPLACE VIEW public.destinations_with_stats AS
SELECT
  d.id,
  d.name,
  d.country,
  d.state,
  d.city,
  d.description,
  d.category,
  d.image_url,
  d.latitude,
  d.longitude,
  d.estimated_daily_budget,
  d.best_time_to_visit,
  d.average_rating,
  d.is_featured,
  d.attractions,
  d.travel_styles,
  d.created_at,
  d.updated_at,
  COALESCE(fav.favorites_count, 0)::integer AS favorites_count,
  COALESCE(rev.reviews_count, 0)::integer AS reviews_count,
  ROUND(
    (d.average_rating * 2.0)::numeric
    + COALESCE(fav.favorites_count, 0)
    + COALESCE(rev.reviews_count, 0),
    2
  ) AS popularity_score
FROM public.destinations d
LEFT JOIN (
  SELECT destination_id, COUNT(*)::integer AS favorites_count
  FROM public.favorites
  GROUP BY destination_id
) fav ON fav.destination_id = d.id
LEFT JOIN (
  SELECT destination_id, COUNT(*)::integer AS reviews_count
  FROM public.reviews
  GROUP BY destination_id
) rev ON rev.destination_id = d.id;

GRANT SELECT ON public.destinations_with_stats TO anon, authenticated;

