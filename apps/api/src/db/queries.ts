import type { TripEstimateLogRow } from "./schema";

const inMemoryLogs: TripEstimateLogRow[] = [];

export async function recordTripEstimate(row: TripEstimateLogRow) {
  inMemoryLogs.push(row);
}

export async function listTripEstimates() {
  return inMemoryLogs;
}
