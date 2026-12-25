import { Link } from "../../context/RouterContext";

function HeadquartersHUD({
  hudState,
  onSetViewMode,
  onWalkToEntrance,
  onEnterBuilding,
  onToggleDoors,
  onTriggerInteract,
  onVirtualMove,
  onZoom,
}) {
  const locationLabel = hudState.insideVestibule
    ? "Ground Atrium Threshold (Phase 1)"
    : hudState.nearEntrance
      ? "Main Entrance Portal"
      : "HQ Exterior Plaza";

  const bindTouchDir = (f, r) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      onVirtualMove(f, r);
    },
    onPointerUp: () => onVirtualMove(0, 0),
    onPointerLeave: () => onVirtualMove(0, 0),
    onPointerCancel: () => onVirtualMove(0, 0),
  });

  return (
    <div className="hq-hud" aria-label="Headquarters Building Controls">
      <div className="hq-topbar">
        <div className="hq-brand">
          <span className="hq-brand-dot" aria-hidden="true" />
          <strong>HETNARIYA.DEV</strong>
          <span className="hq-brand-sub">10-Floor HQ · Floor 1 Exterior</span>
        </div>

        <div className="hq-status-group">
          <button
            type="button"
            className={`hq-chip-btn ${hudState.viewMode === "overview" ? "is-active" : ""}`}
            onClick={() => onSetViewMode("overview")}
          >
            Exterior Overview
          </button>

          <button
            type="button"
            className={`hq-chip-btn ${hudState.viewMode === "entrance" ? "is-active" : ""}`}
            onClick={() => onSetViewMode("entrance")}
          >
            Entrance View
          </button>

          <button
            type="button"
            className="hq-chip-btn is-accent"
            onClick={hudState.nearEntrance ? onEnterBuilding : onWalkToEntrance}
          >
            {hudState.nearEntrance ? "Enter Vestibule" : "Walk to Entrance"}
          </button>

          <button
            type="button"
            className={`hq-chip-btn ${hudState.doorsOpen ? "is-active" : ""}`}
            aria-pressed={hudState.doorsOpen}
            onClick={onToggleDoors}
          >
            {hudState.doorsOpen ? "Doors: Open" : "Open Doors"}
          </button>

          <span className="hq-quality-pill">
            Quality: {hudState.qualityTier}
          </span>

          <Link to="/office" className="hq-chip-btn">
            Direct Floor 5 (/office)
          </Link>

          <Link to="/portfolio" className="hq-chip-btn hq-portfolio-btn">
            View 2D Portfolio
          </Link>
        </div>
      </div>

      {hudState.activeHint && (
        <div className="hq-hud-middle">
          <button
            type="button"
            className="hq-hint-pill"
            onClick={onTriggerInteract}
          >
            <span className="hq-hint-key">E</span>
            <span className="hq-hint-text">
              <strong>{hudState.activeHint.title}</strong>
              <small>{hudState.activeHint.actionText}</small>
            </span>
          </button>
        </div>
      )}

      <div className="hq-hud-bottom">
        <div className="hq-caption-card">
          <div className="hq-caption-meta">{locationLabel}</div>
          <strong>Corporate Headquarters — Ground Plaza</strong>
          <p>
            Explore the 10-story Titanium Graphite headquarters exterior, walk up
            to the automated glass doors, and step into the atrium threshold.
          </p>
          <span className="hq-controls-hint">
            WASD / Arrows walk · Drag orbit · Wheel zoom · E open doors · Esc overview
          </span>
        </div>

        <div className="hq-bottom-right">
          <div
            className="hq-touch-pad hq-hud-input-guard"
            aria-label="Touch movement controls"
          >
            <button
              type="button"
              className="hq-dpad-btn hq-dpad-up"
              aria-label="Walk forward"
              {...bindTouchDir(1, 0)}
            >
              ↑
            </button>
            <button
              type="button"
              className="hq-dpad-btn hq-dpad-left"
              aria-label="Walk left"
              {...bindTouchDir(0, -1)}
            >
              ←
            </button>
            <button
              type="button"
              className="hq-dpad-btn hq-dpad-down"
              aria-label="Walk backward"
              {...bindTouchDir(-1, 0)}
            >
              ↓
            </button>
            <button
              type="button"
              className="hq-dpad-btn hq-dpad-right"
              aria-label="Walk right"
              {...bindTouchDir(0, 1)}
            >
              →
            </button>
          </div>

          <div className="hq-zoom-controls">
            <button
              type="button"
              className="hq-btn hq-btn-secondary hq-zoom-btn"
              onClick={() => onZoom(-3.2)}
              aria-label="Zoom in"
            >
              +
            </button>
            <button
              type="button"
              className="hq-btn hq-btn-secondary hq-zoom-btn"
              onClick={() => onZoom(3.2)}
              aria-label="Zoom out"
            >
              −
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeadquartersHUD;
