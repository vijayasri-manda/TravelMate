# TravelMate System Architecture

TravelMate follows a layered modular React + TypeScript architecture backed directly by Supabase (PostgreSQL, Auth, Storage, and Row Level Security).

## Data & Control Flow

```text
Pages (frontend/src/pages/)
  └─> Domain Hooks / TanStack Query (frontend/src/hooks/, frontend/src/contexts/)
        └─> Service Modules (frontend/src/services/)
              └─> Supabase Client (frontend/src/integrations/supabase/client.ts)
                    └─> Supabase Backend (supabase/: PostgreSQL RLS + Triggers + RPCs + Storage)
```

## Layer Responsibilities

- **UI Primitives (`frontend/src/components/ui/`)**: Accessible Tailwind + Radix-slot buttons, cards, badges, and inputs.
- **Feature Components (`frontend/src/components/*`)**: Domain-focused UI modules (`auth`, `budget`, `destinations`, `expenses`, `gallery`, `itinerary`, `journal`, `maps`, `profile`, `reviews`, `routes`, `trips`).
- **Pages (`frontend/src/pages/`)**: Route views composed from feature components and hooks. Heavy visualization/map/editor routes are code-split via `React.lazy` in `frontend/src/routes/AppRoutes.tsx`.
- **Services (`frontend/src/services/`)**: All Supabase database, RPC, storage, Overpass, Nominatim, and routing HTTP operations live exclusively inside typed service modules—never directly inside UI components.
- **Validation (`frontend/src/schemas/`)**: Shared Zod v4 schemas enforce client-side form validation mirroring PostgreSQL `CHECK` and length constraints.
- **Utilities (`frontend/src/utils/`)**: Pure helpers for integer minor-unit currency math (`currencyHelpers.ts`), trip status derivation (`tripStatus.ts`), XSS-safe Markdown AST parsing (`journalHelpers.ts`), magic-byte image checks (`imageValidation.ts`), SEO metadata (`seoMeta.ts`), and redacted telemetry (`errorMonitoring.ts`).

## Bundle Splitting (`frontend/vite.config.ts`)

Production builds split vendor chunks cleanly (`vendor-react`, `vendor-query`, `vendor-supabase`, `vendor-forms`, `vendor-charts`, `vendor-maps`, `vendor-dnd`) so heavy libraries like `recharts` and `leaflet` only load when visiting budget or map routes.

