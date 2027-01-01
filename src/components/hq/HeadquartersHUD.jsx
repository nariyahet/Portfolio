import { useEffect, useRef, useState } from "react";
import { Link } from "../../context/RouterContext";
import { ELEVATOR_FLOORS } from "../../hq/elevator/elevatorConfig";
import { getProjectBySlug } from "../../data/projects";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import OfficeInfoModal from "../office/OfficeInfoModal";
import BossMeetingDialog from "./BossMeetingDialog";
import OfficeDirectoryPanel from "./OfficeDirectoryPanel";
import InteractionPromptPill from "../shared/InteractionPromptPill";
import "../../styles/office.css";

function HeadquartersHUD({
  hudState,
  onSetViewMode,
  onWalkToEntrance,
  onEnterBuilding,
  onWalkToElevator,
  onBoardElevator,
  onSelectElevatorFloor,
  onExitElevator,
  onReturnToFloor1,
  onCloseFloorModal,
  onInspectStation,
  onEnterFloor5Office,
  onWalkFloor5Zone,
  onCloseFloor5Panel,
  onCloseFloor5Project,
  onToggleFloor5MeetingDoor,
  onCycleFloor5Slide,
  onToggleFloor5ProjectDetails,
  onExitFloor5Presentation,
  onStartFloor5ArrivalTour,
  onChooseFloor5Arrival,
  onDismissFloor5Arrival,
  onSetBossMeetingView,
  onCycleBossProject,
  onExitBossMeeting,
  onOpenFloor5ZoneFromBossMeeting,
  onOpenFloor5PanelFromBossMeeting,
  onCancelFloor5Navigation,
  onToggleReceptionDialog,
  onToggleDoors,
  onTriggerInteract,
  onVirtualMove,
  onZoom,
  onCycleQuality,
}) {
  const elev = hudState.elevator || {};
  const currentFloor = elev.currentFloor || 1;
  const displayFloor = elev.displayFloor || currentFloor;
  const targetFloor = elev.targetFloor || currentFloor;
  const isFloor1 = currentFloor === 1;
  const elevBusy = Boolean(elev.isBusy);
  const panelOpen = Boolean(elev.panelOpen);
  const floorModal = hudState.floorModal || null;
  const floor5OfficePanel = hudState.floor5OfficePanel || null;
  const floor5MeetingContext = hudState.floor5MeetingContext || null;
  const floor5Project = hudState.floor5ProjectSlug
    ? getProjectBySlug(hudState.floor5ProjectSlug)
    : null;
  const floor5Arrival = hudState.floor5Arrival || null;
  const floor5DirectoryLocation = hudState.floor5DirectoryLocation || null;
  const floor5ActiveNavigation = hudState.floor5ActiveNavigation || null;
  const floorStations = hudState.floorStations || [];
  const isMovingSequence =
    elev.state === "CLOSING" ||
    elev.state === "MOVING" ||
    elev.state === "ARRIVING";

  const [zonesMenuOpen, setZonesMenuOpen] = useState(false);

  const stationDialogRef = useRef(null);
  const elevatorDialogRef = useRef(null);
  const receptionDialogRef = useRef(null);
  const floor5ProjectRef = useRef(null);
  const zonesPopoverRef = useRef(null);

  useDialogFocus(Boolean(floorModal && !panelOpen), stationDialogRef);
  useDialogFocus(panelOpen, elevatorDialogRef);
  useDialogFocus(Boolean(hudState.receptionDialogOpen && !panelOpen), receptionDialogRef);
  useDialogFocus(Boolean(floor5Project && !panelOpen), floor5ProjectRef);

  useEffect(() => {
    if (
      currentFloor !== 5 ||
      isMovingSequence ||
      panelOpen ||
      floorModal ||
      floor5OfficePanel ||
      floor5Project
    ) {
      setZonesMenuOpen(false);
    }
  }, [
    currentFloor,
    isMovingSequence,
    panelOpen,
    floorModal,
    floor5OfficePanel,
    floor5Project,
  ]);

  useEffect(() => {
    if (!zonesMenuOpen) return undefined;
    const handlePointerDown = (event) => {
      if (
        zonesPopoverRef.current &&
        !zonesPopoverRef.current.contains(event.target) &&
        !event.target.closest?.(".hq-zones-toggle")
      ) {
        setZonesMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setZonesMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [zonesMenuOpen]);

  const currentFloorInfo =
    ELEVATOR_FLOORS.find((f) => f.floor === currentFloor) || ELEVATOR_FLOORS[0];
  const displayFloorInfo =
    ELEVATOR_FLOORS.find((f) => f.floor === displayFloor) || currentFloorInfo;

  const activeDisplayFloor =
    isMovingSequence || elev.state === "OPENING" ? displayFloor : currentFloor;
  const activeFloorInfo =
    ELEVATOR_FLOORS.find((f) => f.floor === activeDisplayFloor) || currentFloorInfo;

  const locationLabel =
    activeDisplayFloor > 1
      ? `Floor ${activeDisplayFloor} · ${activeFloorInfo.title}`
      : hudState.inElevatorAlcove
        ? "Floor 1 · Elevator Portal"
        : hudState.nearReception
          ? "Floor 1 · Reception Counter"
          : hudState.insideVestibule
            ? "Floor 1 · Grand Reception Lobby"
            : hudState.nearEntrance
              ? "Main Entrance Portal"
              : "HQ Exterior Plaza";

  const directionLabel =
    isMovingSequence && targetFloor > currentFloor
      ? "▲ GOING UP"
      : isMovingSequence && targetFloor < currentFloor
        ? "▼ GOING DOWN"
        : elev.state === "ARRIVING"
          ? "✓ ARRIVED"
          : "● SELECT FLOOR";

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
      <Link to="/portfolio" className="hq-skip-link">
        Skip 3D / Open 2D Portfolio
      </Link>
      <div className="hq-hud-top-wrap">
        <div className="hq-topbar">
        <div className="hq-brand">
          <span className="hq-brand-dot" aria-hidden="true" />
          <strong>HETNARIYA.DEV</strong>
          <span className="hq-brand-sub">
            10-Floor HQ · FL {String(displayFloor).padStart(2, "0")}{" "}
            {displayFloorInfo.title}
          </span>
        </div>

        <div className="hq-status-group">
          <span
            className="hq-floor-pill"
            aria-label={`Current elevator floor ${displayFloor} of 10`}
          >
            FL {String(displayFloor).padStart(2, "0")} / 10
          </span>

          {isMovingSequence ? (
            <span className="hq-chip-btn is-active">
              In Transit → Floor {String(targetFloor).padStart(2, "0")}
            </span>
          ) : isFloor1 ? (
            <>
              <button
                type="button"
                className={`hq-chip-btn ${hudState.viewMode === "overview" ? "is-active" : ""}`}
                disabled={elevBusy || panelOpen}
                onClick={() => onSetViewMode("overview")}
              >
                Exterior Overview
              </button>

              <button
                type="button"
                className={`hq-chip-btn ${hudState.viewMode === "entrance" ? "is-active" : ""}`}
                disabled={elevBusy || panelOpen}
                onClick={() => onSetViewMode("entrance")}
              >
                Entrance View
              </button>

              <button
                type="button"
                className={`hq-chip-btn ${hudState.viewMode === "lobby" ? "is-active" : ""}`}
                disabled={elevBusy || panelOpen}
                onClick={() => onSetViewMode("lobby")}
              >
                Lobby View
              </button>

              <button
                type="button"
                className="hq-chip-btn is-accent"
                disabled={elevBusy}
                onClick={
                  hudState.insideVestibule
                    ? onBoardElevator
                    : hudState.nearEntrance
                      ? onEnterBuilding
                      : onWalkToEntrance
                }
              >
                {hudState.insideVestibule
                  ? "Enter Elevator"
                  : hudState.nearEntrance
                    ? "Enter Reception Lobby"
                    : "Walk to Entrance"}
              </button>

              {hudState.insideVestibule && (
                <button
                  type="button"
                  className={`hq-chip-btn ${hudState.receptionDialogOpen ? "is-active" : ""}`}
                  disabled={elevBusy}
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
                disabled={elevBusy}
                onClick={onToggleDoors}
              >
                {hudState.doorsOpen ? "Doors: Open" : "Open Doors"}
              </button>
            </>
          ) : (
            <>
              {currentFloor === 5 && (
                <button
                  type="button"
                  className={`hq-chip-btn hq-zones-toggle ${zonesMenuOpen ? "is-active" : ""}`}
                  aria-expanded={zonesMenuOpen}
                  aria-haspopup="menu"
                  disabled={elevBusy || panelOpen}
                  onClick={() => setZonesMenuOpen((prev) => !prev)}
                >
                  Zones ▾
                </button>
              )}
              <button
                type="button"
                className="hq-chip-btn is-accent"
                disabled={elevBusy}
                onClick={onBoardElevator}
              >
                Return to Elevator
              </button>
              <button
                type="button"
                className="hq-chip-btn"
                disabled={elevBusy}
                onClick={onReturnToFloor1}
              >
                Return to Floor 1 Lobby
              </button>
            </>
          )}

          <button
            type="button"
            className="hq-chip-btn hq-quality-pill"
            onClick={onCycleQuality}
            title="Switch graphics quality preset (High / Medium / Low)"
            aria-label={`Quality preset ${hudState.qualityTier}. Click to switch.`}
          >
            Quality: {hudState.qualityTier}
          </button>

          <Link to="/office" className="hq-chip-btn">
            Direct Floor 5 (/office)
          </Link>

          <Link to="/portfolio" className="hq-chip-btn hq-portfolio-btn">
            View 2D Portfolio
          </Link>
        </div>
        </div>

        {currentFloor === 5 && zonesMenuOpen && !isMovingSequence && !panelOpen && (
        <div
          ref={zonesPopoverRef}
          className="hq-zones-popover hq-hud-input-guard"
          role="menu"
          aria-label="Floor 5 Main Portfolio Office Zones"
        >
          <div className="hq-zones-popover-head">
            <span>FLOOR 05 · OFFICE ZONES</span>
            <button
              type="button"
              className="hq-zones-popover-close"
              onClick={() => setZonesMenuOpen(false)}
              aria-label="Close zones menu"
            >
              ×
            </button>
          </div>
          <div className="hq-zones-popover-list">
            <button
              type="button"
              role="menuitem"
              className="hq-zone-menu-btn is-primary"
              onClick={() => {
                setZonesMenuOpen(false);
                onStartFloor5ArrivalTour?.();
              }}
            >
              ▶ Guided Arrival Tour
            </button>
            {!hudState.floor5InOffice ? (
              <button
                type="button"
                role="menuitem"
                className="hq-zone-menu-btn is-primary"
                onClick={() => {
                  setZonesMenuOpen(false);
                  onEnterFloor5Office?.();
                }}
              >
                <span>Enter Main Portfolio Office</span>
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                className="hq-zone-menu-btn"
                onClick={() => {
                  setZonesMenuOpen(false);
                  onWalkFloor5Zone?.("lobby");
                }}
              >
                <span>← Floor 5 Lobby</span>
                <span aria-hidden="true">↩</span>
              </button>
            )}
            {[
              { id: "reception", label: "Lobby Reception" },
              { id: "about", label: "Private Offices (About)" },
              { id: "skills", label: "Workstations (Skills)" },
              { id: "projects", label: "Conference Room (Projects)" },
              { id: "services", label: "Rear Lounge (Services)" },
              { id: "contact", label: "CEO Office (Contact)" },
            ].map((z) => (
              <button
                key={z.id}
                type="button"
                role="menuitem"
                className="hq-zone-menu-btn"
                onClick={() => {
                  setZonesMenuOpen(false);
                  onWalkFloor5Zone?.(z.id);
                }}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>
        )}
      </div>

      {currentFloor === 5 &&
        !isMovingSequence &&
        !panelOpen &&
        !floorModal &&
        !floor5OfficePanel &&
        !floor5Project &&
        !floor5Arrival?.popup &&
        floor5Arrival?.phase !== "WALKING_TO_RECEPTION" && (
          <OfficeDirectoryPanel
            currentLocation={floor5DirectoryLocation}
            activeNavigation={floor5ActiveNavigation}
            onSelectDestination={(zoneId) => onWalkFloor5Zone?.(zoneId)}
            onCancelNavigation={() => onCancelFloor5Navigation?.()}
          />
        )}

      {elev.statusNote && !panelOpen && (
        <div className="hq-hud-middle">
          <div className="hq-elev-banner" role="status" aria-live="polite">
            <span className="hq-elev-banner-floor">
              FL {String(displayFloor).padStart(2, "0")}
            </span>
            <span>{elev.statusNote}</span>
          </div>
        </div>
      )}

      {hudState.activeHint &&
        !hudState.receptionDialogOpen &&
        !panelOpen &&
        !elev.statusNote &&
        !floorModal &&
        !floor5OfficePanel &&
        !floor5Project &&
        !floor5Arrival?.popup &&
        floor5Arrival?.phase !== "WALKING_TO_RECEPTION" &&
        floor5Arrival?.phase !== "ESCORT_STANDING" &&
        floor5Arrival?.phase !== "ESCORT_GUIDING" &&
        floor5Arrival?.phase !== "ESCORT_KNOCKING" &&
        floor5Arrival?.phase !== "ENTERING_BOSS" && (
        <div className="hq-hud-middle">
          <InteractionPromptPill
            hintId={hudState.activeHint.id}
            title={hudState.activeHint.title}
            actionText={hudState.activeHint.actionText}
            onClick={onTriggerInteract}
            className="hq-hint-pill"
          />
        </div>
      )}

      {floorModal && !panelOpen && (
        <div
          ref={stationDialogRef}
          tabIndex={-1}
          className="hq-station-modal hq-hud-input-guard"
          role="dialog"
          aria-modal="true"
          aria-label={floorModal.title}
        >
          <div className="hq-dialog-header">
            <div className="hq-station-head-meta">
              <span className="hq-dialog-eyebrow">{floorModal.eyebrow}</span>
              <h2>{floorModal.title}</h2>
              {floorModal.badge && (
                <span className="hq-station-badge">{floorModal.badge}</span>
              )}
            </div>
            <button
              type="button"
              className="hq-dialog-close"
              onClick={onCloseFloorModal}
              aria-label="Close floor information panel"
            >
              ×
            </button>
          </div>

          {floorModal.image && (
            <div className="hq-station-preview">
              <img src={floorModal.image} alt={floorModal.title} />
            </div>
          )}

          <p className="hq-dialog-copy">{floorModal.description}</p>

          {Array.isArray(floorModal.highlights) && floorModal.highlights.length > 0 && (
            <ul className="hq-station-list">
              {floorModal.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          {Array.isArray(floorModal.tags) && floorModal.tags.length > 0 && (
            <div className="hq-station-tags">
              {floorModal.tags.map((tag) => (
                <span key={tag} className="hq-station-tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="hq-dialog-actions">
            {Array.isArray(floorModal.links) &&
              floorModal.links.map((linkItem) =>
                linkItem.to ? (
                  <Link
                    key={linkItem.to + linkItem.label}
                    to={linkItem.to}
                    className="hq-dialog-btn is-primary"
                  >
                    {linkItem.label}
                  </Link>
                ) : (
                  <a
                    key={linkItem.href}
                    href={linkItem.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hq-dialog-btn"
                  >
                    {linkItem.label}
                  </a>
                ),
              )}
            <button
              type="button"
              className="hq-dialog-btn"
              onClick={onCloseFloorModal}
            >
              Close (Esc)
            </button>
          </div>
        </div>
      )}

      {panelOpen && (
        <aside
          ref={elevatorDialogRef}
          tabIndex={-1}
          className="hq-elevator-panel hq-hud-input-guard"
          role="dialog"
          aria-modal="true"
          aria-label="Elevator Floor Selection Panel"
        >
          <div className="hq-elevator-header">
            <div className="hq-elevator-readout">
              <span className="hq-elevator-digits">
                {String(displayFloor).padStart(2, "0")}
              </span>
              <div className="hq-elevator-readout-meta">
                <strong>{directionLabel}</strong>
                <span>
                  {elev.statusNote ||
                    `Current: Floor ${currentFloor} — ${currentFloorInfo.title}`}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="hq-dialog-close"
              disabled={elevBusy}
              onClick={onExitElevator}
              aria-label="Exit elevator cabin"
            >
              ×
            </button>
          </div>

          <div
            className="hq-floor-grid"
            role="group"
            aria-label="Select elevator destination floor 1 to 10"
          >
            {[...ELEVATOR_FLOORS].reverse().map((floorItem) => {
              const isCurrent = floorItem.floor === currentFloor;
              const isTarget =
                isMovingSequence && floorItem.floor === targetFloor;
              return (
                <button
                  key={floorItem.floor}
                  type="button"
                  disabled={elevBusy}
                  aria-pressed={isTarget || isCurrent}
                  className={`hq-floor-btn ${isCurrent ? "is-current" : ""} ${isTarget ? "is-target" : ""}`}
                  onClick={() => onSelectElevatorFloor(floorItem.floor)}
                >
                  <span className="hq-floor-num">
                    {String(floorItem.floor).padStart(2, "0")}
                  </span>
                  <span className="hq-floor-meta">
                    <strong>{floorItem.title}</strong>
                    <small>{floorItem.statusLabel}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hq-elevator-footer">
            <button
              type="button"
              className="hq-dialog-btn"
              disabled={elevBusy}
              onClick={onExitElevator}
            >
              {isMovingSequence ? "In Transit..." : "Exit Cabin (Esc)"}
            </button>
            <button
              type="button"
              className="hq-dialog-btn"
              disabled={elevBusy || isFloor1}
              onClick={() => onSelectElevatorFloor(1)}
            >
              Floor 1 Lobby
            </button>
          </div>
        </aside>
      )}

      {hudState.receptionDialogOpen && (
        <div
          ref={receptionDialogRef}
          tabIndex={-1}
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
            Feel free to explore the Floor 1 luxury waiting lounges or step
            directly into the headquarters elevator to travel across Floors
            1–10.
          </p>

          <div className="hq-dialog-actions">
            <button
              type="button"
              className="hq-dialog-btn is-primary"
              onClick={onBoardElevator}
            >
              Board Elevator (Floors 1–10) →
            </button>
            <button
              type="button"
              className="hq-dialog-btn"
              onClick={onWalkToElevator}
            >
              Walk to Elevator Doors →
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
        {!(!isMovingSequence && currentFloor === 5) && (
          <div className="hq-caption-card">
            <div className="hq-caption-meta">
              {isMovingSequence
                ? `Elevator Transit · Target FL ${String(targetFloor).padStart(2, "0")}`
                : locationLabel}
            </div>
            <strong>
              {isMovingSequence
                ? `Traveling to Floor ${String(targetFloor).padStart(2, "0")} — ${elev.targetFloorTitle || activeFloorInfo.title}`
                : activeDisplayFloor > 1
                  ? `Floor ${activeDisplayFloor} — ${activeFloorInfo.title}`
                  : hudState.insideVestibule
                    ? "Floor 1 — Grand Reception Lobby"
                    : "Corporate Headquarters — Ground Plaza"}
            </strong>
            <p>
              {isMovingSequence
                ? `Doors secured while the elevator travels to Floor ${String(targetFloor).padStart(2, "0")}.`
                : activeDisplayFloor > 1
                  ? `${activeFloorInfo.subtitle} · Walk around to inspect displays (E / Click) or return to the Elevator.`
                  : hudState.insideVestibule
                    ? "Speak with the Receptionist (E), explore the waiting lounges, or step into the left-side Elevator Bank to travel Floors 1–10."
                    : "Explore the 10-story Titanium Graphite headquarters exterior, walk through the automated glass doors, and ride the elevator."}
            </p>
            {!isMovingSequence && !isFloor1 && currentFloor !== 5 && floorStations.length > 0 && (
              <div className="hq-station-quickstrip" aria-label="Floor stations">
                {floorStations.slice(0, 6).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className="hq-station-chip"
                    onClick={() => onInspectStation(st.id)}
                  >
                    {st.title}
                  </button>
                ))}
              </div>
            )}
            <span className="hq-controls-hint">
              WASD move · Drag orbit · Wheel zoom · E interact · Esc exit
            </span>
          </div>
        )}

        {currentFloor === 5 && floor5MeetingContext && !panelOpen && (
          <div
            className="meeting-room-hud"
            role="region"
            aria-label={`${floor5MeetingContext.roomLabel} presentation controls`}
          >
            <button
              type="button"
              className="meeting-hud-btn"
              onClick={() => onCycleFloor5Slide?.(-1)}
              aria-label="Previous presentation slide"
            >
              ◀ PREV
            </button>
            <button
              type="button"
              className={`meeting-hud-btn ${floor5MeetingContext.detailsOpen ? "is-active" : "is-primary"}`}
              onClick={() => onToggleFloor5ProjectDetails?.()}
            >
              CASE STUDY
            </button>
            <button
              type="button"
              className="meeting-hud-btn"
              onClick={() => onCycleFloor5Slide?.(1)}
              aria-label="Next presentation slide"
            >
              NEXT ▶
            </button>
            <button
              type="button"
              className="meeting-hud-btn is-exit"
              onClick={() => onExitFloor5Presentation?.()}
              aria-label="Exit meeting presentation"
            >
              EXIT
            </button>
          </div>
        )}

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
      {currentFloor === 5 &&
        floor5Arrival?.popup === "reception" &&
        !panelOpen &&
        !floor5OfficePanel &&
        !floor5Project && (
          <div
            className={`lux-speech-bubble ${floor5Arrival.receptionAnchor ? "is-anchored" : ""}`}
            style={
              floor5Arrival.receptionAnchor
                ? {
                    left: `${floor5Arrival.receptionAnchor.x}px`,
                    top: `${floor5Arrival.receptionAnchor.y}px`,
                    "--tail-top": `${floor5Arrival.receptionAnchor.tailTop || 56}px`,
                  }
                : undefined
            }
            role="dialog"
            aria-label="Receptionist Greeting"
          >
            <div className="lux-speech-head">
              <span className="lux-speech-eyebrow">RECEPTIONIST · FRONT DESK</span>
              <button
                type="button"
                className="lux-speech-close"
                onClick={() => onDismissFloor5Arrival?.()}
                aria-label="Close receptionist greeting"
              >
                ×
              </button>
            </div>
            <h2 className="lux-speech-title">Hello! How are you?</h2>
            <p className="lux-speech-copy">
              Welcome to HetNariya.dev! Where would you like me to guide you?
            </p>
            <div className="lux-speech-grid">
              {[
                { id: "offices", label: "Private Offices" },
                { id: "workstations", label: "Workstations" },
                { id: "conference", label: "Conference Room" },
                { id: "lounge", label: "Rear Lounge" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="lux-speech-opt"
                  onClick={() => onChooseFloor5Arrival?.(opt.id)}
                >
                  {opt.label} ↗
                </button>
              ))}
            </div>
            <div className="lux-speech-footer">
              <button
                type="button"
                className="lux-speech-cta"
                onClick={() => onChooseFloor5Arrival?.("boss")}
              >
                Meet the Boss — CEO Office ↗
              </button>
              <button
                type="button"
                className="lux-speech-skip"
                onClick={() => onChooseFloor5Arrival?.("explore")}
              >
                Just exploring ↗
              </button>
            </div>
            <span className="lux-speech-tail" aria-hidden="true" />
          </div>
        )}

      {currentFloor === 5 &&
        floor5Arrival?.popup === "boss" &&
        !panelOpen &&
        !floor5OfficePanel &&
        !floor5Project && (
          <BossMeetingDialog
            floor5Arrival={floor5Arrival}
            onSetMeetingView={onSetBossMeetingView}
            onCycleProject={onCycleBossProject}
            onDismiss={onDismissFloor5Arrival}
            onExitMeeting={onExitBossMeeting}
            onOpenZone={onOpenFloor5ZoneFromBossMeeting}
            onOpenPanel={onOpenFloor5PanelFromBossMeeting}
          />
        )}

      {floor5OfficePanel === "reception" && !panelOpen && (
        <div
          className="office-interaction-card office-hud-input-guard"
          role="dialog"
          aria-modal="true"
          aria-label="Floor 5 Lobby Reception Concierge"
        >
          <div className="office-interaction-header">
            <div>
              <span className="office-interaction-eyebrow">FLOOR 05 LOBBY · CONCIERGE RECEPTION</span>
              <h2>How can I help you explore?</h2>
            </div>
            <button
              type="button"
              className="office-interaction-close"
              onClick={() => onCloseFloor5Panel?.()}
              aria-label="Close reception dialog"
            >
              ×
            </button>
          </div>
          <p className="office-interaction-copy">
            Walk straight into any department or jump directly to a portfolio station.
          </p>
          <div className="office-reception-actions">
            {!hudState.floor5InOffice && (
              <button
                type="button"
                className="office-reception-opt"
                onClick={() => {
                  onCloseFloor5Panel?.();
                  onEnterFloor5Office?.();
                }}
              >
                Enter Main Portfolio Office →
              </button>
            )}
            {[
              { id: "about", label: "About Het Nariya" },
              { id: "skills", label: "Skills & Tech Stack" },
              { id: "projects", label: "Executive Project Boardroom" },
              { id: "services", label: "Services & Experience" },
              { id: "contact", label: "CEO Office & Contact" },
            ].map((dest) => (
              <button
                key={dest.id}
                type="button"
                className="office-reception-opt"
                onClick={() => {
                  onCloseFloor5Panel?.();
                  onWalkFloor5Zone?.(dest.id);
                }}
              >
                {dest.label} →
              </button>
            ))}
          </div>
        </div>
      )}

      {floor5OfficePanel && floor5OfficePanel !== "reception" && !panelOpen && (
        <OfficeInfoModal
          panelId={floor5OfficePanel}
          onClose={() => onCloseFloor5Panel?.()}
        />
      )}

      {floor5Project && !panelOpen && (
        <div
          ref={floor5ProjectRef}
          tabIndex={-1}
          className="office-interaction-card office-project-modal office-hud-input-guard"
          role="dialog"
          aria-modal="true"
          aria-label={`${floor5Project.title} presentation preview`}
        >
          <div className="office-interaction-header">
            <div>
              <span className="office-interaction-eyebrow">{floor5Project.type}</span>
              <h2>{floor5Project.title}</h2>
            </div>
            <button
              type="button"
              className="office-interaction-close"
              onClick={() => onCloseFloor5Project?.()}
              aria-label="Close project preview"
            >
              ×
            </button>
          </div>
          {floor5Project.image && (
            <div className="office-project-thumb">
              <img src={floor5Project.image} alt={`${floor5Project.title} screenshot`} />
            </div>
          )}
          <p className="office-interaction-copy">{floor5Project.description}</p>
          <div className="office-project-techs">
            {floor5Project.technologies.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
          <div className="office-project-links">
            <Link to={`/projects/${floor5Project.slug}`} className="office-btn office-btn-primary">
              View Case Study →
            </Link>
            <button
              type="button"
              className="office-btn office-btn-ghost"
              onClick={() => onCloseFloor5Project?.()}
            >
              Close (Esc)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeadquartersHUD;
