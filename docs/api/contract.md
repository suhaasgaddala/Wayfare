# Wayfare API Contract

## Endpoints

- `GET /api/v1/health`
- `POST /api/v1/profile/validate-home`
- `POST /api/v1/trips/estimate`

## Notes

- `validate-home` returns normalized coordinates for a saved home profile.
- `trips/estimate` is currently heuristic-backed with provider seams for routing, geocoding, and flights.
- The response shape is intentionally rich enough to support future risk calibration, route comparisons, and user feedback loops.
