export interface TripEstimateLogRow {
  queryId: string;
  requestedAt: string;
  rankingMode: "fastest_realistic" | "lowest_risk";
  originAddress: string;
  destinationAddress: string;
}
