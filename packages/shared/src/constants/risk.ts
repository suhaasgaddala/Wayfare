export const RISK_LABELS = {
  low: { min: 0, max: 33, label: "low" },
  moderate: { min: 34, max: 66, label: "moderate" },
  high: { min: 67, max: 100, label: "high" },
} as const;

export const RANKING_MODES = ["fastest_realistic", "lowest_risk"] as const;
export const BAG_OPTIONS = ["carry_on", "checked"] as const;
export const RISK_PROFILES = ["balanced", "cautious"] as const;
export const AIRPORT_ARRIVAL_STYLES = ["standard", "early"] as const;
