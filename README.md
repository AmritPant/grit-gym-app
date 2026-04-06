# GRIT Gym App — Monorepo

```
grit-gym-app/
├── app/        Expo React Native mobile app
├── backend/    Node.js Express API server
└── supabase/   Database schema (run once in Supabase SQL editor)
```

## Architecture

The mobile app **never calls the database directly**. All data operations go through the Express backend, which verifies the user's JWT (issued by Supabase Auth) before touching the database.

```
Mobile App (Expo)
  └── Supabase Auth SDK  →  sign-in / sign-up / OAuth (client-side only)
  └── api.ts (fetch)     →  Express Backend  →  Supabase DB (service role)
```

---

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (from Supabase dashboard → Settings → API)
npm install
npm run dev
```

### 2. Mobile App

```bash
cd app
cp .env.example .env
# SUPABASE_URL and SUPABASE_ANON_KEY are already set
# EXPO_PUBLIC_API_URL should point to your running backend (default: http://localhost:3001)
npm install
npx expo start --port 8081
```

### 3. Database

Run `supabase/schema.sql` once in your Supabase SQL editor.

---

## Environment Variables

### `backend/.env`
| Variable | Description |
|---|---|
| `PORT` | Port for the Express server (default `3001`) |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key — **never expose to clients** |

### `app/.env`
| Variable | Description |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL (for auth SDK) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable key |
| `EXPO_PUBLIC_API_URL` | URL of the Express backend (e.g. `http://localhost:3001`) |

---

## API Endpoints

All data routes require `Authorization: Bearer <supabase_access_token>`.

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/exercises` | Get all exercises for the authenticated user |
| `PUT` | `/api/exercises/bulk` | Upsert exercises for the authenticated user |
| `GET` | `/api/workout-logs` | Get all workout logs for the authenticated user |
| `PUT` | `/api/workout-logs/bulk` | Upsert workout logs for the authenticated user |
