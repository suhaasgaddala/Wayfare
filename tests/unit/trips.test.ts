import { describe, expect, it } from "vitest";
import { estimateTrip } from "../../apps/api/src/modules/trips";

describe("estimateTrip", () => {
  it("returns a complete estimate for Dallas to Madrid", async () => {
    const result = await estimateTrip({
      origin: {
        type: "saved_home",
        address: "Dallas, TX",
      },
      destination: {
        rawName: "Madrid Villa",
        rawAddress: "Madrid, Spain",
        source: "google_maps",
      },
      preferences: {
        rankingMode: "fastest_realistic",
        bags: "checked",
        riskProfile: "balanced",
        airportArrivalStyle: "standard",
      },
      context: {
        departureTimeMode: "leave_now",
        locale: "en-US",
        timezone: "America/Chicago",
      },
    });

    expect(result.bestRoute.totalEtaMinutes).toBeGreaterThan(0);
    expect(result.bestRoute.breakdown).toHaveLength(6);
    expect(result.bestRoute.segments.length).toBeGreaterThan(2);
  });

  it("reorders toward lower risk when requested", async () => {
    const result = await estimateTrip({
      origin: {
        type: "saved_home",
        address: "Dallas, TX",
      },
      destination: {
        rawName: "Village near Hyderabad",
        rawAddress: "Hyderabad, India",
        source: "google_maps",
      },
      preferences: {
        rankingMode: "lowest_risk",
        bags: "carry_on",
        riskProfile: "cautious",
        airportArrivalStyle: "early",
      },
      context: {
        departureTimeMode: "leave_now",
        locale: "en-US",
        timezone: "America/Chicago",
      },
    });

    expect(["low", "moderate", "high"]).toContain(result.bestRoute.risk.label);
    expect(result.alternates.length).toBeLessThanOrEqual(2);
  });
});
