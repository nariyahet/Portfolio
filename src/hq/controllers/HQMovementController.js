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
    onManualMove,
  }) {
    this.visitor = visitor;
    this.collisionSystem = collisionSystem;
    this.cameraController = cameraController;
    this.onInteract = onInteract;
    this.onEscape = onEscape;
    this.onManualMove = onManualMove;

    this.pressedKeys = new Set();
    this.virtualMove = { forward: 0, right: 0 };
    this.autoWalkTarget = null;
    this.autoWalkQueue = [];
    this.autoWalkSpeed = null;
    this.currentAutoSpeed = 0;
    this.greetActive = false;
    this.inputLocked = false;
    this.speed = 0;

    this.sitState = {
      phase: "NONE", // "NONE" | "WALK_TO_APPROACH" | "TURNING" | "SITTING" | "SEATED" | "STANDING"
      seat: null,
      waypoints: [],
      blend: 0,
      timer: 0,
      startX: 0,
      startZ: 0,
      baseFloorY: 0.1,
    };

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
        this.autoWalkSpeed = null;
        this.pressedKeys.add(event.code);
        this.onManualMove?.();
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
    this.autoWalkSpeed = null;
    this.currentAutoSpeed = 0;
    this.arrivalFaceTarget = null;
    this.arrivalAlignTimer = 0;
  }

  setGreetActive(active) {
    this.greetActive = Boolean(active);
  }

  getSitState() {
    const p = this.sitState.phase;
    return {
      phase: p,
      seated: p === "SEATED",
      seat: this.sitState.seat,
    };
  }

  isSeatedOrSitting() {
    const p = this.sitState.phase;
    return p === "TURNING" || p === "SITTING" || p === "SEATED";
  }

  getActiveSeat() {
    return this.sitState.seat;
  }

  cancelSitIfNeeded() {
    const s = this.sitState;
    if (s.phase === "NONE") return;
    if (s.seat && s.phase !== "WALK_TO_APPROACH") {
      this.visitor.root.position.set(
        s.seat.approachPos.x,
        s.baseFloorY,
        s.seat.approachPos.z,
      );
    }
    this.collisionSystem?.setActiveSeatCollider?.(null);
    s.phase = "NONE";
    s.seat = null;
    s.waypoints = [];
    s.blend = 0;
  }

  startSit(seat) {
    if (!seat || this.inputLocked) return false;
    this.clearAutoWalk();
    this.collisionSystem?.setActiveSeatCollider?.(seat.id);
    this.sitState.seat = seat;
    this.sitState.timer = 0;
    this.sitState.baseFloorY = this.visitor.root.position.y;
    const pos = this.visitor.root.position;
    const waypoints = [];

    // Route smoothly around Floor 05 Coffee Table when approaching Sofa from West/side
    if (seat.id === "f5-lobby-sofa" && pos.x < 3.68) {
      const sideZ = pos.z >= -3.28 ? -2.18 : -4.38;
      waypoints.push({ x: 3.98, z: sideZ });
    }
    // Route smoothly around Collaboration Lounge Coffee Table when approaching Panoramic Sofa from South
    if (seat.id === "off-rear-sofa" && pos.z < 24.95) {
      const laneX = pos.x >= 0.1 ? 1.25 : -1.05;
      waypoints.push({ x: laneX, z: 23.45 }, { x: laneX, z: 25.18 });
    }
    waypoints.push({ x: seat.approachPos.x, z: seat.approachPos.z });
    this.sitState.waypoints = waypoints;

    const dist = Math.hypot(pos.x - seat.approachPos.x, pos.z - seat.approachPos.z);
    if (dist <= 0.28) {
      this.sitState.waypoints = [];
      this.sitState.phase = "TURNING";
    } else {
      this.sitState.phase = "WALK_TO_APPROACH";
    }
    return true;
  }

  standUp() {
    const s = this.sitState;
    if (s.phase === "NONE" || s.phase === "STANDING") return false;
    if (s.phase === "WALK_TO_APPROACH") {
      this.collisionSystem?.setActiveSeatCollider?.(null);
      s.phase = "NONE";
      s.seat = null;
      this.clearAutoWalk();
      return true;
    }
    s.startX = this.visitor.root.position.x;
    s.startZ = this.visitor.root.position.z;
    s.timer = 0;
    s.phase = "STANDING";
    return true;
  }

  setVirtualInput(forward, right) {
    if (this.inputLocked) return;
    if (forward !== 0 || right !== 0) {
      this.onManualMove?.();
      if (this.isSeatedOrSitting()) {
        this.standUp();
      } else if (this.sitState.phase === "WALK_TO_APPROACH") {
        this.sitState.phase = "NONE";
        this.sitState.seat = null;
      }
    }
    this.clearAutoWalk();
    this.virtualMove.forward = forward;
    this.virtualMove.right = right;
  }

  walkToPoint(x, z, opts = {}) {
    this.cancelSitIfNeeded();
    this.autoWalkQueue = [];
    this.autoWalkTarget = { x, z };
    this.autoWalkSpeed = opts?.speed || null;
    this.arrivalFaceTarget = opts?.faceTarget || null;
    this.arrivalAlignTimer = 0;
  }

  walkPath(points, opts = {}) {
    if (!Array.isArray(points) || points.length === 0) return;
    this.cancelSitIfNeeded();
    this.autoWalkQueue = points.slice(1);
    this.autoWalkTarget = { ...points[0] };
    this.autoWalkSpeed = opts?.speed || null;
    this.arrivalFaceTarget = opts?.faceTarget || null;
    this.arrivalAlignTimer = 0;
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

    // Stand up smoothly before allowing WASD / virtual locomotion when seated
    if ((inputF !== 0 || inputR !== 0) && this.isSeatedOrSitting()) {
      this.standUp();
    }

    const s = this.sitState;
    if (s.phase === "WALK_TO_APPROACH" && s.seat) {
      this.lastMoveIntent.isAutoWalking = true;
      s.timer += dt;
      const wp = s.waypoints?.[0] || s.seat.approachPos;
      const dx = wp.x - pos.x;
      const dz = wp.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.22) {
        if (s.waypoints.length > 1) {
          s.waypoints.shift();
          moved = true;
        } else {
          this.clearAutoWalk();
          s.waypoints = [];
          this.speed = 0;
          s.phase = "TURNING";
          s.timer = 0;
        }
      } else {
        const walkSpeed = reducedMotion ? 4.4 : 4.8;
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

        // Fail-safe: if blocked against furniture corner or >1.25s elapsed while beside seat, sit smoothly from current approach point
        if ((actualDist < 0.002 && step > 0.01 && s.timer > 0.2) || s.timer > 1.25) {
          s.waypoints = [];
          this.speed = 0;
          s.phase = "TURNING";
          s.timer = 0;
        } else {
          const desiredYaw = actualDist > 0.0005 ? Math.atan2(adx, adz) : Math.atan2(dx, dz);
          this.visitor.root.rotation.y = lerpAngle(this.visitor.root.rotation.y, desiredYaw, turnAlpha);
          moved = true;
        }
      }
    } else if (s.phase === "TURNING" && s.seat) {
      this.speed = 0;
      this.visitor.root.rotation.y = lerpAngle(
        this.visitor.root.rotation.y,
        s.seat.facingRotY,
        Math.min(1, dt * 11),
      );
      s.timer += dt;
      let diff = s.seat.facingRotY - this.visitor.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 0.14 || s.timer > 0.35) {
        s.startX = pos.x;
        s.startZ = pos.z;
        s.timer = 0;
        s.phase = "SITTING";
      }
    } else if (s.phase === "SITTING" && s.seat) {
      this.speed = 0;
      s.timer += dt;
      const alpha = reducedMotion ? 1 : Math.max(0, Math.min(1, s.timer / 0.44));
      const ease = alpha * alpha * (3 - 2 * alpha);
      pos.x = s.startX + (s.seat.seatPos.x - s.startX) * ease;
      pos.z = s.startZ + (s.seat.seatPos.z - s.startZ) * ease;
      pos.y = s.seat.seatPos.y ?? s.baseFloorY;
      this.visitor.root.rotation.y = lerpAngle(
        this.visitor.root.rotation.y,
        s.seat.facingRotY,
        Math.min(1, dt * 12),
      );
      s.blend = ease;
      if (alpha >= 1) {
        s.blend = 1;
        s.phase = "SEATED";
      }
    } else if (s.phase === "SEATED" && s.seat) {
      this.speed = 0;
      s.blend = 1;
      pos.set(s.seat.seatPos.x, s.seat.seatPos.y ?? s.baseFloorY, s.seat.seatPos.z);
      this.visitor.root.rotation.y = lerpAngle(
        this.visitor.root.rotation.y,
        s.seat.facingRotY,
        Math.min(1, dt * 10),
      );
    } else if (s.phase === "STANDING" && s.seat) {
      this.speed = 0;
      s.timer += dt;
      const alpha = reducedMotion ? 1 : Math.max(0, Math.min(1, s.timer / 0.38));
      const ease = alpha * alpha * (3 - 2 * alpha);
      pos.x = s.startX + (s.seat.approachPos.x - s.startX) * ease;
      pos.z = s.startZ + (s.seat.approachPos.z - s.startZ) * ease;
      pos.y = s.baseFloorY;
      s.blend = 1 - ease;
      if (alpha >= 1) {
        this.collisionSystem?.setActiveSeatCollider?.(null);
        s.blend = 0;
        s.phase = "NONE";
        s.seat = null;
      }
    } else if (inputF !== 0 || inputR !== 0) {
      if (s.phase === "WALK_TO_APPROACH") {
        this.collisionSystem?.setActiveSeatCollider?.(null);
        s.phase = "NONE";
        s.seat = null;
      }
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
          this.arrivalAlignTimer = this.arrivalFaceTarget ? 0.78 : 0.35;
          this.speed = 0;
        }
      } else {
        const defaultSpeed = reducedMotion ? 5.0 : 5.8;
        const maxSpeed = this.autoWalkSpeed || defaultSpeed;
        const isFinalLeg = this.autoWalkQueue.length === 0;
        const decelFactor =
          isFinalLeg && dist < 0.95 ? Math.max(0.32, dist / 0.95) : 1;
        const targetSpeed = maxSpeed * decelFactor;
        const accelAlpha = reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
        this.currentAutoSpeed += (targetSpeed - this.currentAutoSpeed) * accelAlpha;
        const walkSpeed = Math.max(0.45, this.currentAutoSpeed);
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
          this.arrivalFaceTarget = null;
          this.arrivalAlignTimer = 0;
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
    } else if (this.arrivalAlignTimer > 0) {
      this.arrivalAlignTimer = Math.max(0, this.arrivalAlignTimer - dt);
      this.speed = 0;
      if (this.arrivalFaceTarget) {
        const fdx = this.arrivalFaceTarget.x - pos.x;
        const fdz = this.arrivalFaceTarget.z - pos.z;
        if (Math.hypot(fdx, fdz) > 0.05) {
          this.visitor.root.rotation.y = lerpAngle(
            this.visitor.root.rotation.y,
            Math.atan2(fdx, fdz),
            reducedMotion ? 1 : 1 - Math.exp(-10 * dt),
          );
        }
      }
      this.lastMoveIntent.isAutoWalking = this.arrivalAlignTimer > 0;
      moved = this.arrivalAlignTimer > 0;
      if (this.arrivalAlignTimer === 0) {
        this.arrivalFaceTarget = null;
      }
    } else {
      this.speed = 0;
    }

    const sitPoseArg =
      this.sitState.blend > 0.001 || this.sitState.phase === "SITTING" || this.sitState.phase === "SEATED"
        ? { sitBlend: this.sitState.blend, seatedY: this.sitState.seat?.seatedY ?? 0.59 }
        : null;
    this.visitor.updatePose(this.speed, elapsed, dt, reducedMotion, sitPoseArg, this.greetActive);
    return moved;
  }

  dispose() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
  }
}
