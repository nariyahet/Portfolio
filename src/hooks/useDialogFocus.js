import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/**
 * Moves keyboard focus into an open modal/dialog container, keeps Tab/Shift+Tab
 * cycling within its focusable controls, and restores focus to the trigger when closed.
 */
export function useDialogFocus(isOpen, dialogRef) {
  const wasOpenRef = useRef(false);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      const rafId = requestAnimationFrame(() => {
        const container = dialogRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll(FOCUSABLE_SELECTOR),
        ).filter((el) => el instanceof HTMLElement && el.getClientRects().length > 0);
        const target = focusables[0] || container;
        if (target instanceof HTMLElement) {
          target.focus({ preventScroll: true });
        }
      });

      const handleKeyDown = (event) => {
        if (event.key !== "Tab") return;
        const container = dialogRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll(FOCUSABLE_SELECTOR),
        ).filter((el) => el instanceof HTMLElement && el.getClientRects().length > 0);

        if (focusables.length === 0) {
          event.preventDefault();
          container.focus({ preventScroll: true });
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !container.contains(active)) {
            event.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (active === last || !container.contains(active)) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        cancelAnimationFrame(rafId);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }

    if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && document.contains(prev) && typeof prev.focus === "function") {
        requestAnimationFrame(() => {
          prev.focus({ preventScroll: true });
        });
      }
    }

    return undefined;
  }, [isOpen, dialogRef]);
}
