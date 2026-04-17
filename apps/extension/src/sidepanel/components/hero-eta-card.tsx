import { minutesToLabel, type RankedRoute } from "@wayfare/shared";
import { ModeToggle } from "./mode-toggle";

type HeroEtaCardProps = {
  route: RankedRoute | null;
  rankingMode: "fastest_realistic" | "lowest_risk";
  onRefresh: () => void;
  onModeChange: (mode: "fastest_realistic" | "lowest_risk") => void;
  disabled?: boolean;
};

export function HeroEtaCard({
  route,
  rankingMode,
  onRefresh,
  onModeChange,
  disabled,
}: HeroEtaCardProps) {
  return (
    <section className="card hero-card">
      <div className="hero-card__topline">
        <span className="eyebrow">Door-to-door ETA</span>
        <ModeToggle value={rankingMode} onChange={onModeChange} />
      </div>
      <div className="hero-card__hero">
        <div>
          <p className="hero-card__metric">
            {route ? minutesToLabel(route.totalEtaMinutes) : "--"}
          </p>
          <p className="supporting">
            {route
              ? `Range ${minutesToLabel(route.etaRangeMinutes.p10)} to ${minutesToLabel(route.etaRangeMinutes.p90)}`
              : "Estimate how long it would really take if you left now."}
          </p>
        </div>
        <span className={`risk-chip risk-chip--${route?.risk.label ?? "moderate"}`}>
          {route ? `${route.risk.label} risk` : "awaiting estimate"}
        </span>
      </div>
      <p className="hero-card__reasoning">
        {route?.reasoningSummary ??
          "Wayfare combines road access, airport processing, flight timing, and arrival friction into one realistic travel time."}
      </p>
      <div className="button-row">
        <button className="primary-button" onClick={onRefresh} type="button" disabled={disabled}>
          {route ? "Refresh" : "Estimate trip"}
        </button>
      </div>
    </section>
  );
}
