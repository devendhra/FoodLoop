# FoodLoop

FoodLoop is a food waste redistribution platform. Restaurants, event organizers and individuals list surplus food, verified NGOs request it, and everyone can track the hand-over and see the impact.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP (landing only) · Recharts · React Leaflet · TanStack Query · React Hook Form + Zod · Sonner · MongoDB + Mongoose · Auth.js v5 (credentials, Google, GitHub).

## Setup

Requirements: Node 20+ and a MongoDB database (Atlas free tier works).

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run seed                 # optional demo data
npm run dev                  # http://localhost:3000
```

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string |
| `NEXTAUTH_SECRET` | yes | 16+ random characters (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | no | e.g. `http://localhost:3000` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | Google sign-in is enabled only when both are set |
| `GITHUB_ID` / `GITHUB_SECRET` | no | GitHub sign-in is enabled only when both are set |

Variables are validated with Zod (`src/lib/env.ts`) the first time the database is used, so `next build` does not need secrets but the server fails fast with a clear message if they are missing.

OAuth callback URLs: `http://localhost:3000/api/auth/callback/google` and `.../github`.

### Seed data

`npm run seed` wipes the collections and creates 1 admin, 3 donors, 4 NGOs (one pending verification), 30 donations and 20 requests across Chennai, Mumbai, Bengaluru and Delhi, with statuses spread over the last four weeks. Every seeded account uses the password `Password@123`:

| Role | Email |
| --- | --- |
| Admin | `admin@foodloop.dev` |
| Donors | `andhra@foodloop.dev`, `green@foodloop.dev`, `arjun@foodloop.dev` |
| NGOs | `hope@foodloop.dev`, `helpinghands@foodloop.dev`, `kitchen@foodloop.dev` (verified), `rotibank@foodloop.dev` (pending) |

### Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm run seed`

## Screenshots

No screenshots are committed yet. Run the app with the seed data and capture the pages below into `docs/screenshots/` if you want to embed them here: landing, login, donor dashboard, donate form, find food, donation details, request tracking, AI insights, impact.

## Features

- **Roles:** donor, NGO, admin. The proxy (`src/proxy.ts`) protects routes and redirects each role to its home (`/dashboard`, `/ngo/dashboard`, `/admin`).
- **Donate:** 3-step form (details, pickup, review) with image upload and a map pin picker.
- **Find food:** search, Near Me (`$near` geo query), type/category/expiry filters, favorites (stored in the browser), list/map toggle.
- **Requests:** NGO requests, donor accepts or declines, then accepted → picked up → completed. Only valid transitions are accepted by the server and every change creates a notification.
- **Tracking:** animated timeline, Leaflet map with pickup and delivery points and a straight-line ETA estimate.
- **Dashboards:** donor stats with growth, NGO stats with tabs and nearby food.
- **Impact (public):** totals computed from completed donations.
- **AI Insights (beta):** weekday moving-average surplus prediction. See below.
- **Admin:** users, donations and requests tables with search, sort, pagination, status override and NGO verification.

## Architecture

```
src/
  app/
    (marketing)/   landing + public impact page
    (auth)/        login, register
    (app)/         dashboard, donate, find-food, requests, insights, profile, ngo/dashboard, admin
    api/           route handlers (auth, donations, requests, stats, insights, notifications, profile, upload, admin)
    template.tsx   page transition wrapper
  proxy.ts         auth + role-based route protection
  components/      ui, layout, landing, dashboard, donation, maps, charts, admin, auth, insights, impact, profile
  lib/             db, env, auth(.config), api helpers, validators/*, request-transitions, stats, insights, impact, motion, constants
  models/          User, NGOProfile, Donation, Request, Notification
  hooks/           TanStack Query hooks, favorites, debounce
scripts/seed.ts
```

Key decisions:

- **Single repo, route handlers as the backend.** Every handler is wrapped in `handler()` (`src/lib/api.ts`), which connects to MongoDB, validates with Zod and returns the same `{ success, data, error }` shape with proper status codes. Write endpoints are rate-limited.
- **Auth split.** `auth.config.ts` is edge-safe (used by the proxy); `auth.ts` adds the database-backed credentials and OAuth providers.
- **Request lifecycle** lives in one table, `src/lib/request-transitions.ts`, shared by the API (validation, who may act) and the UI (which buttons to show). Updates use an atomic `findOneAndUpdate` on the expected current status so concurrent clicks cannot corrupt state.
- **Expiry** is handled lazily: `expireDonations()` marks unclaimed donations past `expiresAt` as `expired` before donations are read. To run it on a schedule instead, call it from a cron route.
- **Data fetching** uses TanStack Query with optimistic updates for request actions, requesting food, notifications and admin status changes.
- **Motion** variants are shared in `src/lib/motion.ts`; `MotionConfig reducedMotion="user"` plus a CSS media query respect `prefers-reduced-motion`. GSAP is used only on the landing page.

### Impact estimates

Impact numbers are **estimates**. Conversion constants live in `src/lib/constants.ts`:

- `KG_PER_MEAL = 0.4` (used when a donor does not enter a weight)
- `KG_CO2E_PER_KG_FOOD = 2.5`

### AI Insights (beta)

No machine learning is involved. For each weekday, the app averages the meals a donor listed on that weekday over the last 4 weeks (days without listings count as 0). Predicted next-weekend surplus is the Saturday average plus the Sunday average. Waste-reduction potential is the share of listed meals that expired unclaimed in the last 28 days. Recommendation text comes from fixed rules. Weekdays are grouped in IST (`INSIGHTS_TZ_OFFSET_MINUTES`).

## Known limitations

- **Uploads** are written to `public/uploads`, which works locally but not on serverless hosts with a read-only disk (such as Vercel). Swap `src/app/api/upload/route.ts` for Cloudinary or S3 before deploying there.
- **Rate limiting** is in memory and per instance; use a shared store such as Redis for multi-instance deployments.
- **Favorites** are stored in `localStorage`, not the database.
- **Password reset** is not implemented.
- **NGO verification** is required before an NGO can request food; use the admin Users table to verify new NGOs.
- Map tiles come from the public OpenStreetMap servers, which is fine for development but not for heavy traffic.
