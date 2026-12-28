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
  constructor(cameraRig, { onEscape, onInteract, onMove } = {}) {
    this.cameraRig = cameraRig;
    this.onEscape = onEscape;
    this.onInteract = onInteract;
    this.onMove = onMove;
    this.pressedKeys = new Set();
    this.queuedTapKeys = new Set();
    this.wasMoving = false;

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
        this.queuedTapKeys.add(event.code);
      }
    };

    this.handleKeyUp = (event) => {
      this.pressedKeys.delete(event.code);
    };

    this.handleBlur = () => {
      this.pressedKeys.clear();
      this.queuedTapKeys.clear();
    };

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  update(deltaSeconds) {
    let forward = 0;
    let right = 0;

    const isKeyActive = (code) =>
      this.pressedKeys.has(code) || this.queuedTapKeys.has(code);

    if (isKeyActive("KeyW") || isKeyActive("ArrowUp")) {
      forward += 1;
    }
    if (isKeyActive("KeyS") || isKeyActive("ArrowDown")) {
      forward -= 1;
    }
    if (isKeyActive("KeyD") || isKeyActive("ArrowRight")) {
      right += 1;
    }
    if (isKeyActive("KeyA") || isKeyActive("ArrowLeft")) {
      right -= 1;
    }

    this.queuedTapKeys.clear();

    const isMoving = forward !== 0 || right !== 0;

    if (this.onMove) {
      if (isMoving || this.wasMoving) {
        this.onMove(forward, right, deltaSeconds);
      }
      this.wasMoving = isMoving;
      return;
    }

    if (isMoving) {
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
