import type {
  HomeValidationRequest,
  RawPlaceContext,
  SavedProfile,
  TripEstimateRequest,
  TripEstimateResponse,
} from "@wayfare/shared";

declare const __WAYFARE_API_BASE_URL__: string;

const API_BASE_URL = __WAYFARE_API_BASE_URL__;

export async function validateHomeAddress(payload: HomeValidationRequest) {
  const response = await fetch(`${API_BASE_URL}/api/v1/profile/validate-home`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Unable to validate home address.");
  }

  return response.json();
}

export async function requestTripEstimate(input: {
  destination: RawPlaceContext;
  profile: SavedProfile;
  rankingMode: TripEstimateRequest["preferences"]["rankingMode"];
}) {
  const payload: TripEstimateRequest = {
    origin: {
      type: "saved_home",
      address: input.profile.homeAddress,
      lat: input.profile.homeLat,
      lng: input.profile.homeLng,
    },
    destination: {
      rawName: input.destination.rawName,
      rawAddress: input.destination.rawAddress,
      lat: input.destination.lat,
      lng: input.destination.lng,
      source: "google_maps",
      confidence: input.destination.confidence,
    },
    preferences: {
      rankingMode: input.rankingMode,
      bags: input.profile.bags,
      riskProfile: input.profile.riskProfile,
      airportArrivalStyle: input.profile.airportArrivalStyle,
    },
    context: {
      departureTimeMode: "leave_now",
      locale: "en-US",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    },
  };

  const response = await fetch(`${API_BASE_URL}/api/v1/trips/estimate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    throw new Error(body?.error?.message ?? "Unable to estimate trip.");
  }

  return response.json() as Promise<TripEstimateResponse>;
}
