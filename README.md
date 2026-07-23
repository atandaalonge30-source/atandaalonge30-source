# 🚌 Campus Shuttle Tracker - Web Edition

A full-stack campus shuttle tracking web app built with **Next.js**, ready
to deploy on **Vercel** (Next.js's own hosting platform - the natural fit,
since both are made by the same team and it deploys with essentially zero
configuration).

One single project now - no separate backend server. The API lives inside
the same Next.js app as `app/api/**/route.js` files, which Vercel runs as
serverless functions automatically.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 - you'll be redirected to the login page.

## Demo accounts (password: `password123` for all)

| Role    | Email               |
|---------|---------------------|
| Admin   | admin@campus.edu    |
| Driver  | driver1@campus.edu  |
| Student | student@campus.edu  |

Log in as **admin** to assign the driver to a shuttle and manage the fleet.
Log in as **driver** (in another browser/incognito tab) to open the
Driver Console and press "Start trip" - your browser will ask for location
permission and stream your real GPS position. Log in as **student** to
watch shuttles move live on the map. Even with no real driver connected,
shuttles move on their own - the backend deterministically simulates
motion (see "How live tracking works" below), so there's always something
live to see, immediately, with zero setup.

## Deploy to Vercel

**Option A - from the Vercel dashboard (no CLI needed):**
1. Push this folder to a GitHub repository.
2. Go to https://vercel.com/new, import that repository.
3. Vercel auto-detects Next.js - no build settings to change.
4. (Optional) Add an environment variable `JWT_SECRET` with any random
   string, for production-grade token signing. If you skip this, a
   built-in default is used, which is fine for a demo but not for a real
   deployment with real user accounts.
5. Click **Deploy**. You'll get a live `https://your-project.vercel.app` URL.

**Option B - from the command line:**
```bash
npm install -g vercel
vercel login
vercel        # deploys a preview
vercel --prod # promotes to production
```

That's it - no servers to manage, no Dockerfiles, no ports to open.

## ⚠️ Important: the in-memory database

`lib/db.js` stores all data (users, shuttles, routes, notifications) in a
plain JavaScript object in server memory. This is intentional to keep the
project runnable with zero external setup - but it comes with a real
limitation on Vercel specifically:

- Vercel serverless functions are stateless and can run as multiple
  parallel instances, and any instance can be recycled ("cold start") at
  any time. A module-level JS variable is **not reliably shared** across
  requests in that environment.
- In practice: it works fine for a live demo/single-session testing
  (most requests land on the same warm instance), but data (like a new
  sign-up, or an admin's driver assignment) can occasionally "disappear"
  if a different, fresh instance handles the next request, and it *will*
  reset on every redeploy.

**For a real production deployment**, swap `lib/db.js`'s in-memory arrays
for a real database. Because every other file only ever calls the
functions/objects exported from `lib/db.js`, this is a contained change.
Good options that pair well with Vercel:
- **Vercel Postgres** or **Vercel KV** (tightest integration, same dashboard)
- **Supabase** (Postgres + easy auth if you want to replace the custom JWT flow)
- **MongoDB Atlas**

## How live tracking works (no WebSockets needed)

Traditional real-time apps use a persistent WebSocket connection (e.g.
Socket.io) to push updates. That model doesn't fit serverless hosting well,
since a serverless function can't keep a socket open indefinitely.

Instead, this app uses two techniques that work perfectly on Vercel:

1. **Deterministic simulation** (`lib/simulate.js`): each active shuttle's
   position is computed as a pure function of the current timestamp and
   its route. Any server instance, at any moment, computes the exact same
  position - no shared state or background loop required.
2. **Client-side polling**: the browser re-fetches `/api/shuttles` every
   4 seconds (see `context/ShuttleContext.js`) and `/api/notifications`
   every 5 seconds. This feels live without needing an open connection.

When a real driver presses "Start trip" in the Driver Console, their
browser's actual GPS (via `navigator.geolocation.watchPosition`) is pushed
to `/api/shuttles/:id/location` and takes priority over the simulation for
30 seconds - so real driver GPS always wins over the simulated demo motion
whenever it's actively streaming.

## Project structure

```
app/
  layout.js, globals.css          # root layout, fonts, Tailwind
  page.js                         # redirects to /login or /dashboard
  login/, signup/                 # auth pages
  dashboard/                      # live map + shuttle list (home)
  shuttle/[id]/                   # single-shuttle tracking + ETA
  schedule/                       # route stops, departure times, favorites
  notifications/                  # broadcast + personal notifications
  driver/                         # driver console (GPS broadcasting)
  admin/                          # fleet management, driver assignment, broadcasts
  profile/                        # account info, logout
  api/                            # serverless API routes (the "backend")
    auth/{login,register,me}
    shuttles/, shuttles/[id]/{location,status,eta,assign-driver}
    routes/, routes/[id]
    users/, users/{drivers,favorites}
    notifications/, notifications/[id]/read
components/                       # Navbar, AuthGuard, ShuttleCard, maps, form controls
context/                          # AuthContext (localStorage), ShuttleContext (polling)
lib/                              # db.js, simulate.js, auth.js, api.js, serialize.js
```

## Modules included

1. **Authentication** - register/login (student or driver), JWT, stored in `localStorage`
2. **Live map** - all active shuttles + routes on an OpenStreetMap/Leaflet map
3. **Live shuttle tracking** - per-shuttle page with position, speed, and per-stop ETA
4. **Schedules** - route stops and daily departure times, favoriting for students
5. **Notifications** - broadcast + personal, refreshed via polling
6. **Driver console** - start/stop a trip, streams real browser GPS
7. **Admin console** - activate/deactivate shuttles, assign drivers, send broadcast alerts
8. **Profile** - account details, logout

## Tech stack

Next.js 14 (App Router), React 18, Tailwind CSS, Leaflet / react-leaflet
(no API key required, unlike Google Maps), JWT (`jsonwebtoken`), `bcryptjs`.
