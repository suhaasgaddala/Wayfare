import type { NormalizedPlace } from "@wayfare/shared";
import { AIRPORTS, type AirportRecord } from "./data";
import { haversineKm } from "../routing/geo";

export interface AirportCandidate extends AirportRecord {
  distanceKm: number;
  score: number;
}

export function findNearbyAirports(
  place: NormalizedPlace,
  options?: { maxResults?: number; allowDomesticOnly?: boolean },
) {
  const maxResults = options?.maxResults ?? 3;

  return AIRPORTS.filter((airport) => options?.allowDomesticOnly || airport.international)
    .map((airport) => {
      const distanceKm = haversineKm(
        place.lat,
        place.lng,
        airport.lat,
        airport.lng,
      );

      const complexityBoost =
        airport.complexity === "hub"
          ? 20
          : airport.complexity === "major"
            ? 10
            : 0;

      return {
        ...airport,
        distanceKm,
        score: Math.max(0, 200 - distanceKm + complexityBoost),
      };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, maxResults);
}

export function findAirportByCode(code: string): AirportRecord | undefined {
  return AIRPORTS.find((airport) => airport.code === code);
}
