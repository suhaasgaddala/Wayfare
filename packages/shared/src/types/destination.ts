export type ConfidenceLevel = "high" | "medium" | "low";

export interface RawPlaceCandidate {
  rawName?: string;
  rawAddress?: string;
  lat?: number;
  lng?: number;
  source: "google_maps";
  url: string;
  confidence: ConfidenceLevel;
}

export interface NormalizedPlace {
  displayName: string;
  formattedAddress: string;
  locality?: string;
  country?: string;
  lat: number;
  lng: number;
  confidence: ConfidenceLevel;
  precision: "exact" | "approximate";
}
