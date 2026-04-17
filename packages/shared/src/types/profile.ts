import type {
  AIRPORT_ARRIVAL_STYLES,
  BAG_OPTIONS,
  RISK_PROFILES,
} from "../constants/risk";

export type BagsPreference = (typeof BAG_OPTIONS)[number];
export type RiskProfile = (typeof RISK_PROFILES)[number];
export type AirportArrivalStyle = (typeof AIRPORT_ARRIVAL_STYLES)[number];

export interface SavedProfile {
  homeAddress: string;
  homePlaceId?: string;
  homeLat?: number;
  homeLng?: number;
  bags: BagsPreference;
  riskProfile: RiskProfile;
  airportArrivalStyle: AirportArrivalStyle;
  preferredDepartureAirports: string[];
  units: "imperial" | "metric";
}

export const DEFAULT_PROFILE: SavedProfile = {
  homeAddress: "",
  bags: "carry_on",
  riskProfile: "balanced",
  airportArrivalStyle: "standard",
  preferredDepartureAirports: [],
  units: "imperial",
};
