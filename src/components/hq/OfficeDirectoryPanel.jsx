import { useState } from "react";
import { FLOOR5_DIRECTORY_ITEMS } from "../../hq/config/floor5Directory";

function OfficeDirectoryPanel({
  currentLocation,
  activeNavigation,
  onSelectDestination,
  onCancelNavigation,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="lux-dir-wrap hq-hud-input-guard"
      role="region"
      aria-label="Smart Office Directory"
    >
      <div className="lux-dir-bar">
        <button
          type="button"
          className={`lux-dir-toggle ${expanded ? "is-open" : ""}`}
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <span className="lux-dir-dot" aria-hidden="true" />
          <span className="lux-dir-current">
            <small>LOCATION</small>
            <strong>{currentLocation?.label || "Floor 05 Lobby"}</strong>
          </span>
          <span className="lux-dir-caret">{expanded ? "▲" : "Directory ▾"}</span>
        </button>

        {activeNavigation && (
          <div className="lux-dir-nav-pill" role="status" aria-live="polite">
            <span className="lux-dir-nav-label">
              Guiding → <strong>{activeNavigation.label}</strong>
            </span>
            <button
              type="button"
              className="lux-dir-cancel"
              onClick={() => onCancelNavigation?.()}
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {expanded && (
        <div
          className="lux-dir-card"
          role="dialog"
          aria-label="Floor 05 Office Spaces Directory"
        >
          <div className="lux-dir-card-head">
            <div>
              <span className="lux-speech-eyebrow">SMART OFFICE DIRECTORY · FLOOR 05</span>
              <h3>Select a Destination</h3>
            </div>
            <button
              type="button"
              className="lux-speech-close"
              onClick={() => setExpanded(false)}
              aria-label="Close office directory"
            >
              ×
            </button>
          </div>

          <div className="lux-dir-list" role="menu">
            {FLOOR5_DIRECTORY_ITEMS.map((item) => {
              const isHere = currentLocation?.id === item.id;
              const isTarget = activeNavigation?.zoneId === item.zoneId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  className={`lux-dir-item ${isHere ? "is-here" : ""} ${isTarget ? "is-target" : ""}`}
                  onClick={() => {
                    onSelectDestination?.(item.zoneId, item.label);
                    setExpanded(false);
                  }}
                >
                  <span className="lux-dir-num">{item.num}</span>
                  <span className="lux-dir-meta">
                    <strong>{item.label}</strong>
                    <small>{item.subtitle}</small>
                  </span>
                  <span className="lux-dir-badge">
                    {isHere ? "Here" : isTarget ? "En Route" : "Go →"}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="lux-dir-help">
            WASD / Arrows move manually · E interact / sit / open glass doors · Click to guide
          </p>
        </div>
      )}
    </div>
  );
}

export default OfficeDirectoryPanel;
