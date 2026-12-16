-- ============================================================================
-- TravelMate Phase 2 — Migration 001: Initial Relational Schema & Constraints
-- ============================================================================
-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL DEFAULT '',
  username    TEXT UNIQUE,
  email       TEXT NOT NULL,
  avatar_url  TEXT,
  bio         TEXT,
  phone       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT profiles_username_length_chk
    CHECK (username IS NULL OR char_length(trim(username)) >= 3)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower
  ON public.profiles (lower(username))
  WHERE username IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_email
  ON public.profiles (lower(email));

-- ----------------------------------------------------------------------------
-- 2. destinations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.destinations (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    TEXT NOT NULL,
  country                 TEXT NOT NULL,
  state                   TEXT NOT NULL DEFAULT '',
  city                    TEXT NOT NULL DEFAULT '',
  description             TEXT NOT NULL,
  category                TEXT NOT NULL,
  image_url               TEXT NOT NULL,
  latitude                NUMERIC(9, 6) NOT NULL,
  longitude               NUMERIC(9, 6) NOT NULL,
  estimated_daily_budget  NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  best_time_to_visit      TEXT NOT NULL DEFAULT 'Year-round',
  average_rating          NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
  is_featured             BOOLEAN NOT NULL DEFAULT false,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT destinations_category_chk CHECK (
    category IN (
      'Beaches',
      'Mountains',
      'Historical places',
      'Religious destinations',
      'Adventure destinations',
      'Wildlife',
      'Hill stations',
      'International destinations'
    )
  ),
  CONSTRAINT destinations_lat_chk CHECK (latitude BETWEEN -90 AND 90),
  CONSTRAINT destinations_lng_chk CHECK (longitude BETWEEN -180 AND 180),
  CONSTRAINT destinations_budget_chk CHECK (estimated_daily_budget >= 0),
  CONSTRAINT destinations_rating_chk CHECK (average_rating BETWEEN 0 AND 5),
  CONSTRAINT destinations_name_country_unique UNIQUE (name, country)
);

CREATE INDEX IF NOT EXISTS idx_destinations_category ON public.destinations (category);
CREATE INDEX IF NOT EXISTS idx_destinations_country ON public.destinations (country);
CREATE INDEX IF NOT EXISTS idx_destinations_featured ON public.destinations (is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_destinations_budget ON public.destinations (estimated_daily_budget);

-- ----------------------------------------------------------------------------
-- 3. trips
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.trips (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  destination_id        UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  trip_name             TEXT NOT NULL,
  starting_location     TEXT NOT NULL,
  start_date            DATE NOT NULL,
  end_date              DATE NOT NULL,
  number_of_travellers  INTEGER NOT NULL DEFAULT 1,
  estimated_budget      NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  currency              TEXT NOT NULL DEFAULT 'USD',
  travel_preferences    JSONB NOT NULL DEFAULT '{}'::jsonb,
  description           TEXT,
  status                TEXT NOT NULL DEFAULT 'planned',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT trips_dates_chk CHECK (end_date >= start_date),
  CONSTRAINT trips_travellers_chk CHECK (number_of_travellers >= 1),
  CONSTRAINT trips_budget_chk CHECK (estimated_budget >= 0),
  CONSTRAINT trips_currency_chk CHECK (char_length(currency) = 3),
  CONSTRAINT trips_status_chk CHECK (
    status IN ('planned', 'upcoming', 'ongoing', 'completed', 'cancelled')
  )
);

CREATE INDEX IF NOT EXISTS idx_trips_user_id ON public.trips (user_id);
CREATE INDEX IF NOT EXISTS idx_trips_destination_id ON public.trips (destination_id);
CREATE INDEX IF NOT EXISTS idx_trips_dates ON public.trips (user_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_trips_status ON public.trips (status);

-- ----------------------------------------------------------------------------
-- 4. trip_members (Collaborative group trips)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.trip_members (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id    UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role       TEXT NOT NULL DEFAULT 'viewer',
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT trip_members_unique UNIQUE (trip_id, user_id),
  CONSTRAINT trip_members_role_chk CHECK (role IN ('owner', 'editor', 'viewer'))
);

CREATE INDEX IF NOT EXISTS idx_trip_members_user_id ON public.trip_members (user_id);
CREATE INDEX IF NOT EXISTS idx_trip_members_trip_id ON public.trip_members (trip_id);

-- ----------------------------------------------------------------------------
-- 5. itineraries (Day-wise schedule items)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.itineraries (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id               UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  destination_id        UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  activity_name         TEXT NOT NULL,
  activity_description  TEXT,
  activity_date         DATE NOT NULL,
  start_time            TIME,
  end_time              TIME,
  location_name         TEXT,
  latitude              NUMERIC(9, 6),
  longitude             NUMERIC(9, 6),
  estimated_cost        NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  display_order         INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT itineraries_lat_chk CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CONSTRAINT itineraries_lng_chk CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
  CONSTRAINT itineraries_cost_chk CHECK (estimated_cost >= 0),
  CONSTRAINT itineraries_order_chk CHECK (display_order >= 0),
  CONSTRAINT itineraries_time_chk CHECK (
    end_time IS NULL OR start_time IS NULL OR end_time >= start_time
  )
);

CREATE INDEX IF NOT EXISTS idx_itineraries_trip_date_order
  ON public.itineraries (trip_id, activity_date, display_order);

-- ----------------------------------------------------------------------------
-- 6. expenses
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.expenses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id       UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category      TEXT NOT NULL,
  amount        NUMERIC(12, 2) NOT NULL,
  currency      TEXT NOT NULL DEFAULT 'USD',
  description   TEXT,
  expense_date  DATE NOT NULL,
  receipt_url   TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT expenses_category_chk CHECK (
    category IN (
      'Transportation',
      'Accommodation',
      'Food',
      'Shopping',
      'Activities',
      'Tickets',
      'Miscellaneous'
    )
  ),
  CONSTRAINT expenses_amount_chk CHECK (amount > 0),
  CONSTRAINT expenses_currency_chk CHECK (char_length(currency) = 3)
);

CREATE INDEX IF NOT EXISTS idx_expenses_trip_date ON public.expenses (trip_id, expense_date);
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON public.expenses (user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON public.expenses (trip_id, category);

-- ----------------------------------------------------------------------------
-- 7. favorites
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.favorites (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  destination_id  UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT favorites_user_destination_unique UNIQUE (user_id, destination_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites (user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_destination_id ON public.favorites (destination_id);

-- ----------------------------------------------------------------------------
-- 8. reviews
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  destination_id  UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  rating          INTEGER NOT NULL,
  review_text     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT reviews_rating_chk CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT reviews_user_destination_unique UNIQUE (user_id, destination_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_destination_id ON public.reviews (destination_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews (user_id);

-- ----------------------------------------------------------------------------
-- 9. travel_photos
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.travel_photos (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id      UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  image_url    TEXT NOT NULL,
  caption      TEXT,
  uploaded_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_travel_photos_trip_id ON public.travel_photos (trip_id, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_travel_photos_user_id ON public.travel_photos (user_id);

