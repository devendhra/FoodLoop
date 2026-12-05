# FoodLoop

FoodLoop is a food waste redistribution platform. Restaurants, event organizers and individuals list surplus food, verified NGOs request it, and everyone can track the hand-over and see the impact.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP (landing only) · Recharts · React Leaflet · TanStack Query · React Hook Form + Zod · Sonner · MongoDB + Mongoose · Auth.js v5 (credentials, Google, GitHub).

## Setup

Requirements: Node 20+ and a MongoDB database (Atlas free tier works).

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run seed                 # LOCAL/DEV database only - it deletes all data in that databasepre-existing accounts as having chosen a role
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
<img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/192c224a-cbc1-462d-809d-692704875b0a" />
<img width="1917" height="967" alt="image" src="https://github.com/user-attachments/assets/f8994514-719d-4155-92eb-824683f5a54b" />
<img width="1917" height="963" alt="image" src="https://github.com/user-attachments/assets/e1e402af-9af5-4775-b09b-b3f3de09ab9e" />

<img width="1917" height="970" alt="image" src="https://github.com/user-attachments/assets/dceb7847-5de1-4a2c-9143-5627456dd1ec" />
<img width="1917" height="975" alt="image" src="https://github.com/user-attachments/assets/76258839-9758-45ab-94f8-6ecc49da6939" />
<img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/9ad8c82a-41bb-4ece-b3c3-49d9d339f411" />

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


## Production deployment (Vercel)

1. **Never run `npm run seed` against the production database.** It wipes Users, Donations, Requests and Notifications and creates accounts with the public password `Password@123`. Keep a separate MongoDB database (or cluster) for development and demo deployments.
2. **Environment variables** (Vercel -> Project -> Settings -> Environment Variables, then Redeploy):

| Variable | Production value |
| --- | --- |
| `MONGODB_URI` | Production Atlas connection string |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://<your-domain>` (must match the domain exactly, https, no trailing slash) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | From the OAuth client in Google Cloud Console |
| `GITHUB_ID` / `GITHUB_SECRET` | Optional |
| `CLOUDINARY_URL` | `cloudinary://<api_key>:<api_secret>@<cloud_name>` |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional; without them email links are only logged on the server |

3. **Google sign-in:** in Google Cloud Console -> Credentials -> your OAuth client, add `https://<your-domain>/api/auth/callback/google` under *Authorized redirect URIs* and `https://<your-domain>` under *Authorized JavaScript origins*. `http://` and `localhost` URIs do not work for the live site. Changes can take a few minutes to a few hours.
4. **Images / Cloudinary:** create a free Cloudinary account -> Dashboard -> *Account Details* shows Cloud name; *API Keys* (or *Product Environment Credentials*) shows the API key and secret. Set `CLOUDINARY_URL=cloudinary://KEY:SECRET@CLOUD`. Without it, uploads fall back to MongoDB (`/api/images/:id`), which works everywhere but uses database storage and bandwidth. Free tier limits: 25 credits/month, 10 GB storage.
5. **MongoDB Atlas:** Network Access -> allow `0.0.0.0/0` (or Vercel IPs). Pick an Atlas region close to your Vercel function region.
6. **First admin:** there is no public admin sign-up. Create the admin user directly in MongoDB (bcrypt hash of a strong password, `role: "admin"`, `isVerified: true`, `roleSelected: true`), or run the seed script once on a throwaway database and copy the admin document over. Change the password after first login.
7. **Backfill roles:** after deploying the role-selection change, run `npm run backfill:roles` once with the production `MONGODB_URI`, otherwise existing accounts are sent to `/choose-role`.

### Cold starts on serverless

A cold start is the delay when a function wakes up (loading Next.js and opening the Mongo connection). To reduce it:

- Use the same region for Vercel functions and the Atlas cluster (e.g. `bom1` / `ap-south-1`).
- Enable Fluid compute / a warmer plan on Vercel; Hobby functions sleep when idle.
- `connectDB()` caches the connection, but a brief Atlas wake-up can still fail the first request. Retry `mongoose.connect` with backoff if you see intermittent 500s right after idle periods.
- Load heavy libraries (Leaflet, Recharts, GSAP) only on the pages that need them.
- For a truly warm server, host on Railway/Render/a VPS instead of serverless; you lose Vercel's zero-config deploys.

### Giving HR / interviewers access

Recommended, in order of preference:

1. **A live demo deployment** connected to a *seeded dev database* (never production). Share the URL and the seed accounts table below.
2. **A private repo + live demo.** Keep the repo private; share screenshots and a short architecture note in the README instead of admin credentials.
3. **Admin account for reviewers:** do NOT publish the seed admin password or keep a public admin login on production. If reviewers need the admin panel, create a temporary admin account with a strong random password, share it privately, and delete it afterwards. Alternatively add a read-only "demo admin" role.
4. **Screenshots/GIFs in `docs/screenshots/`** for the README: landing, donate flow, find food map, request tracking timeline, dashboards, admin verification queue.

### User guides

**Donor**
1. Register (email or Google/GitHub) or sign in. Email/password users must verify their email; OAuth users pick a role on first sign-in.
2. Open **Donate Food**: step through food info, quantity & expiry, photos (up to 4, max 5 MB each), pickup address and map pin, then Details, Preview and *Publish donation*. Nothing is posted until you press Publish.
3. Donors are verified automatically (blue check on listings).
4. **Requests** shows NGO requests: Accept or Decline. On accept you receive nothing, but the NGO gets a 6-digit pickup code; ask them for it when they arrive.
5. Mark **Picked Up**, then **Completed**. Expired listings are marked automatically.
6. **Find Food** -> **Favorites** saves listings in your browser.

**NGO**
1. Register as an NGO with organization name, registration number and service area (or pick NGO after Google sign-in and fill the same fields).
2. Wait for admin verification (Admin -> Verification queue). Until then *Request Food* returns "awaiting admin verification".
3. **Find Food**: search, filter by type/category, or Near Me (geo radius). Open a listing and press **Request Food**.
4. When the donor accepts, you get the 6-digit pickup code on the request. Enter it to mark **Picked Up**, then **Completed**.

**Admin**
1. Log in with the admin account -> **Admin** in the sidebar.
2. **Verification queue**: approve or reject NGOs. Only verified NGOs can request food.
3. **Users / Donations / Requests**: search, sort, paginate, override statuses, verify users.

## Known limitations

- **Uploads** use Cloudinary when `CLOUDINARY_URL` is set, otherwise images are stored in MongoDB and served from `/api/images/:id`. Old `/uploads/...` URLs from before this change no longer resolve.
- **Rate limiting** is in memory and per instance; use a shared store such as Redis for multi-instance deployments.
- **Favorites** are stored in `localStorage`, not the database.
- **Password reset** is not implemented.
- **NGO verification** is required before an NGO can request food; use the admin Users table to verify new NGOs.
- Map tiles come from the public OpenStreetMap servers, which is fine for development but not for heavy traffic.
