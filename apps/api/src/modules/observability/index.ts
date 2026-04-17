import { logInfo } from "../../lib/logger";

export function trackEstimateRequested(context: Record<string, unknown>) {
  logInfo("trip_estimate_requested", context);
}

export function trackEstimateReturned(context: Record<string, unknown>) {
  logInfo("trip_estimate_returned", context);
}
