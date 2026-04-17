type OptionalEnvKey =
  | "MAPBOX_ACCESS_TOKEN"
  | "GOOGLE_MAPS_API_KEY"
  | "FLIGHT_API_KEY"
  | "UPSTASH_REDIS_REST_URL"
  | "UPSTASH_REDIS_REST_TOKEN"
  | "SENTRY_DSN"
  | "POSTHOG_KEY";

export function getOptionalEnv(key: OptionalEnvKey) {
  const value = process.env[key];
  return value && value.length > 0 ? value : undefined;
}

export function hasProviderKey(key: OptionalEnvKey) {
  return Boolean(getOptionalEnv(key));
}
