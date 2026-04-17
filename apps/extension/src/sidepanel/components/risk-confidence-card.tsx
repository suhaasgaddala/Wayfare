import { minutesToLabel, type RankedRoute } from "@wayfare/shared";

type RiskConfidenceCardProps = {
  route: RankedRoute | null;
};

export function RiskConfidenceCard({ route }: RiskConfidenceCardProps) {
  const rangeWidth = route
    ? Math.max(route.etaRangeMinutes.p90 - route.etaRangeMinutes.p10, 1)
    : 0;

  return (
    <section className="card">
      <div className="card__header">
        <h2>Confidence</h2>
      </div>
      {route ? (
        <>
          <div className="confidence-bar">
            <div
              className="confidence-bar__fill"
              style={{ width: `${Math.min(100, 20 + route.risk.score)}%` }}
            />
          </div>
          <p className="supporting">
            {route.risk.label} risk with a {minutesToLabel(rangeWidth)} range between
            optimistic and pessimistic arrival.
          </p>
        </>
      ) : (
        <p className="supporting">
          Risk and confidence widen when airport processing, layovers, or rural last-mile access introduce more uncertainty.
        </p>
      )}
    </section>
  );
}
