const MOVEMENT_KEYS = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
]);

function isEditableTarget(target) {
  if (!(target instanceof Element)) return false;
  const tagName = target.tagName;
  if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") {
    return true;
  }
  if (target instanceof HTMLElement && target.isContentEditable) {
    return true;
  }
  return false;
}

function isHudGuardedTarget(target) {
  if (!(target instanceof Element)) return false;
  if (isEditableTarget(target)) return true;
  return Boolean(target.closest(".office-hud-input-guard"));
}

export class KeyboardController {
  constructor(cameraRig, { onEscape, onInteract } = {}) {
    this.cameraRig = cameraRig;
    this.onEscape = onEscape;
    this.onInteract = onInteract;
    this.pressedKeys = new Set();

    this.handleKeyDown = (event) => {
      if (isEditableTarget(document.activeElement) || isEditableTarget(event.target)) {
        return;
      }

      if (event.code === "Escape") {
        if (this.onEscape && this.onEscape()) {
          event.preventDefault();
          return;
        }
        if (this.cameraRig.mode === "free") {
          event.preventDefault();
          this.cameraRig.releaseFreeExplore();
        }
        return;
      }

      if (isHudGuardedTarget(document.activeElement) || isHudGuardedTarget(event.target)) {
        return;
      }

      if (event.code === "KeyE") {
        if (this.onInteract) {
          event.preventDefault();
          this.onInteract();
        }
        return;
      }

      if (
        event.code === "Enter" &&
        (document.activeElement === document.body ||
          document.activeElement?.tagName === "CANVAS")
      ) {
        if (this.onInteract) {
          event.preventDefault();
          this.onInteract();
        }
        return;
      }

      if (MOVEMENT_KEYS.has(event.code)) {
        event.preventDefault();
        this.pressedKeys.add(event.code);
      }
    };

    this.handleKeyUp = (event) => {
      this.pressedKeys.delete(event.code);
    };

    this.handleBlur = () => {
      this.pressedKeys.clear();
    };

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  update(deltaSeconds) {
    if (this.pressedKeys.size === 0) return;

    let forward = 0;
    let right = 0;

    if (this.pressedKeys.has("KeyW") || this.pressedKeys.has("ArrowUp")) {
      forward += 1;
    }
    if (this.pressedKeys.has("KeyS") || this.pressedKeys.has("ArrowDown")) {
      forward -= 1;
    }
    if (this.pressedKeys.has("KeyD") || this.pressedKeys.has("ArrowRight")) {
      right += 1;
    }
    if (this.pressedKeys.has("KeyA") || this.pressedKeys.has("ArrowLeft")) {
      right -= 1;
    }

    if (forward !== 0 || right !== 0) {
      this.cameraRig.moveHorizontal(forward, right, deltaSeconds);
    }
  }

  dispose() {
    this.pressedKeys.clear();
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
  }
}
