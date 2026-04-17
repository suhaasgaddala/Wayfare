import { clamp } from "@wayfare/shared";
import type { AirportCandidate } from "../airports";

export function computeRouteRisk(input: {
  departureAirport: AirportCandidate;
  arrivalAirport: AirportCandidate;
  layovers: number[];
  trafficSensitivity: "low" | "medium" | "high";
  bags: "carry_on" | "checked";
  riskProfile: "balanced" | "cautious";
  destinationDistanceKm: number;
}) {
  const connectionStress = input.layovers.reduce((sum, layover) => {
    const safeMinimum = 90;
    return sum + Math.max(0, safeMinimum - layover) * 1.8;
  }, 0);

  const airportStress =
    (input.departureAirport.complexity === "hub" ? 12 : 5) +
    (input.arrivalAirport.complexity === "hub" ? 10 : 4);
  const bagStress = input.bags === "checked" ? 10 : 3;
  const trafficStress =
    input.trafficSensitivity === "high"
      ? 14
      : input.trafficSensitivity === "medium"
        ? 8
        : 2;
  const ruralStress = input.destinationDistanceKm > 80 ? 12 : input.destinationDistanceKm > 40 ? 7 : 2;
  const cautiousMultiplier = input.riskProfile === "cautious" ? 1.18 : 1;

  const score = clamp(
    Math.round((connectionStress + airportStress + bagStress + trafficStress + ruralStress) * cautiousMultiplier),
    8,
    96,
  );

  const label: "low" | "moderate" | "high" =
    score <= 33 ? "low" : score <= 66 ? "moderate" : "high";

  return {
    score,
    label,
    connectionStressPoints: Math.round(connectionStress),
    missedConnectionPenaltyMinutes:
      input.layovers.length === 0
        ? 12
        : Math.round((score / 100) * (input.destinationDistanceKm > 70 ? 240 : 180)),
    delayPenaltyMinutes: Math.round(score * 1.2),
    confidenceBandWidthMinutes: Math.round(70 + score * 1.8),
  };
}
