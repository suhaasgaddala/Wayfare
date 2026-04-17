import { minutesToLabel, type RankedRoute } from "@wayfare/shared";

type TripBreakdownCardProps = {
  route: RankedRoute | null;
};

export function TripBreakdownCard({ route }: TripBreakdownCardProps) {
  return (
    <section className="card">
      <div className="card__header">
        <h2>Where the time goes</h2>
      </div>
      <div className="stack">
        {route?.breakdown.map((item) => (
          <details key={item.key} className="breakdown-row" open>
            <summary>
              <span>{item.label}</span>
              <strong>{minutesToLabel(item.minutes)}</strong>
            </summary>
            <p className="supporting">Confidence: {item.confidence ?? "medium"}</p>
          </details>
        )) ?? <p className="supporting">We’ll break down the estimate into airport, flight, and last-mile time once a route is available.</p>}
      </div>
    </section>
  );
}
