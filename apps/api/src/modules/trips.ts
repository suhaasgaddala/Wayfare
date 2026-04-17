import {
  hashKey,
  tripEstimateRequestSchema,
  type RankedRoute,
  type TripEstimateRequest,
  type TripEstimateResponse,
} from "@wayfare/shared";
import { recordTripEstimate } from "../db/queries";
import { findNearbyAirports } from "./airports";
import { getCached, setCached } from "./caching";
import { searchFlightItineraries } from "./flights";
import { normalizeDestination, normalizeHome } from "./geocoding";
import { trackEstimateRequested, trackEstimateReturned } from "./observability";
import { estimateGroundRoute } from "./routing";
import { scoreRoute, sortRankedRoutes } from "./scoring";

const CACHE_TTL_SECONDS = 60 * 10;

export async function estimateTrip(
  payload: TripEstimateRequest,
): Promise<TripEstimateResponse> {
  const request = tripEstimateRequestSchema.parse(payload);
  const cacheKey = hashKey([
    request.origin.address,
    request.destination.rawAddress,
    request.destination.lat,
    request.destination.lng,
    request.preferences.rankingMode,
    request.preferences.bags,
    request.preferences.riskProfile,
    new Date().toISOString().slice(0, 16),
  ]);
  const cached = getCached<TripEstimateResponse>(cacheKey);

  if (cached) {
    return cached;
  }

  const requestedAt = new Date();
  const origin = normalizeHome({
    address: request.origin.address,
    lat: request.origin.lat,
    lng: request.origin.lng,
  });
  const destination = normalizeDestination(request.destination);
  const departureAirports = findNearbyAirports(origin, {
    maxResults: 3,
    allowDomesticOnly: false,
  });
  const arrivalAirports = findNearbyAirports(destination, {
    maxResults: 3,
    allowDomesticOnly: false,
  });
  const itineraries = searchFlightItineraries({
    departureAirports,
    arrivalAirports,
  });

  trackEstimateRequested({
    origin: origin.formattedAddress,
    destination: destination.formattedAddress,
    rankingMode: request.preferences.rankingMode,
  });

  const rankedRoutes = itineraries.map((itinerary) => {
    const originToAirport = estimateGroundRoute({
      from: { lat: origin.lat, lng: origin.lng },
      to: { lat: itinerary.departureAirport.lat, lng: itinerary.departureAirport.lng },
      departureTime: requestedAt,
      urbanBias: true,
    });
    const airportToDestination = estimateGroundRoute({
      from: { lat: itinerary.arrivalAirport.lat, lng: itinerary.arrivalAirport.lng },
      to: { lat: destination.lat, lng: destination.lng },
      departureTime: new Date(requestedAt.getTime() + 10 * 60 * 60_000),
      urbanBias: false,
    });

    return scoreRoute({
      rankingMode: request.preferences.rankingMode,
      itinerary,
      originToAirport,
      airportToDestination,
      preferences: request.preferences,
      departureTime: requestedAt,
    });
  });

  const sortedRoutes: RankedRoute[] = sortRankedRoutes(
    rankedRoutes,
    request.preferences.rankingMode,
  );

  const response: TripEstimateResponse = {
    queryId: hashKey([cacheKey, "query"]),
    destination,
    bestRoute: sortedRoutes[0],
    alternates: sortedRoutes.slice(1, 3),
    meta: {
      usedLiveRouting: itineraries.length > 0,
      usedFallbackHeuristics: [
        "departure_buffer",
        "arrival_processing",
        "delay_penalty",
        "confidence_range",
      ],
      cacheTtlSeconds: CACHE_TTL_SECONDS,
    },
  };

  await recordTripEstimate({
    queryId: response.queryId,
    requestedAt: requestedAt.toISOString(),
    rankingMode: request.preferences.rankingMode,
    originAddress: origin.formattedAddress,
    destinationAddress: destination.formattedAddress,
  });

  trackEstimateReturned({
    queryId: response.queryId,
    bestRoute: response.bestRoute.routeId,
    alternateCount: response.alternates.length,
  });

  setCached(cacheKey, response, CACHE_TTL_SECONDS);
  return response;
}
