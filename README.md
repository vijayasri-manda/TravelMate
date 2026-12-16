# TravelMate — Smart Travel Planning & Management Platform

## 1. Project Overview

**TravelMate** is a full-stack travel planning and management web application built with **React, TypeScript, Vite, Tailwind CSS, Shadcn-style UI primitives, Leaflet + OpenStreetMap, Recharts**, and **Supabase (PostgreSQL, Authentication, Storage, and Row Level Security)**.

It centralizes destination discovery, collaborative trip creation, day-wise itinerary scheduling, multi-currency expense tracking, interactive geospatial route mapping, personal travel journals, private photo galleries, and verified destination reviews inside a single responsive workspace.

### Documentation Index
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Schema, RLS & Storage Security](docs/DATABASE_AND_SECURITY.md)
- [Deployment Guide (Supabase + Vercel + CI)](docs/DEPLOYMENT.md)
- [Testing & Release Audit](docs/TESTING_AND_AUDIT.md)
- [Supabase Migrations Index](supabase/README.md)

---

## 2. Problem Statement

Travellers typically scatter trip plans across spreadsheets, notes apps, map bookmarks, gallery folders, and expense trackers. TravelMate unifies every stage of a trip—from discovering destinations and calculating budgets to organizing daily timelines, sharing routes, and preserving memories—backed by strict database-level authorization.

---

## 3. Core Features Implemented

- **Authentication & User Profiles** (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/profile`, `/profile/edit`, `/settings`)
  - Supabase Auth email/password sign-up & sign-in, password strength checks, email verification enforcement, password recovery, authenticated email/password changes, and avatar uploads in Supabase Storage (`avatars` bucket).
- **Destination Discovery & Favourites** (`/explore`, `/destinations/:id`, `/favourites`)
  - Real-time debounced search across name, country, state, and city; 10 category tabs; server-side filtering by location, budget range, minimum rating, and travel styles; pagination; featured/popular/trending sections backed by `destinations_with_stats` SQL view; and optimistic favourites synced with PostgreSQL.
- **Smart Trip Planner & Collaboration** (`/my-trips`, `/trips/create`, `/trips/:id`, `/trips/:id/edit`)
  - Multi-section trip creation/editing, automatic date-based status calculation (`upcoming`, `ongoing`, `completed`) that respects explicit `cancelled` states, safe cancel vs. permanent delete workflows, and collaborative group memberships (`owner`, `editor`, `viewer`) via `add_trip_member_by_identifier` RPC.
- **Day-wise Itinerary Planner** (`/trips/:id/itinerary`, `/itinerary`)
  - Dynamic day generation from trip start/end dates, 10 activity categories, schedule overlap conflict detection, accessible drag-and-drop & keyboard reordering (`@dnd-kit`) persisted atomically via `reorder_itinerary_activities` RPC, planned cost summaries, and print-friendly itinerary view.
- **Travel Budget & Expense Tracker** (`/trips/:id/budget`, `/trips/:id/budget/add`, `/trips/:id/budget/expenses/:expenseId`, `/budget`)
  - Integer minor-unit currency calculations across 9 currencies (`INR`, `USD`, `EUR`, `GBP`, `AED`, `SGD`, `AUD`, `JPY`, `THB`) with strict multi-currency isolation, threshold alerts (Normal `<80%`, Warning `80%–99.9%`, Critical `>=100%`), Recharts analytics (Category Donut, Daily Spending, Budget vs. Planned vs. Actual), private receipt storage (`receipts` bucket + signed URLs), and CSV export.
- **Interactive Maps & Route Planning** (`/explore/map`, `/trips/:id/map`, `/trips/:id/itinerary/map`)
  - Leaflet + OpenStreetMap spatial clustering, destination & itinerary day markers, configurable routing abstraction (`openrouteservice` / `osrm` / `none` without fabricating road geometry), multi-stop route visualization, opt-in route optimization previews, Nominatim place geocoder, Overpass nearby attractions discovery, and opt-in browser geolocation (`Locate Me`).
- **Travel Journal, Photo Gallery & Reviews** (`/journal`, `/journal/create`, `/journal/:id`, `/journal/:id/edit`, `/journal/gallery`, `/destinations/:id/reviews`)
  - Safe Markdown editor & preview (`JournalPreview` without `dangerouslySetInnerHTML`), draft recovery, Year/Month Memory Timeline, private `travel-photos` Storage bucket with magic-byte + MIME + 10 MB checks and short-lived signed URLs, private/trip-members/public read-only journal visibility, and 1–5 star destination reviews with rating distribution breakdown.
- **Personalized Dashboard** (`/dashboard`)
  - Live summary KPIs (Total Trips, Upcoming/Ongoing, Completed, Saved Favourites, Stories & Photos), upcoming trip schedule shortcuts, and profile header.

---

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18.3, TypeScript 5.6, Vite 5.4, Tailwind CSS 3.4, Lucide React, Shadcn-style UI components |
| **State & Forms** | TanStack Query v5, React Router v6 (with `React.lazy` route splitting), React Hook Form, Zod v4 |
| **Visualization & Maps** | Recharts 2.15, Leaflet 1.9, React-Leaflet 4.2, OpenStreetMap tiles, `@dnd-kit` |
| **Backend & Storage** | Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security) |
| **Testing & Tooling** | Vitest 2.1, React Testing Library, jsdom, ESLint 9, GitHub Actions CI, Vercel SPA config |

---

## 5. System Architecture & Folder Structure

```text
.github/workflows/       # GitHub Actions CI (lint, typecheck, test, build)
docs/                    # Architecture, DB/RLS security, deployment & audit guides
public/                  # Favicon, robots.txt, sitemap.xml
src/
├── components/
│   ├── auth/            # ProtectedRoute, PublicOnlyRoute, Auth forms
│   ├── budget/          # BudgetAlert, BudgetProgressBar, BudgetSummaryCards
│   ├── common/          # ErrorBoundary, ConfirmDialog, EmptyState, ErrorState, ThemeToggle
│   ├── destinations/    # DestinationCard, filters, search, categories, MapDestinationList
│   ├── expenses/        # ExpenseForm, ExpenseList, Recharts analytics, ReceiptPreviewModal
│   ├── gallery/         # PhotoUpload, PhotoCard, PhotoGallery, PhotoLightbox
│   ├── itinerary/       # ActivityForm, ActivityTimeline, DayCard, ScheduleConflictWarning
│   ├── journal/         # JournalEditor, JournalPreview, JournalTimeline, JournalCard
│   ├── layout/          # AppLayout (with Skip Link & SEO sync), Navbar, Footer
│   ├── maps/            # LeafletMapContainer, ExploreDestinationsMap, TripMap, NearbyAttractions
│   ├── profile/         # ProfileCard, ProfileForm, AvatarUpload
│   ├── reviews/         # StarRating, RatingDistribution, ReviewForm, ReviewCard
│   ├── routes/          # RoutePanel, RouteSummary, PlaceGeocoderInput
│   ├── trips/           # TripForm, TripCard, TripList, TripMembersPanel
│   └── ui/              # Reusable Button, Card, Badge, Input primitives
├── contexts/            # AuthContext, ThemeContext
├── hooks/               # Domain React Query & state hooks
├── integrations/
│   └── supabase/        # Client-safe singleton Supabase browser client
├── pages/               # Route-level views
├── routes/              # AppRoutes with React.lazy code splitting & route guards
├── schemas/             # Zod schemas
├── services/            # Isolated Supabase / Overpass / Routing API modules
├── test/                # Vitest unit, schema, component & route tests
├── types/               # Strict TypeScript domain & Database definitions
└── utils/               # Financial, date, coordinate, XSS Markdown, telemetry, SEO helpers

supabase/
├── migrations/          # Version-controlled PostgreSQL migrations (001 through 015)
└── README.md            # Migration order and schema documentation
```

---

## 6. Database Schema Overview & ER Diagram

All data resides in Supabase PostgreSQL across 10 core tables (`profiles`, `destinations`, `trips`, `trip_members`, `itineraries`, `expenses`, `favorites`, `reviews`, `travel_photos`, `journal_entries`) plus the `destinations_with_stats` read view.

```mermaid
erDiagram
    profiles ||--o{ trips : "owns"
    profiles ||--o{ trip_members : "participates"
    profiles ||--o{ favorites : "saves"
    profiles ||--o{ reviews : "writes"
    profiles ||--o{ expenses : "logs"
    profiles ||--o{ travel_photos : "uploads"
    profiles ||--o{ journal_entries : "authors"

    destinations ||--o{ trips : "hosts"
    destinations ||--o{ itineraries : "referenced_by"
    destinations ||--o{ favorites : "saved_in"
    destinations ||--o{ reviews : "receives"
    destinations ||--o{ journal_entries : "featured_in"

    trips ||--o{ trip_members : "has"
    trips ||--o{ itineraries : "schedules"
    trips ||--o{ expenses : "tracks"
    trips ||--o{ travel_photos : "contains"
    trips ||--o{ journal_entries : "documented_by"

    journal_entries ||--o{ travel_photos : "attaches"
```

---

## 7. Security & Storage Access Model

- **Row Level Security (RLS)** is enabled on every application table:
  - `trips`, `itineraries`, `expenses`, `travel_photos`: accessible only to authorized trip participants (`is_trip_member` / `can_edit_trip` / `is_trip_owner`).
  - `trip_members`: only trip owners can add/update/remove members; `prevent_trip_ownership_transfer` trigger blocks ownership reassignment.
  - `journal_entries`: defaults to `private`; `trip_members` shares with collaborators; `public` exposes **only** explicitly published story content (`is_public_published_journal`), never exposing private trip budgets, receipts, or member lists.
  - `profiles`: migration `013_security_hardening_phase10.sql` restricts anonymous (`anon`) `SELECT` privileges strictly to `id`, `full_name`, `username`, and `avatar_url`, protecting `email`, `phone`, `bio`, and preferences.
- **Storage Buckets**:
  - `avatars`: user-folder-scoped writes (`auth.uid()`).
  - `receipts` & `travel-photos`: private buckets accessed via authenticated short-lived signed URLs (`createSignedUrls`); `travel-photos` allows read-only access for photos linked exclusively to `published` + `public` journal entries.
- **Frontend Safety**:
  - Never imports or bundles `SUPABASE_SERVICE_ROLE_KEY`.
  - Markdown rendering (`parseSafeMarkdownBlocks` + `sanitizeLinkHref`) renders React nodes directly—zero `dangerouslySetInnerHTML`.
  - Image uploads validate MIME types, 10 MB size ceiling, and binary file magic bytes (`verifyImageMagicBytes`).
  - `ErrorBoundary` & `sanitizeTelemetryMessage` redact email addresses and JWT tokens before logging.

---

## 8. Environment Variables

Copy `.env.example` to `.env` (never commit `.env` to Git):

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | Public Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Public Supabase client anon/publishable key (**never** service-role) |
| `VITE_ROUTING_PROVIDER` | Optional | `openrouteservice`, `osrm`, or `none` (default) |
| `VITE_ORS_API_KEY` | Conditional | OpenRouteService client key when `VITE_ROUTING_PROVIDER=openrouteservice` |
| `VITE_ROUTING_BASE_URL` | Conditional | Custom OSRM base URL when `VITE_ROUTING_PROVIDER=osrm` |
| `VITE_OSM_TILE_URL` | Optional | OpenStreetMap tile URL template |
| `VITE_GEOCODING_URL` | Optional | Nominatim geocoding endpoint |
| `VITE_OVERPASS_URL` | Optional | Overpass API endpoint for nearby attractions |

---

## 9. Installation, Supabase Setup & Commands

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Apply Supabase SQL Migrations**:
   Run `supabase/migrations/001` through `013` in numerical order inside the Supabase SQL Editor or via `supabase db push` (see [supabase/README.md](supabase/README.md)).
3. **Configure Supabase Auth Redirects**:
   In Supabase **Authentication -> URL Configuration**, set your production Site URL and add allowed redirect URLs (`/verify-email`, `/reset-password`, `/dashboard`).
4. **Local Development & Verification Commands**:
   ```bash
   npm run dev      # Start Vite dev server
   npm run lint     # Run ESLint across the codebase
   npx tsc -b       # Strict TypeScript build check
   npm test         # Run Vitest unit, schema, component & route suite
   npm run build    # Build production bundle into dist/
   npm run preview  # Preview production build locally
   ```

> **Windows Note:** `package.json` maps `rollup` to `@rollup/wasm-node` via `overrides` so Vite and Vitest run cleanly even on Windows environments restricting unsigned `.node` native addons.

---

## 10. Deployment (Vercel + Supabase)

1. Import the repository into **Vercel** (preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
2. Add the environment variables from `.env.example` into Vercel Project Settings -> Environment Variables (never add `service_role` keys).
3. `vercel.json` is pre-configured with SPA fallback rewrites (`/(.*) -> /index.html`) so direct visits to nested routes such as `/explore`, `/destinations/:id`, and `/journal/:id` resolve properly, along with security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
4. GitHub Actions CI (`.github/workflows/ci.yml`) enforces ESLint, TypeScript (`tsc -b`), Vitest, and Vite production build on every push/PR to `main`.

---

## 11. Known Limitations & Future Enhancements

- **Automated Testing Scope**: Automated checks cover Vitest unit, Zod schema, component, and route-guard tests in `jsdom` (`src/test/`). Live multi-user Supabase RLS integration tests and Playwright end-to-end browser runs require live staging Supabase credentials and a configured Playwright runtime.
- **Currency Exchange Conversion**: Multi-currency trips intentionally isolate currency totals rather than guessing exchange rates; integrating a verified FX rate API can enable unified portfolio totals later.
- **External Map/Routing Quotas**: Public OpenStreetMap Nominatim and Overpass APIs enforce community rate limits; high-traffic production deployments should configure dedicated/self-hosted geocoding, OSRM/ORS keys, and tile servers.
- **Error Telemetry Integration**: `reportClientError` currently provides sanitized client telemetry hooks ready to forward to an external APM such as Sentry if desired.
