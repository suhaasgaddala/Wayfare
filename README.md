# Wayfare

Wayfare is a Chrome side panel extension plus backend ETA engine that estimates realistic door-to-door international travel times from a saved home location to a destination currently viewed in Google Maps.

## Workspace

- `apps/extension`: MV3 Chrome extension with content script, background worker, and side panel UI
- `apps/api`: Next.js App Router backend with trip estimation endpoints and heuristic ETA engine
- `packages/shared`: shared types, schemas, constants, and utilities
- `packages/ui`: lightweight shared UI utilities and design tokens

## Getting Started

1. Install dependencies:
   - `npm install`
2. Start the API:
   - `npm run dev:api`
3. Start the extension app:
   - `npm run dev:extension`

## Current State

This initial implementation focuses on:

- Maps destination detection with confidence scoring
- Local-first profile storage in the extension
- Mocked/live-ready trip estimation pipeline in the backend
- Heuristic route scoring for `fastest_realistic` and `lowest_risk`
- Premium side panel UI scaffold with loading, empty, error, and result states

## Environment

Create an `.env.local` in `apps/api` when adding real providers:

```bash
NEXT_PUBLIC_APP_NAME=Wayfare
MAPBOX_ACCESS_TOKEN=
GOOGLE_MAPS_API_KEY=
FLIGHT_API_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
SENTRY_DSN=
POSTHOG_KEY=
```
