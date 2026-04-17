import type { RawPlaceContext, SavedProfile } from "@wayfare/shared";

type DestinationHeaderProps = {
  destination: RawPlaceContext | null;
  profile: SavedProfile;
  onChangeHome: () => void;
};

export function DestinationHeader({
  destination,
  profile,
  onChangeHome,
}: DestinationHeaderProps) {
  return (
    <section className="card header-card">
      <div className="header-card__meta">
        <span className="eyebrow">Detected destination</span>
        <button className="ghost-button" onClick={onChangeHome} type="button">
          Change home
        </button>
      </div>
      <h1>{destination?.rawName ?? "Open a Google Maps place"}</h1>
      <p className="supporting">
        {destination?.rawAddress ??
          "Wayfare watches Maps place pages and builds a realistic arrival estimate from your saved home."}
      </p>
      <div className="pill-row">
        <span className={`chip chip--${destination?.confidence ?? "low"}`}>
          {destination ? `${destination.confidence} confidence` : "waiting"}
        </span>
        <span className="chip chip--muted">
          from {profile.homeAddress || "saved home"}
        </span>
      </div>
    </section>
  );
}
