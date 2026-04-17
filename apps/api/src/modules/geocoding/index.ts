import type { HomeValidationRequest, NormalizedPlace, TripEstimateRequest } from "@wayfare/shared";
import { AppError } from "../../lib/errors";

const KNOWN_LOCATIONS = [
  { matchers: ["dallas", "tx"], name: "Home", address: "Dallas, TX, USA", locality: "Dallas", country: "United States", lat: 32.7767, lng: -96.797 },
  { matchers: ["madrid"], name: "Madrid Destination", address: "Madrid, Community of Madrid, Spain", locality: "Madrid", country: "Spain", lat: 40.4168, lng: -3.7038 },
  { matchers: ["hyderabad"], name: "Hyderabad Destination", address: "Hyderabad, Telangana, India", locality: "Hyderabad", country: "India", lat: 17.385, lng: 78.4867 },
  { matchers: ["bengaluru", "bangalore"], name: "Bengaluru Destination", address: "Bengaluru, Karnataka, India", locality: "Bengaluru", country: "India", lat: 12.9716, lng: 77.5946 },
  { matchers: ["barcelona"], name: "Barcelona Destination", address: "Barcelona, Catalonia, Spain", locality: "Barcelona", country: "Spain", lat: 41.3874, lng: 2.1686 }
];

function lookupKnownLocation(text: string | undefined) {
  if (!text) {
    return undefined;
  }

  const normalized = text.toLowerCase();
  return KNOWN_LOCATIONS.find((location) =>
    location.matchers.some((matcher) => normalized.includes(matcher)),
  );
}

export function normalizeHome(request: HomeValidationRequest): NormalizedPlace {
  if (typeof request.lat === "number" && typeof request.lng === "number") {
    const known = lookupKnownLocation(request.address);

    return {
      displayName: "Home",
      formattedAddress: known?.address ?? request.address,
      locality: known?.locality,
      country: known?.country,
      lat: request.lat,
      lng: request.lng,
      confidence: known ? "high" : "medium",
      precision: known ? "exact" : "approximate",
    };
  }

  const known = lookupKnownLocation(request.address);
  if (!known) {
    throw new AppError(
      "We could not confidently validate that home address yet.",
      400,
      "home_validation_failed",
      { address: request.address },
    );
  }

  return {
    displayName: "Home",
    formattedAddress: known.address,
    locality: known.locality,
    country: known.country,
    lat: known.lat,
    lng: known.lng,
    confidence: "high",
    precision: "exact",
  };
}

export function normalizeDestination(
  request: TripEstimateRequest["destination"],
): NormalizedPlace {
  if (typeof request.lat === "number" && typeof request.lng === "number") {
    const known = lookupKnownLocation(`${request.rawName ?? ""} ${request.rawAddress ?? ""}`);

    return {
      displayName: request.rawName ?? known?.name ?? "Destination",
      formattedAddress: request.rawAddress ?? known?.address ?? "Approximate destination",
      locality: known?.locality,
      country: known?.country,
      lat: request.lat,
      lng: request.lng,
      confidence: request.confidence ?? (known ? "high" : "medium"),
      precision: known ? "exact" : "approximate",
    };
  }

  const known = lookupKnownLocation(`${request.rawName ?? ""} ${request.rawAddress ?? ""}`);
  if (!known) {
    throw new AppError(
      "We found an approximate destination but need more detail.",
      409,
      "low_confidence_destination",
      { destination: request.rawAddress ?? request.rawName ?? "unknown" },
    );
  }

  return {
    displayName: request.rawName ?? known.name,
    formattedAddress: request.rawAddress ?? known.address,
    locality: known.locality,
    country: known.country,
    lat: known.lat,
    lng: known.lng,
    confidence: "medium",
    precision: "approximate",
  };
}
