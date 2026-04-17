import type { ConfidenceLevel, NormalizedPlace } from "./destination";
import type {
  AirportArrivalStyle,
  BagsPreference,
  RiskProfile,
  SavedProfile,
} from "./profile";

export type RankingMode = "fastest_realistic" | "lowest_risk";
export type SegmentType = "ground" | "flight" | "buffer" | "arrival";

export interface TripEstimateRequest {
  origin: {
    type: "saved_home";
    address: string;
    lat?: number;
    lng?: number;
  };
  destination: {
    rawName?: string;
    rawAddress?: string;
    lat?: number;
    lng?: number;
    source: "google_maps";
    confidence?: ConfidenceLevel;
  };
  preferences: {
    rankingMode: RankingMode;
    bags: BagsPreference;
    riskProfile: RiskProfile;
    airportArrivalStyle: AirportArrivalStyle;
  };
  context: {
    departureTimeMode: "leave_now";
    locale: string;
    timezone: string;
  };
}

export interface HomeValidationRequest {
  address: string;
  placeId?: string;
  lat?: number;
  lng?: number;
}

export interface EstimateBreakdownRow {
  key:
    | "home_to_airport"
    | "departure_buffer"
    | "flight_and_layover"
    | "delay_penalty"
    | "arrival_processing"
    | "last_mile";
  label: string;
  minutes: number;
  confidence?: ConfidenceLevel;
}

export interface TripSegment {
  type: SegmentType;
  from: string;
  to: string;
  minutes: number;
  distanceKm?: number;
  carrier?: string;
  flightNumber?: string;
  airportCode?: string;
  notes?: string[];
}

export interface RankedRoute {
  routeId: string;
  rankingMode: RankingMode;
  totalEtaMinutes: number;
  etaRangeMinutes: {
    p10: number;
    p50: number;
    p90: number;
  };
  arrivalTimestamp: string;
  leaveByTimestamp: string;
  risk: {
    score: number;
    label: "low" | "moderate" | "high";
  };
  reasoningSummary: string;
  breakdown: EstimateBreakdownRow[];
  segments: TripSegment[];
  alternatesCompared?: number;
}

export interface TripEstimateResponse {
  queryId: string;
  destination: NormalizedPlace;
  bestRoute: RankedRoute;
  alternates: RankedRoute[];
  meta: {
    usedLiveRouting: boolean;
    usedFallbackHeuristics: string[];
    cacheTtlSeconds: number;
  };
}

export interface SidePanelState {
  destination: NormalizedPlace | null;
  rawDestination: RawPlaceContext | null;
  profile: SavedProfile;
  status: "idle" | "detected" | "loading" | "ready" | "error";
  errorMessage?: string;
  estimate?: TripEstimateResponse;
  rankingMode: RankingMode;
}

export interface RawPlaceContext {
  rawName?: string;
  rawAddress?: string;
  lat?: number;
  lng?: number;
  url: string;
  confidence: ConfidenceLevel;
  source: "google_maps";
}
