import type { AirportCandidate } from "../airports";
import type { TripEstimateRequest } from "@wayfare/shared";

export function estimateDepartureBufferMinutes(input: {
  departureAirport: AirportCandidate;
  preferences: TripEstimateRequest["preferences"];
  departureTime: Date;
  includesDomesticFeeder: boolean;
}) {
  const base = input.preferences.bags === "checked" ? 150 : 120;
  const cautious = input.preferences.riskProfile === "cautious" ? 20 : 0;
  const early = input.preferences.airportArrivalStyle === "early" ? 20 : 0;
  const complexity =
    input.departureAirport.complexity === "hub"
      ? 25
      : input.departureAirport.complexity === "major"
        ? 15
        : -10;
  const hour = input.departureTime.getHours();
  const peak = hour >= 7 && hour <= 9 || hour >= 16 && hour <= 19 ? 10 : 0;
  const feeder = input.includesDomesticFeeder ? 30 : 0;

  return base + cautious + early + complexity + peak + feeder;
}

export function estimateArrivalProcessingMinutes(input: {
  arrivalAirport: AirportCandidate;
  checkedBag: boolean;
}) {
  const bagClaim = input.checkedBag ? 20 : 0;
  const base = input.checkedBag ? 65 : 45;
  const complexity = input.arrivalAirport.complexity === "hub" ? 15 : 10;

  return base + bagClaim + complexity;
}

export function estimateDestinationAccessBuffer(input: {
  destinationDistanceKm: number;
  arrivalHour: number;
}) {
  const ruralBuffer =
    input.destinationDistanceKm > 60
      ? Math.round(input.destinationDistanceKm * 0.1) + 15
      : 0;
  const nightPenalty = input.arrivalHour >= 22 || input.arrivalHour <= 5 ? 20 : 0;

  return ruralBuffer + nightPenalty;
}
