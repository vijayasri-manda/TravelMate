# TravelMate Supabase Migrations (Phase 2)

Run the SQL scripts inside `supabase/migrations/` in exact numerical order in your Supabase project's **SQL Editor** (or via Supabase CLI `supabase db push`):

1. `001_initial_schema.sql` — Creates all 9 normalized tables (`profiles`, `destinations`, `trips`, `trip_members`, `itineraries`, `expenses`, `favorites`, `reviews`, `travel_photos`), constraints, and indexes.
2. `002_triggers_and_functions.sql` — Adds `set_updated_at()` triggers, auto-profile provisioning on signup (`on_auth_user_created`), auto-owner membership on trip creation (`on_trip_created_add_owner`), `average_rating` sync on `reviews`, and `SECURITY DEFINER` RLS helper functions (`is_trip_owner`, `is_trip_member`, `can_edit_trip`).
3. `003_rls_and_storage.sql` — Enables Row Level Security on all 9 tables, applies private/group/public policies, and provisions `avatars`, `travel-photos`, and `receipts` storage buckets with folder-scoped policies.
4. `004_seed_destinations.sql` — Inserts 10 curated starter destinations across all 8 categories using real OpenStreetMap WGS84 coordinates.
5. `005_profile_preferences_and_auth_trigger.sql` — Extends `profiles` with `country`, `preferred_travel_style`, and `preferred_destinations`, updates `handle_new_user()` to copy `username`, and adds `is_username_available()` RPC.
6. `006_destinations_phase4_enhancements.sql` — Adds `Waterfalls` and `Cities` categories, `attractions` and `travel_styles` columns, search/GIN indexes, and `destinations_with_stats` aggregated popularity view.
7. `007_seed_more_destinations.sql` — Enriches existing seed destinations and adds 15 additional Indian and international destinations with real OpenStreetMap coordinates.
8. `008_trips_phase5_rls_and_members.sql` — Locks trip ownership (`prevent_trip_ownership_transfer` trigger + owner-only `trips` UPDATE RLS), prevents member privilege escalation, and adds `add_trip_member_by_identifier()` RPC.
9. `009_itineraries_phase6_enhancements.sql` — Adds `category` (10 activity categories) and `is_manual_order` to `itineraries`, plus `reorder_itinerary_activities()` atomic RPC.
10. `010_expenses_phase7_enhancements.sql` — Expands `expenses` categories (9 Phase 7 categories + backwards-compatible Phase 2 labels), locks `user_id`/`trip_id` against reassignment, and lets trip owners purge trip receipts.
11. `011_trips_start_coordinates.sql` — Adds optional nullable `start_latitude` and `start_longitude` (`CHECK` range-validated) to `trips`.
12. `012_journal_photos_reviews_phase9.sql` — Adds `journal_entries` with private/trip_members/public visibility RLS, extends `travel_photos` (`journal_entry_id`, `storage_path`, `alt_text`, `display_order`) with scoped public-journal photo access, and adds optional `title` & `visit_date` + ownership lock to `reviews`.
13. `013_security_hardening_phase10.sql` — Revokes anonymous `SELECT` on sensitive `profiles` columns (`email`, `phone`, `bio`, `country`, preferences) while preserving safe public display columns (`id`, `full_name`, `username`, `avatar_url`), locks `search_path = public` on trigger functions, and adds composite query indexes on `expenses`, `itineraries`, and `reviews`.
14. `014_table_and_function_grants.sql` — Grants explicit `USAGE`, table/view `SELECT`/`INSERT`/`UPDATE`/`DELETE`, and helper-function `EXECUTE` privileges to `anon` and `authenticated` roles (governed by RLS) and reloads PostgREST schema cache.
15. `015_rls_owner_shortcuts_and_backfill.sql` — Backfills any missing `profiles` rows for pre-migration auth users, short-circuits `auth.uid() = user_id` in `trips`/`trip_members` SELECT policies, adds UUID regex validation on the `receipts` storage bucket policy, and re-asserts role grants + schema reload.

