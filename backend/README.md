# DevPulse Backend

Express + TypeScript + PostgreSQL API designed to match the supplied frontend's `src/services/*` contracts.

## Setup

1. Create PostgreSQL database `devpulse`.
2. `npm install`
3. Copy `.env.example` to `.env`, then set `DATABASE_URL` and `JWT_SECRET` (24+ characters).
4. `npm run db:init`
5. `npm run dev`

API: `http://localhost:4000/api/v1`

Health: `GET /api/v1/health`

## Frontend compatibility

The backend returns the frontend's existing camelCase `Monitor`, `Incident`, `AnalyticsSummary`, `UserProfile`, notification and status-page shapes. Protected endpoints accept `Authorization: Bearer <token>`.

## API endpoints

### Public
- `GET /` — API information
- `GET /api/v1/health` — database/API health
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/forgot-password` — informational response only; no email sent
- `GET /api/v1/status-pages/public/:slug` — public page with selected monitor and active incident data

### Authenticated
- `GET/PATCH /api/v1/auth/me`
- `POST /api/v1/auth/change-password`
- `GET/POST /api/v1/monitors`
- `GET/PATCH/PUT/DELETE /api/v1/monitors/:id`
- `POST /api/v1/monitors/:id/pause`
- `POST /api/v1/monitors/:id/resume`
- `POST /api/v1/monitors/:id/check`
- `GET /api/v1/monitors/:id/results`
- `GET /api/v1/incidents`
- `GET /api/v1/incidents/:id`
- `POST /api/v1/incidents/:id/resolve`
- `GET /api/v1/activity`
- `GET /api/v1/analytics/summary?range=24h|7d|30d`
- `GET/PUT /api/v1/notifications/settings`
- `POST /api/v1/notifications/test` — returns 501 until delivery provider is configured
- `GET /api/v1/notifications/logs`
- `GET /api/v1/status-pages`
- `PUT /api/v1/status-pages/:id`

## Scheduler

A lightweight in-process scheduler scans every 10 seconds and runs due checks. It is intentionally a development MVP, not a distributed scheduler.
