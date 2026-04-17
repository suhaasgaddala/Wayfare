export default function HomePage() {
  return (
    <main>
      <section className="shell">
        <p className="eyebrow">Wayfare ETA Engine</p>
        <h1>Chrome extension backend for realistic door-to-door international arrival estimates.</h1>
        <p className="lede">
          This service exposes route handlers for profile validation, destination
          normalization, and heuristic-backed trip estimation. The current build
          is mocked/live-ready: provider seams are in place, while fallback
          heuristics generate usable estimates without external API keys.
        </p>
        <ul className="list">
          <li>
            Health check: <span className="code">GET /api/v1/health</span>
          </li>
          <li>
            Validate home: <span className="code">POST /api/v1/profile/validate-home</span>
          </li>
          <li>
            Estimate trip: <span className="code">POST /api/v1/trips/estimate</span>
          </li>
        </ul>
      </section>
    </main>
  );
}
