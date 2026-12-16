-- ============================================================================
-- TravelMate Phase 2 — Migration 003: Row Level Security & Storage Policies
-- ============================================================================

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_photos ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- profiles policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Profiles are readable by authenticated users" ON public.profiles;
CREATE POLICY "Profiles are readable by authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- destinations policies (Public catalog; managed via SQL/service migrations)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Destinations are publicly viewable" ON public.destinations;
CREATE POLICY "Destinations are publicly viewable"
  ON public.destinations FOR SELECT
  TO authenticated, anon
  USING (true);

-- ----------------------------------------------------------------------------
-- trips policies (Private to owner and trip_members)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own or shared trips" ON public.trips;
CREATE POLICY "Users can view own or shared trips"
  ON public.trips FOR SELECT
  TO authenticated
  USING (public.is_trip_member(id, auth.uid()));

DROP POLICY IF EXISTS "Users can create their own trips" ON public.trips;
CREATE POLICY "Users can create their own trips"
  ON public.trips FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Owners and editors can update trips" ON public.trips;
CREATE POLICY "Owners and editors can update trips"
  ON public.trips FOR UPDATE
  TO authenticated
  USING (public.can_edit_trip(id, auth.uid()))
  WITH CHECK (public.can_edit_trip(id, auth.uid()));

DROP POLICY IF EXISTS "Only trip owners can delete trips" ON public.trips;
CREATE POLICY "Only trip owners can delete trips"
  ON public.trips FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- trip_members policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Trip participants can view members" ON public.trip_members;
CREATE POLICY "Trip participants can view members"
  ON public.trip_members FOR SELECT
  TO authenticated
  USING (public.is_trip_member(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Trip owners can add members" ON public.trip_members;
CREATE POLICY "Trip owners can add members"
  ON public.trip_members FOR INSERT
  TO authenticated
  WITH CHECK (public.is_trip_owner(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Trip owners can update member roles" ON public.trip_members;
CREATE POLICY "Trip owners can update member roles"
  ON public.trip_members FOR UPDATE
  TO authenticated
  USING (public.is_trip_owner(trip_id, auth.uid()))
  WITH CHECK (public.is_trip_owner(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Trip owners or self can remove membership" ON public.trip_members;
CREATE POLICY "Trip owners or self can remove membership"
  ON public.trip_members FOR DELETE
  TO authenticated
  USING (
    public.is_trip_owner(trip_id, auth.uid())
    OR (auth.uid() = user_id AND role <> 'owner')
  );

-- ----------------------------------------------------------------------------
-- itineraries policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Trip members can view itineraries" ON public.itineraries;
CREATE POLICY "Trip members can view itineraries"
  ON public.itineraries FOR SELECT
  TO authenticated
  USING (public.is_trip_member(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Owners and editors can create itinerary items" ON public.itineraries;
CREATE POLICY "Owners and editors can create itinerary items"
  ON public.itineraries FOR INSERT
  TO authenticated
  WITH CHECK (public.can_edit_trip(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Owners and editors can update itinerary items" ON public.itineraries;
CREATE POLICY "Owners and editors can update itinerary items"
  ON public.itineraries FOR UPDATE
  TO authenticated
  USING (public.can_edit_trip(trip_id, auth.uid()))
  WITH CHECK (public.can_edit_trip(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Owners and editors can delete itinerary items" ON public.itineraries;
CREATE POLICY "Owners and editors can delete itinerary items"
  ON public.itineraries FOR DELETE
  TO authenticated
  USING (public.can_edit_trip(trip_id, auth.uid()));

-- ----------------------------------------------------------------------------
-- expenses policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Trip members can view expenses" ON public.expenses;
CREATE POLICY "Trip members can view expenses"
  ON public.expenses FOR SELECT
  TO authenticated
  USING (public.is_trip_member(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Owners and editors can add expenses" ON public.expenses;
CREATE POLICY "Owners and editors can add expenses"
  ON public.expenses FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND public.can_edit_trip(trip_id, auth.uid())
  );

DROP POLICY IF EXISTS "Expense author or trip owner can update expenses" ON public.expenses;
CREATE POLICY "Expense author or trip owner can update expenses"
  ON public.expenses FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_trip_owner(trip_id, auth.uid())
  )
  WITH CHECK (
    auth.uid() = user_id
    OR public.is_trip_owner(trip_id, auth.uid())
  );

DROP POLICY IF EXISTS "Expense author or trip owner can delete expenses" ON public.expenses;
CREATE POLICY "Expense author or trip owner can delete expenses"
  ON public.expenses FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_trip_owner(trip_id, auth.uid())
  );

-- ----------------------------------------------------------------------------
-- favorites policies (Strictly private to the owner)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view their own favorites" ON public.favorites;
CREATE POLICY "Users can view their own favorites"
  ON public.favorites FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add their own favorites" ON public.favorites;
CREATE POLICY "Users can add their own favorites"
  ON public.favorites FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove their own favorites" ON public.favorites;
CREATE POLICY "Users can remove their own favorites"
  ON public.favorites FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- reviews policies (Public read; single-owner write)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Reviews are publicly readable" ON public.reviews;
CREATE POLICY "Reviews are publicly readable"
  ON public.reviews FOR SELECT
  TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can write their own reviews" ON public.reviews;
CREATE POLICY "Authenticated users can write their own reviews"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own reviews" ON public.reviews;
CREATE POLICY "Users can update their own reviews"
  ON public.reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own reviews" ON public.reviews;
CREATE POLICY "Users can delete their own reviews"
  ON public.reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- travel_photos policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Trip members can view travel photos" ON public.travel_photos;
CREATE POLICY "Trip members can view travel photos"
  ON public.travel_photos FOR SELECT
  TO authenticated
  USING (public.is_trip_member(trip_id, auth.uid()));

DROP POLICY IF EXISTS "Trip editors and owners can upload travel photos" ON public.travel_photos;
CREATE POLICY "Trip editors and owners can upload travel photos"
  ON public.travel_photos FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND public.can_edit_trip(trip_id, auth.uid())
  );

DROP POLICY IF EXISTS "Photo uploader or trip owner can delete travel photos" ON public.travel_photos;
CREATE POLICY "Photo uploader or trip owner can delete travel photos"
  ON public.travel_photos FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_trip_owner(trip_id, auth.uid())
  );

-- ----------------------------------------------------------------------------
-- Supabase Storage Buckets & Object Policies
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('travel-photos', 'travel-photos', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('receipts', 'receipts', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Avatars bucket: users upload/update/delete inside their own folder `<user_id>/*`
DROP POLICY IF EXISTS "Avatar images are publicly readable" ON storage.objects;
CREATE POLICY "Avatar images are publicly readable"
  ON storage.objects FOR SELECT
  TO authenticated, anon
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Travel photos bucket: stored under `<user_id>/<trip_id>/<filename>`
DROP POLICY IF EXISTS "Users can view travel photo objects for accessible trips" ON storage.objects;
CREATE POLICY "Users can view travel photo objects for accessible trips"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'travel-photos'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_trip_member(((storage.foldername(name))[2])::uuid, auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can upload travel photo objects to their folder" ON storage.objects;
CREATE POLICY "Users can upload travel photo objects to their folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'travel-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete their own travel photo objects" ON storage.objects;
CREATE POLICY "Users can delete their own travel photo objects"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'travel-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Receipts bucket: stored under `<user_id>/<trip_id>/<filename>`
DROP POLICY IF EXISTS "Users can view receipts for accessible trips" ON storage.objects;
CREATE POLICY "Users can view receipts for accessible trips"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'receipts'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_trip_member(((storage.foldername(name))[2])::uuid, auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can upload their own receipts" ON storage.objects;
CREATE POLICY "Users can upload their own receipts"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'receipts'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete their own receipts" ON storage.objects;
CREATE POLICY "Users can delete their own receipts"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'receipts'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

