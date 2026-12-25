import { Link } from "../../context/RouterContext";

function HeadquartersHUD({
  hudState,
  onSetViewMode,
  onWalkToEntrance,
  onEnterBuilding,
  onWalkToElevator,
  onToggleReceptionDialog,
  onToggleDoors,
  onTriggerInteract,
  onVirtualMove,
  onZoom,
}) {
  const locationLabel = hudState.inElevatorAlcove
    ? "Floor 1 · Elevator Bank Alcove"
    : hudState.nearReception
      ? "Floor 1 · Reception Counter"
      : hudState.insideVestibule
        ? "Floor 1 · Grand Reception Lobby"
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
          <span className="hq-brand-sub">10-Floor HQ · Floor 1 Reception</span>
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
            className={`hq-chip-btn ${hudState.viewMode === "lobby" ? "is-active" : ""}`}
            onClick={() => onSetViewMode("lobby")}
          >
            Lobby View
          </button>

          <button
            type="button"
            className="hq-chip-btn is-accent"
            onClick={
              hudState.insideVestibule
                ? onWalkToElevator
                : hudState.nearEntrance
                  ? onEnterBuilding
                  : onWalkToEntrance
            }
          >
            {hudState.insideVestibule
              ? "Elevator Alcove"
              : hudState.nearEntrance
                ? "Enter Reception Lobby"
                : "Walk to Entrance"}
          </button>

          {hudState.insideVestibule && (
            <button
              type="button"
              className={`hq-chip-btn ${hudState.receptionDialogOpen ? "is-active" : ""}`}
              onClick={() =>
                onToggleReceptionDialog(!hudState.receptionDialogOpen)
              }
            >
              {hudState.receptionDialogOpen ? "Close Reception" : "Reception Desk"}
            </button>
          )}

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

      {hudState.activeHint && !hudState.receptionDialogOpen && (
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

      {hudState.receptionDialogOpen && (
        <div
          className="hq-dialog-card hq-hud-input-guard"
          role="dialog"
          aria-modal="true"
          aria-label="Floor 1 Reception Desk"
        >
          <div className="hq-dialog-header">
            <div>
              <span className="hq-dialog-eyebrow">FLOOR 1 · RECEPTION DESK</span>
              <h2>Welcome to Het Nariya Headquarters. How may I assist you?</h2>
            </div>
            <button
              type="button"
              className="hq-dialog-close"
              onClick={() => onToggleReceptionDialog(false)}
              aria-label="Close reception dialog"
            >
              ×
            </button>
          </div>

          <p className="hq-dialog-copy">
            Feel free to explore the Floor 1 luxury waiting lounges or inspect
            the rear Elevator Bank Alcove (interactive 10-floor elevator access
            is scheduled for Phase 3).
          </p>

          <div className="hq-dialog-actions">
            <button
              type="button"
              className="hq-dialog-btn is-primary"
              onClick={onWalkToElevator}
            >
              Walk to Elevator Bank Alcove →
            </button>
            <Link to="/office" className="hq-dialog-btn">
              Visit Direct Floor 5 Office (/office) →
            </Link>
            <Link to="/portfolio" className="hq-dialog-btn">
              Open Traditional 2D Portfolio →
            </Link>
            <button
              type="button"
              className="hq-dialog-btn"
              onClick={() => onToggleReceptionDialog(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className="hq-hud-bottom">
        <div className="hq-caption-card">
          <div className="hq-caption-meta">{locationLabel}</div>
          <strong>
            {hudState.insideVestibule
              ? "Floor 1 — Grand Reception Lobby"
              : "Corporate Headquarters — Ground Plaza"}
          </strong>
          <p>
            {hudState.insideVestibule
              ? "Speak with the Receptionist (E), explore the waiting lounges, or walk past the side aisles to inspect the Elevator Alcove."
              : "Explore the 10-story Titanium Graphite headquarters exterior, walk through the automated glass doors, and step into Floor 1 Reception."}
          </p>
          <span className="hq-controls-hint">
            WASD / Arrows walk · Drag orbit · Wheel zoom · E interact · Esc overview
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
