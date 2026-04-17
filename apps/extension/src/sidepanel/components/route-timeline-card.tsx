import type { RankedRoute } from "@wayfare/shared";

type RouteTimelineCardProps = {
  route: RankedRoute | null;
};

export function RouteTimelineCard({ route }: RouteTimelineCardProps) {
  return (
    <section className="card">
      <div className="card__header">
        <h2>Route timeline</h2>
      </div>
      <div className="timeline">
        {route?.segments.map((segment) => (
          <div key={`${segment.from}-${segment.to}-${segment.type}`} className="timeline__row">
            <div className="timeline__bullet" />
            <div className="timeline__content">
              <div className="timeline__topline">
                <strong>
                  {segment.from} to {segment.to}
                </strong>
                <span>{segment.minutes}m</span>
              </div>
              <p className="supporting">
                {segment.type === "flight"
                  ? `${segment.carrier} ${segment.flightNumber ?? ""}`.trim()
                  : segment.distanceKm
                    ? `${segment.distanceKm.toFixed(0)} km`
                    : "Operational segment"}
              </p>
            </div>
          </div>
        )) ?? <p className="supporting">Your route will appear here after estimation.</p>}
      </div>
    </section>
  );
}
