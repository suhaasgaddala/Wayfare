import type { AirportCandidate } from "../airports";

export interface FlightLeg {
  from: string;
  to: string;
  carrier: string;
  flightNumber: string;
  durationMinutes: number;
}

export interface FlightItinerary {
  itineraryId: string;
  departureAirport: AirportCandidate;
  arrivalAirport: AirportCandidate;
  legs: FlightLeg[];
  layovers: number[];
  totalFlightMinutes: number;
  scheduledJourneyMinutes: number;
}

function airlineCode(from: string, to: string) {
  const carriers = ["WF", "IB", "LH", "EK", "QR"];
  return carriers[(from.charCodeAt(0) + to.charCodeAt(0)) % carriers.length];
}

function estimateFlightMinutes(distanceKm: number) {
  return Math.max(80, Math.round(distanceKm * 0.085) + 45);
}

export function searchFlightItineraries(input: {
  departureAirports: AirportCandidate[];
  arrivalAirports: AirportCandidate[];
}) {
  const itineraries: FlightItinerary[] = [];

  for (const departureAirport of input.departureAirports) {
    for (const arrivalAirport of input.arrivalAirports) {
      const directDistance = Math.hypot(
        departureAirport.lat - arrivalAirport.lat,
        departureAirport.lng - arrivalAirport.lng,
      ) * 111;
      const directDuration = estimateFlightMinutes(directDistance);

      itineraries.push({
        itineraryId: `${departureAirport.code}-${arrivalAirport.code}-direct`,
        departureAirport,
        arrivalAirport,
        legs: [
          {
            from: departureAirport.code,
            to: arrivalAirport.code,
            carrier: airlineCode(departureAirport.code, arrivalAirport.code),
            flightNumber: `${airlineCode(departureAirport.code, arrivalAirport.code)}${Math.round(directDuration)}`,
            durationMinutes: directDuration,
          },
        ],
        layovers: [],
        totalFlightMinutes: directDuration,
        scheduledJourneyMinutes: directDuration,
      });

      if (departureAirport.code !== "FRA" && arrivalAirport.code !== "FRA") {
        const firstLegMinutes = estimateFlightMinutes(directDistance * 0.48);
        const secondLegMinutes = estimateFlightMinutes(directDistance * 0.55);
        const layover = arrivalAirport.country === "India" ? 125 : 105;

        itineraries.push({
          itineraryId: `${departureAirport.code}-FRA-${arrivalAirport.code}`,
          departureAirport,
          arrivalAirport,
          legs: [
            {
              from: departureAirport.code,
              to: "FRA",
              carrier: "LH",
              flightNumber: `LH${Math.round(firstLegMinutes)}`,
              durationMinutes: firstLegMinutes,
            },
            {
              from: "FRA",
              to: arrivalAirport.code,
              carrier: airlineCode("FRA", arrivalAirport.code),
              flightNumber: `${airlineCode("FRA", arrivalAirport.code)}${Math.round(secondLegMinutes)}`,
              durationMinutes: secondLegMinutes,
            },
          ],
          layovers: [layover],
          totalFlightMinutes: firstLegMinutes + secondLegMinutes,
          scheduledJourneyMinutes: firstLegMinutes + secondLegMinutes + layover,
        });
      }
    }
  }

  return itineraries
    .sort((left, right) => left.scheduledJourneyMinutes - right.scheduledJourneyMinutes)
    .slice(0, 8);
}
