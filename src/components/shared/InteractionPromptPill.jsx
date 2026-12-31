import React from "react";

/**
 * Shared matte-black + champagne-gold + warm-ivory E-key interaction highlight
 * banner used uniformly across HQ exterior, Floor 01, Elevator, Floor 05 Lobby,
 * Main Portfolio Office zones, and standalone /office.
 */
function InteractionPromptPill({
  hintId,
  title,
  actionText,
  onClick,
  className = "",
}) {
  if (!title && !actionText) return null;

  return (
    <button
      key={hintId || title}
      type="button"
      className={`lux-hint-pill ${className}`.trim()}
      onClick={onClick}
      aria-label={`${title || "Interact"}. ${actionText || "Press E to interact"}`}
    >
      <span className="lux-hint-key" aria-hidden="true">
        E
      </span>
      <span className="lux-hint-text">
        <strong>{title}</strong>
        {actionText && <small>{actionText}</small>}
      </span>
    </button>
  );
}

export default InteractionPromptPill;
