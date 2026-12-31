import { useRef } from "react";
import { Link } from "../../context/RouterContext";
import projects, { getProjectBySlug } from "../../data/projects";
import { OFFICE_ZONES } from "../../office/config/officeZones";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import OfficeInfoModal from "./OfficeInfoModal";

function OfficeHUD({
  hudState,
  onSelectZone,
  onGuideToZone,
  onSelectPanel,
  onTriggerHint,
  onStartTour,
  onPauseTour,
  onResumeTour,
  onSkipTour,
  onEnterFreeExplore,
  onScrubProgress,
  onTogglePause,
  onReturnToScroll,
  onToggleGate,
  onToggleReception,
  onSelectProject,
  onToggleMeetingDoor,
  onCycleSlide,
  onToggleProjectDetails,
  onZoom,
  onExit,
  onReturnToHQ,
  onCycleQuality,
}) {
  const activeZone = OFFICE_ZONES[hudState.zoneIndex] || OFFICE_ZONES[0];
  const meetingCtx = hudState.meetingRoomContext || null;
  const selectedProject = hudState.selectedProjectSlug
    ? getProjectBySlug(hudState.selectedProjectSlug)
    : null;
  const hasModalOpen = Boolean(
    hudState.receptionOpen || selectedProject || hudState.activePanel,
  );

  const tourActive =
    hudState.tourStatus === "running" || hudState.tourStatus === "paused";

  const modeLabel = hudState.paused
    ? "Paused"
    : tourActive
      ? `Guided Tour (${hudState.zoneIndex + 1}/${OFFICE_ZONES.length})`
      : hudState.mode === "free"
        ? "Free Explore (Mouse / Keyboard)"
        : "Scroll Tour";

  const handlePrevZone = () => {
    const nextIdx = Math.max(0, hudState.zoneIndex - 1);
    onSelectZone(nextIdx);
  };

  const handleNextZone = () => {
    const nextIdx = Math.min(OFFICE_ZONES.length - 1, hudState.zoneIndex + 1);
    onSelectZone(nextIdx);
  };

  const projectDialogRef = useRef(null);
  useDialogFocus(Boolean(selectedProject), projectDialogRef);

  return (
    <div className="office-hud" aria-label="3D Office Controls">
      <Link to="/portfolio" className="office-skip-link">
        Skip 3D / Open 2D Portfolio
      </Link>
      <div className="office-topbar">
        <div className="office-brand">
          <span className="office-brand-dot" aria-hidden="true" />
          <strong>THE OFFICE</strong>
          <span className="office-brand-sub">
            {onReturnToHQ ? "HQ Floor 5 · Interactive Office" : "Interactive Campus"}
          </span>
        </div>

        <div className="office-status-group">
          <span
            className={`office-mode-pill ${
              hudState.paused
                ? "is-paused"
                : tourActive
                  ? "is-tour"
                  : hudState.mode === "free"
                    ? "is-free"
                    : "is-scroll"
            }`}
          >
            {modeLabel}
          </span>

          {hudState.tourStatus === "idle" || hudState.tourStatus === "completed" ? (
            <button
              type="button"
              className="office-chip-btn is-tour-btn"
              onClick={onStartTour}
            >
              {hudState.tourStatus === "completed" ? "Replay Tour" : "Start Tour"}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="office-chip-btn is-tour-btn"
                onClick={
                  hudState.tourStatus === "running" ? onPauseTour : onResumeTour
                }
              >
                {hudState.tourStatus === "running" ? "Pause Tour" : "Resume Tour"}
              </button>
              <button
                type="button"
                className="office-chip-btn"
                onClick={onSkipTour}
              >
                Skip Tour
              </button>
            </>
          )}

          {hudState.mode === "free" && !hudState.paused ? (
            <button
              type="button"
              className="office-chip-btn"
              onClick={onReturnToScroll}
            >
              Return to Tour
            </button>
          ) : (
            !hudState.paused && (
              <button
                type="button"
                className="office-chip-btn"
                onClick={onEnterFreeExplore}
              >
                Free Explore
              </button>
            )
          )}

          <button
            type="button"
            className="office-chip-btn office-quality-pill"
            onClick={onCycleQuality}
            title="Switch graphics quality preset (High / Medium / Low)"
            aria-label={`Quality preset ${hudState.qualityTier}. Click to switch.`}
          >
            Quality: {hudState.qualityTier}
          </button>

          <Link to="/portfolio" className="office-chip-btn office-portfolio-btn">
            View 2D Portfolio
          </Link>
        </div>
      </div>

      <div className="office-hud-middle">
        <aside
          className="office-zones-panel office-hud-scrollable"
          aria-label="Office zones"
        >
        <div className="office-zones-header">
          <span>ZONES</span>
          <span>{hudState.progressPct}%</span>
        </div>

        <div className="office-zones-list">
          {OFFICE_ZONES.map((zone, index) => {
            const isActive = index === hudState.zoneIndex;
            const isNavigatingTarget =
              hudState.mode === "scroll" &&
              typeof hudState.targetZoneIndex === "number" &&
              hudState.targetZoneIndex !== hudState.zoneIndex &&
              index === hudState.targetZoneIndex;
            return (
              <button
                key={zone.id}
                type="button"
                className={`office-zone-btn ${isActive ? "active" : ""} ${
                  isNavigatingTarget ? "is-target" : ""
                }`}
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelectZone(index)}
              >
                <span className="office-zone-dot" aria-hidden="true" />
                <span>{zone.label}</span>
              </button>
            );
          })}
        </div>

        <div className="office-scrubber-wrap office-hud-input-guard">
          <label htmlFor="office-tour-scrubber" className="sr-only">
            Tour Scroll Progress
          </label>
          <input
            id="office-tour-scrubber"
            type="range"
            min="0"
            max="100"
            value={hudState.progressPct}
            onChange={(event) =>
              onScrubProgress(Number(event.target.value) / 100)
            }
          />
        </div>

        {activeZone.panelId && (
          <div className="office-kiosk-shortcuts">
            <span className="office-kiosk-label">AREA DETAILS</span>
            <button
              type="button"
              className={`office-kiosk-pill ${
                hudState.activePanel === activeZone.panelId ? "active" : ""
              }`}
              onClick={() => onSelectPanel?.(activeZone.panelId)}
            >
              Open {activeZone.label} Panel
            </button>
          </div>
        )}

        {activeZone.id === "projects" && (
          <div className="office-kiosk-shortcuts">
            <span className="office-kiosk-label">PROJECT PRESENTATION</span>
            <div className="office-kiosk-pills">
              {projects.map((project) => (
                <button
                  key={project.slug}
                  type="button"
                  className={`office-kiosk-pill ${
                    (hudState.selectedProjectSlug || hudState.boardroomSlideSlug) === project.slug
                      ? "active"
                      : ""
                  }`}
                  onClick={() => onSelectProject(project.slug)}
                >
                  {project.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      {hudState.activeHint && !hasModalOpen && (
        <button
          type="button"
          className="office-hint-pill"
          onClick={onTriggerHint}
        >
          <span className="office-hint-key">E</span>
          <span className="office-hint-text">
            <strong>{hudState.activeHint.title}</strong>
            <small>{hudState.activeHint.actionText}</small>
          </span>
        </button>
      )}

      <OfficeInfoModal
        panelId={hudState.activePanel}
        onClose={() => onSelectPanel?.(null)}
      />

      {selectedProject && (
        <div
          ref={projectDialogRef}
          tabIndex={-1}
          className="office-interaction-card office-project-modal office-hud-input-guard"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProject.title} presentation preview`}
        >
          <div className="office-interaction-header">
            <div>
              <span className="office-interaction-eyebrow">
                {selectedProject.type}
              </span>
              <h2>{selectedProject.title}</h2>
            </div>
            <button
              type="button"
              className="office-interaction-close"
              onClick={() => onSelectProject(null)}
              aria-label="Close project preview"
            >
              ×
            </button>
          </div>

          {selectedProject.image && (
            <div className="office-project-thumb">
              <img
                src={selectedProject.image}
                alt={`${selectedProject.title} screenshot`}
              />
            </div>
          )}

          <p className="office-interaction-copy">{selectedProject.description}</p>

          {selectedProject.features?.length > 0 && (
            <div className="office-project-features">
              <span className="office-kiosk-label">KEY FEATURES</span>
              <ul>
                {selectedProject.features.slice(0, 6).map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="office-project-techs">
            {selectedProject.technologies.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>

          <div className="office-project-links">
            <Link
              to={`/projects/${selectedProject.slug}`}
              className="office-btn office-btn-primary"
            >
              View Case Study →
            </Link>

            {selectedProject.liveDemo && (
              <a
                href={selectedProject.liveDemo}
                target="_blank"
                rel="noopener noreferrer"
                className="office-btn office-btn-secondary"
              >
                Live Demo ↗
              </a>
            )}

            {selectedProject.github && (
              <a
                href={selectedProject.github}
                target="_blank"
                rel="noopener noreferrer"
                className="office-btn office-btn-ghost"
              >
                GitHub ↗
              </a>
            )}
          </div>
        </div>
      )}
      </div>

      <div className="office-hud-bottom">
        <div className="office-caption-card" aria-live="polite">
        {hudState.receptionistLabel && (
          <div className="office-reception-status">
            <span className="office-reception-status-dot" aria-hidden="true" />
            <span>{hudState.receptionistLabel}</span>
          </div>
        )}
        <div className="office-caption-top">
          <strong>{activeZone.captionTitle}</strong>
          <div className="office-caption-links">
            {activeZone.panelId && (
              <button
                type="button"
                className="office-caption-action"
                onClick={() => onSelectPanel?.(activeZone.panelId)}
              >
                Inspect Info
              </button>
            )}
            <Link to={activeZone.portfolioPath} className="office-caption-link">
              {activeZone.id === "entrance"
                ? "Open 2D Portfolio ↗"
                : `Open ${activeZone.label} Page ↗`}
            </Link>
          </div>
        </div>
        <p>{activeZone.captionText}</p>
        <span className="office-controls-hint">
          Scroll to tour · Drag to orbit · WASD / Arrows move · E interacts ·
          Esc closes
        </span>
      </div>

      <div className="office-bottom-right-stack">
        {meetingCtx && (
          <div
            className="meeting-room-hud"
            role="region"
            aria-label={`${meetingCtx.roomLabel} controls`}
          >
            <span className="meeting-hud-badge">{meetingCtx.roomLabel}</span>
            <button
              type="button"
              className="meeting-hud-btn"
              onClick={() => onToggleMeetingDoor?.(meetingCtx.doorId)}
            >
              {meetingCtx.doorOpen ? "Close Door" : "Open Door"}
            </button>
            <button
              type="button"
              className="meeting-hud-btn"
              onClick={onTriggerHint}
            >
              {meetingCtx.isSeated ? "Stand Up (E)" : "Sit / Interact (E)"}
            </button>
            {meetingCtx.hasPresentationControls && (
              <>
                <button
                  type="button"
                  className="meeting-hud-btn"
                  onClick={() => onCycleSlide?.(-1)}
                  aria-label="Previous presentation slide"
                >
                  ◀ Prev
                </button>
                <span className="meeting-hud-slide">
                  {meetingCtx.slideIndex}/{meetingCtx.totalSlides}
                </span>
                <button
                  type="button"
                  className="meeting-hud-btn"
                  onClick={() => onCycleSlide?.(1)}
                  aria-label="Next presentation slide"
                >
                  Next ▶
                </button>
                <button
                  type="button"
                  className={`meeting-hud-btn ${meetingCtx.detailsOpen ? "is-active" : "is-primary"}`}
                  onClick={() => onToggleProjectDetails?.()}
                >
                  {meetingCtx.detailsOpen ? "Close Details" : "Project Details"}
                </button>
                {meetingCtx.detailsOpen && (
                  <span className="meeting-hud-esc">Esc · Close</span>
                )}
              </>
            )}
          </div>
        )}

        <div className="office-bottom-controls">
          <div className="office-step-controls">
            <button
              type="button"
              className="office-btn office-btn-ghost"
              onClick={handlePrevZone}
              disabled={hudState.zoneIndex === 0}
              aria-label="Previous zone"
            >
              ← Prev
            </button>
            <button
              type="button"
              className="office-btn office-btn-ghost"
              onClick={handleNextZone}
              disabled={hudState.zoneIndex === OFFICE_ZONES.length - 1}
              aria-label="Next zone"
            >
              Next →
            </button>
            <button
              type="button"
              className="office-btn office-btn-ghost office-zoom-btn"
              onClick={() => onZoom(-3)}
              aria-label="Zoom in"
            >
              +
            </button>
            <button
              type="button"
              className="office-btn office-btn-ghost office-zoom-btn"
              onClick={() => onZoom(3)}
              aria-label="Zoom out"
            >
              −
            </button>
          </div>

          <div className="office-primary-controls">
            <button
              type="button"
              className="office-btn office-btn-secondary"
              aria-pressed={hudState.paused}
              onClick={onTogglePause}
            >
              {hudState.paused ? "Resume" : "Pause"}
            </button>

            {onReturnToHQ && (
              <button
                type="button"
                className="office-btn office-btn-secondary"
                onClick={onReturnToHQ}
              >
                ← Return to HQ
              </button>
            )}

            <button
              type="button"
              className="office-btn office-btn-primary"
              onClick={onExit}
            >
              Exit
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export default OfficeHUD;
