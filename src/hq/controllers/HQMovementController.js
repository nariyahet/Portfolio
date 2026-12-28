import * as THREE from "three";

const MOVE_KEYS = new Set([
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
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return Boolean(target instanceof HTMLElement && target.isContentEditable);
}

function isGuardedHudTarget(target) {
  if (!(target instanceof Element)) return false;
  if (isEditableTarget(target)) return true;
  return Boolean(target.closest(".hq-hud-input-guard"));
}

function lerpAngle(current, target, alpha) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, Math.max(0, alpha));
}

export class HQMovementController {
  constructor({
    visitor,
    collisionSystem,
    cameraController,
    onInteract,
    onEscape,
  }) {
    this.visitor = visitor;
    this.collisionSystem = collisionSystem;
    this.cameraController = cameraController;
    this.onInteract = onInteract;
    this.onEscape = onEscape;

    this.pressedKeys = new Set();
    this.virtualMove = { forward: 0, right: 0 };
    this.autoWalkTarget = null;
    this.autoWalkQueue = [];
    this.inputLocked = false;
    this.speed = 0;

    this.forwardVec = new THREE.Vector3();
    this.rightVec = new THREE.Vector3();
    this.moveVec = new THREE.Vector3();
    this.lastMoveIntent = { forward: 0, right: 0, isAutoWalking: false };

    this.handleKeyDown = (event) => {
      if (isEditableTarget(document.activeElement) || isEditableTarget(event.target)) {
        return;
      }

      if (event.code === "Escape") {
        if (this.onEscape && this.onEscape()) {
          event.preventDefault();
        }
        return;
      }

      if (isGuardedHudTarget(document.activeElement) || isGuardedHudTarget(event.target)) {
        return;
      }

      if (
        event.code === "KeyE" ||
        (event.code === "Enter" &&
          (document.activeElement === document.body ||
            document.activeElement?.tagName === "CANVAS"))
      ) {
        if (this.onInteract) {
          event.preventDefault();
          this.onInteract();
        }
        return;
      }

      if (MOVE_KEYS.has(event.code)) {
        event.preventDefault();
        this.autoWalkTarget = null;
        this.autoWalkQueue = [];
        this.pressedKeys.add(event.code);
      }
    };

    this.handleKeyUp = (event) => {
      this.pressedKeys.delete(event.code);
    };

    this.handleBlur = () => {
      this.pressedKeys.clear();
      this.virtualMove.forward = 0;
      this.virtualMove.right = 0;
    };

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  setInputLocked(locked) {
    this.inputLocked = Boolean(locked);
    if (this.inputLocked) {
      this.pressedKeys.clear();
      this.virtualMove.forward = 0;
      this.virtualMove.right = 0;
    }
  }

  clearAutoWalk() {
    this.autoWalkTarget = null;
    this.autoWalkQueue = [];
  }

  setVirtualInput(forward, right) {
    if (this.inputLocked) return;
    this.clearAutoWalk();
    this.virtualMove.forward = forward;
    this.virtualMove.right = right;
  }

  walkToPoint(x, z) {
    this.autoWalkQueue = [];
    this.autoWalkTarget = { x, z };
  }

  walkPath(points) {
    if (!Array.isArray(points) || points.length === 0) return;
    this.autoWalkQueue = points.slice(1);
    this.autoWalkTarget = { ...points[0] };
  }

  update(dt, elapsed, reducedMotion) {
    let inputF = this.inputLocked ? 0 : this.virtualMove.forward;
    let inputR = this.inputLocked ? 0 : this.virtualMove.right;

    if (!this.inputLocked) {
      if (this.pressedKeys.has("KeyW") || this.pressedKeys.has("ArrowUp")) inputF += 1;
      if (this.pressedKeys.has("KeyS") || this.pressedKeys.has("ArrowDown")) inputF -= 1;
      if (this.pressedKeys.has("KeyD") || this.pressedKeys.has("ArrowRight")) inputR += 1;
      if (this.pressedKeys.has("KeyA") || this.pressedKeys.has("ArrowLeft")) inputR -= 1;
    }

    inputF = Math.max(-1, Math.min(1, inputF));
    inputR = Math.max(-1, Math.min(1, inputR));

    const pos = this.visitor.root.position;
    const turnAlpha = reducedMotion ? 1 : 1 - Math.exp(-14 * dt);
    let moved = false;

    this.lastMoveIntent.forward = inputF;
    this.lastMoveIntent.right = inputR;
    this.lastMoveIntent.isAutoWalking = false;

    if (inputF !== 0 || inputR !== 0) {
      this.cameraController.getHorizontalAxes(this.forwardVec, this.rightVec);
      this.moveVec
        .set(0, 0, 0)
        .addScaledVector(this.forwardVec, inputF)
        .addScaledVector(this.rightVec, inputR);

      if (this.moveVec.lengthSq() > 0.0001) {
        this.moveVec.normalize();
        const walkSpeed = reducedMotion ? 5.2 : 6.4;
        const step = walkSpeed * dt;
        const resolved = this.collisionSystem.resolve(
          pos.x + this.moveVec.x * step,
          pos.z + this.moveVec.z * step,
        );
        const dx = resolved.x - pos.x;
        const dz = resolved.z - pos.z;
        pos.x = resolved.x;
        pos.z = resolved.z;

        const actualDist = Math.hypot(dx, dz);
        this.speed = actualDist / Math.max(dt, 0.001);
        const desiredYaw =
          actualDist > 0.0005
            ? Math.atan2(dx, dz)
            : Math.atan2(this.moveVec.x, this.moveVec.z);
        this.visitor.root.rotation.y = lerpAngle(
          this.visitor.root.rotation.y,
          desiredYaw,
          turnAlpha,
        );
        moved = true;
      }
    } else if (this.autoWalkTarget) {
      this.lastMoveIntent.isAutoWalking = true;
      const dx = this.autoWalkTarget.x - pos.x;
      const dz = this.autoWalkTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.24) {
        if (this.autoWalkQueue.length > 0) {
          this.autoWalkTarget = this.autoWalkQueue.shift();
        } else {
          this.autoWalkTarget = null;
          this.lastMoveIntent.isAutoWalking = false;
          this.speed = 0;
        }
      } else {
        const walkSpeed = reducedMotion ? 5.0 : 5.8;
        const step = Math.min(dist, walkSpeed * dt);
        const resolved = this.collisionSystem.resolve(
          pos.x + (dx / dist) * step,
          pos.z + (dz / dist) * step,
        );
        const adx = resolved.x - pos.x;
        const adz = resolved.z - pos.z;
        pos.x = resolved.x;
        pos.z = resolved.z;
        const actualDist = Math.hypot(adx, adz);
        this.speed = actualDist / Math.max(dt, 0.001);
        if (actualDist < 0.002 && step > 0.01) {
          this.autoWalkTarget = null;
          this.autoWalkQueue = [];
          this.lastMoveIntent.isAutoWalking = false;
        }
        const desiredYaw =
          actualDist > 0.0005 ? Math.atan2(adx, adz) : Math.atan2(dx, dz);
        this.visitor.root.rotation.y = lerpAngle(
          this.visitor.root.rotation.y,
          desiredYaw,
          turnAlpha,
        );
        moved = true;
      }
    } else {
      this.speed = 0;
    }

    this.visitor.updatePose(this.speed, elapsed, dt, reducedMotion);
    return moved;
  }

  dispose() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
  }
}
