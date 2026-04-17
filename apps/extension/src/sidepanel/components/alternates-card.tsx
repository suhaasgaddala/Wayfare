import { minutesToLabel, type RankedRoute } from "@wayfare/shared";

type AlternatesCardProps = {
  routes: RankedRoute[];
};

export function AlternatesCard({ routes }: AlternatesCardProps) {
  if (routes.length === 0) {
    return null;
  }

  return (
    <section className="card">
      <div className="card__header">
        <h2>Alternates</h2>
      </div>
      <div className="stack">
        {routes.map((route) => (
          <div key={route.routeId} className="alternate-row">
            <div>
              <strong>{route.segments.map((segment) => segment.to).join(" -> ")}</strong>
              <p className="supporting">{route.reasoningSummary}</p>
            </div>
            <span>{minutesToLabel(route.totalEtaMinutes)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
