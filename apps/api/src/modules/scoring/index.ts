import type {
  EstimateBreakdownRow,
  RankedRoute,
  RankingMode,
  TripEstimateRequest,
  TripSegment,
} from "@wayfare/shared";
import type { AirportCandidate } from "../airports";
import type { FlightItinerary } from "../flights";
import {
  estimateArrivalProcessingMinutes,
  estimateDepartureBufferMinutes,
  estimateDestinationAccessBuffer,
} from "../heuristics";
import { computeRouteRisk } from "../risk";
import type { GroundRouteEstimate } from "../routing";

export interface ScoreInput {
  rankingMode: RankingMode;
  itinerary: FlightItinerary;
  originToAirport: GroundRouteEstimate;
  airportToDestination: GroundRouteEstimate;
  preferences: TripEstimateRequest["preferences"];
  departureTime: Date;
}

function buildReasoningSummary(input: {
  riskLabel: "low" | "moderate" | "high";
  departureAirport: AirportCandidate;
  arrivalAirport: AirportCandidate;
  layovers: number[];
  airportToDestination: GroundRouteEstimate;
}) {
  const layoverText =
    input.layovers.length > 0
      ? `a ${input.layovers[0]}m layover`
      : "a nonstop itinerary";
  const destinationText =
    input.airportToDestination.distanceKm > 60
      ? "a longer rural final leg"
      : "a manageable final leg";

  return `Selected because ${layoverText} through ${input.departureAirport.code} to ${input.arrivalAirport.code} balances ${input.riskLabel} connection exposure with ${destinationText}.`;
}

export function scoreRoute(input: ScoreInput): RankedRoute {
  const hasDomesticFeeder = input.itinerary.legs.length > 1;
  const departureBuffer = estimateDepartureBufferMinutes({
    departureAirport: input.itinerary.departureAirport,
    preferences: input.preferences,
    departureTime: input.departureTime,
    includesDomesticFeeder: hasDomesticFeeder,
  });
  const arrivalProcessing = estimateArrivalProcessingMinutes({
    arrivalAirport: input.itinerary.arrivalAirport,
    checkedBag: input.preferences.bags === "checked",
  });
  const arrivalHour = new Date(
    input.departureTime.getTime() +
      (input.originToAirport.minutes +
        departureBuffer +
        input.itinerary.scheduledJourneyMinutes) *
        60_000,
  ).getHours();
  const destinationAccess = estimateDestinationAccessBuffer({
    destinationDistanceKm: input.airportToDestination.distanceKm,
    arrivalHour,
  });

  const risk = computeRouteRisk({
    departureAirport: input.itinerary.departureAirport,
    arrivalAirport: input.itinerary.arrivalAirport,
    layovers: input.itinerary.layovers,
    trafficSensitivity: input.originToAirport.trafficSensitivity,
    bags: input.preferences.bags,
    riskProfile: input.preferences.riskProfile,
    destinationDistanceKm: input.airportToDestination.distanceKm,
  });

  const totalEtaMinutes =
    input.originToAirport.minutes +
    departureBuffer +
    input.itinerary.scheduledJourneyMinutes +
    risk.delayPenaltyMinutes +
    risk.missedConnectionPenaltyMinutes +
    arrivalProcessing +
    input.airportToDestination.minutes +
    destinationAccess;

  const arrivalTimestamp = new Date(
    input.departureTime.getTime() + totalEtaMinutes * 60_000,
  );
  const leaveByTimestamp = new Date(
    input.departureTime.getTime() + (input.rankingMode === "lowest_risk" ? 90 : 0) * 60_000,
  );

  const breakdown: EstimateBreakdownRow[] = [
    { key: "home_to_airport", label: `Drive to ${input.itinerary.departureAirport.code}`, minutes: input.originToAirport.minutes, confidence: "medium" },
    { key: "departure_buffer", label: "Airport processing", minutes: departureBuffer, confidence: "medium" },
    { key: "flight_and_layover", label: "Flights and layover", minutes: input.itinerary.scheduledJourneyMinutes, confidence: "high" },
    { key: "delay_penalty", label: "Reliability adjustment", minutes: risk.delayPenaltyMinutes + risk.missedConnectionPenaltyMinutes, confidence: "low" },
    { key: "arrival_processing", label: "Arrival exit time", minutes: arrivalProcessing, confidence: "medium" },
    { key: "last_mile", label: "Final-leg ground travel", minutes: input.airportToDestination.minutes + destinationAccess, confidence: input.airportToDestination.distanceKm > 60 ? "low" : "medium" },
  ];

  const segments: TripSegment[] = [
    {
      type: "ground",
      from: "Home",
      to: input.itinerary.departureAirport.code,
      minutes: input.originToAirport.minutes,
      distanceKm: input.originToAirport.distanceKm,
    },
    ...input.itinerary.legs.map((leg) => ({
      type: "flight" as const,
      from: leg.from,
      to: leg.to,
      minutes: leg.durationMinutes,
      carrier: leg.carrier,
      flightNumber: leg.flightNumber,
    })),
    {
      type: "arrival",
      from: input.itinerary.arrivalAirport.code,
      to: "Destination",
      minutes: input.airportToDestination.minutes + destinationAccess,
      distanceKm: input.airportToDestination.distanceKm,
      notes: destinationAccess > 0 ? ["Includes rural/night arrival buffer"] : undefined,
    },
  ];

  return {
    routeId: input.itinerary.itineraryId,
    rankingMode: input.rankingMode,
    totalEtaMinutes,
    etaRangeMinutes: {
      p10: Math.max(totalEtaMinutes - Math.round(risk.confidenceBandWidthMinutes * 0.25), 0),
      p50: totalEtaMinutes,
      p90: totalEtaMinutes + risk.confidenceBandWidthMinutes,
    },
    arrivalTimestamp: arrivalTimestamp.toISOString(),
    leaveByTimestamp: leaveByTimestamp.toISOString(),
    risk: {
      score: risk.score,
      label: risk.label,
    },
    reasoningSummary: buildReasoningSummary({
      riskLabel: risk.label,
      departureAirport: input.itinerary.departureAirport,
      arrivalAirport: input.itinerary.arrivalAirport,
      layovers: input.itinerary.layovers,
      airportToDestination: input.airportToDestination,
    }),
    breakdown,
    segments,
  };
}

export function sortRankedRoutes(
  routes: RankedRoute[],
  rankingMode: RankingMode,
) {
  return [...routes].sort((left, right) => {
    if (rankingMode === "lowest_risk") {
      return left.risk.score - right.risk.score || left.totalEtaMinutes - right.totalEtaMinutes;
    }

    return left.totalEtaMinutes - right.totalEtaMinutes || left.risk.score - right.risk.score;
  });
}
