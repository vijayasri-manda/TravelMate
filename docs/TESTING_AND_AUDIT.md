# Testing & Release Audit Summary

## Automated Test Suite (Vitest + React Testing Library)

Run all unit, Zod schema, component, and route-guard tests locally:

```powershell
npm test
```

Test files in `frontend/src/test/`:
- `App.test.tsx`: App shell, navigation links, theme switcher, mobile drawer, `/explore`, 404 route.
- `databaseSchemas.test.ts`: Supabase client configuration checks & database Zod validation rules.
- `authPhase3.test.tsx`: Auth validation, password strength, error mapping, protected routes, profile UI.
- `destinationsPhase4.test.tsx`: Explore filters, destination cards, favourite toggles, empty/error states.
- `tripsPhase5.test.tsx`: Trip status derivation, trip creation schemas, My Trips dashboard & route protection.
- `itineraryPhase6.test.tsx`: Day generation, schedule conflict detection, cost math, reordering & viewer permissions.
- `budgetPhase7.test.tsx`: Integer minor-unit currency calculations, budget alert levels, expense analytics, receipt checks.
- `mapsPhase8.test.tsx`: Coordinate bounds, Haversine math, clustering, privacy-first geolocation, route summaries.
- `journalPhase9.test.tsx`: XSS Markdown sanitization, magic-byte image checks, visibility rules, rating breakdown, owner-only review controls.
- `productionPhase10.test.tsx`: `ErrorBoundary`, telemetry redaction, env diagnostics, SEO `noindex` rules, skip link, live Dashboard.

All tests run against `.env.test` so local `.env` credentials are never touched during automated test runs.

## Verification Pipeline

```powershell
npm run lint
npx tsc -b
npm test
npm run build
```

## Manual Staging / Production E2E Checklist

Because live remote database credentials and browser Playwright runners are external to offline unit tests, verify the following after deploying to Supabase + Vercel:
1. Sign up -> receive verification email -> confirm redirect to `/verify-email` -> sign in.
2. Explore destinations, search, filter, and toggle favourites.
3. Create trip -> add itinerary activities -> drag/reorder -> print view.
4. Log multi-category expenses -> upload receipt -> preview signed URL.
5. View Explore Map & Trip Map -> test optional `Locate Me` and nearby attractions.
6. Create journal draft -> attach photo -> publish -> test public share link in incognito (confirm private trip details are hidden).
7. Submit/edit/delete a destination review and verify two-user RLS isolation.

