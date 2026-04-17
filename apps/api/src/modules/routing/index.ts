import { hasProviderKey } from "../../lib/env";
import { haversineKm } from "./geo";

export interface GroundRouteEstimate {
  minutes: number;
  distanceKm: number;
  trafficSensitivity: "low" | "medium" | "high";
  usedLiveRouting: boolean;
}

export function estimateGroundRoute(input: {
  from: { lat: number; lng: number };
  to: { lat: number; lng: number };
  departureTime: Date;
  urbanBias?: boolean;
}) {
  const distanceKm = haversineKm(
    input.from.lat,
    input.from.lng,
    input.to.lat,
    input.to.lng,
  );
  const hour = input.departureTime.getHours();
  const peakTraffic = hour >= 7 && hour <= 9 || hour >= 16 && hour <= 19;
  const speedKph = input.urbanBias ? (peakTraffic ? 42 : 58) : peakTraffic ? 60 : 75;
  const baseMinutes = Math.round((distanceKm / speedKph) * 60);
  const bufferMinutes = input.urbanBias ? 10 : 6;

  return {
    minutes: Math.max(12, baseMinutes + bufferMinutes),
    distanceKm: Number(distanceKm.toFixed(1)),
    trafficSensitivity: peakTraffic ? "high" : input.urbanBias ? "medium" : "low",
    usedLiveRouting: hasProviderKey("MAPBOX_ACCESS_TOKEN") || hasProviderKey("GOOGLE_MAPS_API_KEY"),
  } satisfies GroundRouteEstimate;
}
