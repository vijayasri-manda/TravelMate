# Deployment Guide (Supabase + Vercel + GitHub Actions)

## 1. Supabase Setup

1. Create a Supabase project and link it locally:
   ```powershell
   npx -y supabase login
   npx -y supabase link --project-ref <your-project-ref>
   ```
2. Push all SQL migrations (`001` through `015`):
   ```powershell
   npx -y supabase db push --remote
   ```
3. Configure **Authentication -> URL Configuration**:
   - **Site URL**: Your production URL (e.g. `https://travelmate.vercel.app`)
   - **Redirect URLs**:
     - `https://travelmate.vercel.app/verify-email`
     - `https://travelmate.vercel.app/reset-password`
     - `https://travelmate.vercel.app/dashboard`
     - `http://localhost:5173/verify-email` *(local development)*
     - `http://localhost:5173/reset-password` *(local development)*

## 2. Vercel Frontend Deployment

`vercel.json` is pre-configured for Vite SPA routing (`/(.*) -> /index.html`) and strict HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

1. Import the GitHub repository in **Vercel** (`vercel.json` at repo root already sets `installCommand: npm --prefix frontend ci`, `buildCommand: npm --prefix frontend run build`, and `outputDirectory: frontend/dist`).
2. Add client-safe environment variables under **Project Settings -> Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` *(accepts legacy anon JWT or `sb_publishable_...`)*
   - `VITE_ROUTING_PROVIDER` (`none` | `openrouteservice` | `osrm`)
   - Optional: `VITE_ORS_API_KEY`, `VITE_ROUTING_BASE_URL`
3. **Never** add `SUPABASE_SERVICE_ROLE_KEY` or `sb_secret_...` to Vercel frontend variables.
4. Trigger deployment and verify direct navigation to `/explore`, `/explore/map`, `/destinations/:id`, and `/login`.

## 3. Continuous Integration (`.github/workflows/ci.yml`)

Every push and pull request to `main` automatically runs inside `frontend/`:
1. `npm ci`
2. `npm run lint`
3. `npx tsc -b`
4. `npm test`
5. `npm run build`

