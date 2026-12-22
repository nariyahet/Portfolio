import { Link } from "../../context/RouterContext";
import { OFFICE_ZONES } from "../../office/config/officeZones";

function OfficeFallback({ onExit }) {
  return (
    <div className="office-fallback" role="region" aria-label="3D Office Fallback">
      <div className="office-fallback-card">
        <span className="office-fallback-eyebrow">3D VIEWPORT UNAVAILABLE</span>
        <h1>Interactive 3D Office Fallback</h1>
        <p>
          WebGL could not be initialized in this browser session. You can still
          explore every portfolio area directly using the links below.
        </p>

        <div className="office-fallback-grid">
          {OFFICE_ZONES.map((zone) => (
            <Link
              key={zone.id}
              to={zone.portfolioPath}
              className="office-fallback-zone"
            >
              <strong>{zone.label}</strong>
              <span>{zone.captionTitle}</span>
            </Link>
          ))}
        </div>

        <button
          type="button"
          className="office-btn office-btn-primary"
          onClick={onExit}
        >
          Return to Portfolio
        </button>
      </div>
    </div>
  );
}

export default OfficeFallback;
