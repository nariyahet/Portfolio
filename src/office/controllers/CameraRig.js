import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { OFFICE_BOUNDS, OFFICE_ZONES } from "../config/officeZones";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, alpha) {
  const diff = normalizeAngle(target - current);
  return current + diff * clamp(alpha, 0, 1);
}

/**
 * Maps a world XZ coordinate to its active architectural Office zone (0..6).
 */
export function getZoneIndexForPosition(pos) {
  if (!pos) return 0;
  const x = pos.x;
  const z = pos.z;

  if (z >= 9.9) return 0; // Entrance & Vestibule

  if (x >= 2.3) {
    if (z <= -0.6) return 6; // Spacious CEO Executive Penthouse Cabin E4
    if (z <= 6.4) return 4; // Large Executive Project Presentation Boardroom E3
    return 1; // Main Reception & Visitor Welcome Lounge
  }

  if (x <= -2.5) {
    if (z >= 6.3) return 2; // Private About Me Glass Cabin L1
    if (z <= -2.1) return 5; // Rear Pantry & Executive Lounge
    return 3; // L2 Collaboration Cabin & Skills Technology Display Hub
  }

  if (z <= -2.1) return 5; // Top-Center Rear Daylight Soft Lounge (Services)
  if (z < 6.4) return 3; // Center Engineering Workstation Islands

  return 1; // Central Atrium Welcome Foyer
}

/**
 * Unified Third-Person Follow + Orbit Camera Controller for the Interactive 3D Office.
 * Keeps `OrbitControls.target` synchronized with the visitor avatar's upper body,
 * follows turns smoothly in both Zone Navigation and Free Explore, preserves user
 * orbit/zoom, and clamps against architectural walls and glass partitions.
 */
export class CameraRig {
  constructor(camera, domElement, quality, onChange) {
    this.camera = camera;
    this.domElement = domElement;
    this.quality = quality;
    this.onChange = onChange;

    this.mode = "scroll"; // "scroll" | "free"
    this.paused = false;
    this.collisionSystem = null;

    this.targetZoneIndex = 0;
    this.activeZoneIndex = 0;
    this.currentProgress = 0;
    this.targetProgress = 0;

    // Third-person spherical offset around visitor upper body
    const initialZone = OFFICE_ZONES[0];
    this.followAzimuth = initialZone.followAzimuth ?? 0;
    this.followPitch = initialZone.followPitch ?? 0.38;
    this.desiredDistance = initialZone.followDistance ?? 5.2;
    this.actualDistance = this.desiredDistance;
    this.minDistance = 1.45;
    this.maxDistance = 4.6;
    this.minPitch = 0.08;
    this.maxPitch = 0.54;

    this.userOrbitCooldown = 0;
    this.isUserDragging = false;
    this._suppressControlsChange = false;

    // Initial target on entrance visitor upper body
    const ivp = initialZone.visitorPos;
    this.followTarget = new THREE.Vector3(ivp[0], ivp[1] + 1.46, ivp[2]);
    this.desiredCamPos = new THREE.Vector3();
    this.safeCamPos = new THREE.Vector3();
    this.scratchVec = new THREE.Vector3();
    this.scratchLook = new THREE.Vector3();
    this.wheelAccumulator = 0;

    this.controls = new OrbitControls(this.camera, this.domElement);
    this.controls.enableDamping = false;
    this.controls.enablePan = false;
    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.minDistance = this.minDistance;
    this.controls.maxDistance = this.maxDistance;
    this.controls.minPolarAngle = Math.PI * 0.5 - this.maxPitch;
    this.controls.maxPolarAngle = Math.PI * 0.5 - this.minPitch;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.85;
    this.controls.target.copy(this.followTarget);

    this.controls.addEventListener("start", () => {
      if (this.paused) return;
      this.isUserDragging = true;
      this.userOrbitCooldown = 2.2;
    });

    this.controls.addEventListener("end", () => {
      this.isUserDragging = false;
      this.userOrbitCooldown = 1.6;
      this.syncSphericalFromCamera(true);
    });

    this.controls.addEventListener("change", () => {
      if (this._suppressControlsChange || this.paused) return;
      if (this.isUserDragging) {
        this.userOrbitCooldown = 2.0;
        this.syncSphericalFromCamera(false);
      }
      if (this.onChange) this.onChange();
    });

    this._applyCameraTransform(this.followTarget);
  }

  setCollisionSystem(collisionSystem) {
    this.collisionSystem = collisionSystem;
  }

  setQuality(quality) {
    this.quality = quality;
  }

  setPaused(paused) {
    this.paused = paused;
    this.controls.enabled = !paused;
    if (paused) {
      this.isUserDragging = false;
    }
  }

  syncSphericalFromCamera(updateDesiredDistance = false) {
    this.scratchVec.subVectors(this.camera.position, this.controls.target);
    const r = this.scratchVec.length();
    if (r < 0.05) return;

    const pitch = Math.asin(clamp(this.scratchVec.y / r, -0.95, 0.95));
    const azimuth = Math.atan2(this.scratchVec.x, this.scratchVec.z);

    this.followPitch = clamp(pitch, this.minPitch, this.maxPitch);
    this.followAzimuth = azimuth;
    if (updateDesiredDistance || !this.collisionSystem) {
      this.desiredDistance = clamp(r, this.minDistance, this.maxDistance);
      this.actualDistance = this.desiredDistance;
    }
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this.syncSphericalFromCamera(true);
    if (this.onChange) this.onChange();
  }

  releaseFreeExplore() {
    this.mode = "scroll";
    this.targetZoneIndex = this.activeZoneIndex;
    this.targetProgress = OFFICE_ZONES[this.activeZoneIndex]?.scrollAt ?? this.currentProgress;
    this.userOrbitCooldown = 0;
    if (this.onChange) this.onChange();
  }

  goToZone(zoneIndex) {
    const clampedIndex = Math.max(0, Math.min(OFFICE_ZONES.length - 1, zoneIndex));
    this.mode = "scroll";
    this.targetZoneIndex = clampedIndex;
    this.targetProgress = OFFICE_ZONES[clampedIndex].scrollAt;
    this.userOrbitCooldown = 0;
    if (this.onChange) this.onChange();
  }

  setScrollProgress(progress) {
    const clamped = clamp(progress, 0, 1);
    this.mode = "scroll";
    this.targetProgress = clamped;
    this.userOrbitCooldown = 0;

    let closestIndex = 0;
    let minDiff = Infinity;
    for (let i = 0; i < OFFICE_ZONES.length; i += 1) {
      const diff = Math.abs(OFFICE_ZONES[i].scrollAt - clamped);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    }
    this.targetZoneIndex = closestIndex;
    if (this.onChange) this.onChange();
  }

  addScrollDelta(deltaY) {
    if (this.paused) return;
    if (this.mode === "free") {
      // Smoothly zoom in/out during Free Explore
      this.zoomBy(deltaY > 0 ? 0.45 : -0.45);
      return;
    }

    this.wheelAccumulator += deltaY;
    if (Math.abs(this.wheelAccumulator) >= 60) {
      const step = this.wheelAccumulator > 0 ? 1 : -1;
      this.wheelAccumulator = 0;
      const nextIndex = clamp(this.targetZoneIndex + step, 0, OFFICE_ZONES.length - 1);
      this.goToZone(nextIndex);
    }
  }

  zoomBy(delta) {
    this.desiredDistance = clamp(
      this.desiredDistance + delta,
      this.minDistance,
      this.maxDistance,
    );
    if (!this.collisionSystem) {
      this.actualDistance = this.desiredDistance;
    }
    if (this.onChange) this.onChange();
  }

  /**
   * Computes normalized world-space XZ movement direction relative to current camera azimuth.
   */
  getWorldMovementDirection(forwardInput, rightInput, outVec) {
    const fLen = Math.hypot(forwardInput, rightInput);
    if (fLen < 1e-4) {
      outVec.set(0, 0, 0);
      return outVec;
    }
    const fNorm = forwardInput / fLen;
    const rNorm = rightInput / fLen;

    const fwdX = -Math.sin(this.followAzimuth);
    const fwdZ = -Math.cos(this.followAzimuth);
    const rightX = Math.cos(this.followAzimuth);
    const rightZ = -Math.sin(this.followAzimuth);

    const mx = fwdX * fNorm + rightX * rNorm;
    const mz = fwdZ * fNorm + rightZ * rNorm;
    const len = Math.hypot(mx, mz);
    if (len < 1e-4) {
      outVec.set(0, 0, 0);
    } else {
      outVec.set(mx / len, 0, mz / len);
    }
    return outVec;
  }

  // Fallback compatibility helper
  moveHorizontal(forwardInput, rightInput) {
    if (forwardInput !== 0 || rightInput !== 0) {
      this.mode = "free";
    }
  }

  getTargetZoneIndex() {
    return this.targetZoneIndex;
  }

  getActiveZoneIndex() {
    return this.activeZoneIndex;
  }

  _applyCameraTransform(target) {
    const horizDist = this.actualDistance * Math.cos(this.followPitch);
    const vertDist = this.actualDistance * Math.sin(this.followPitch);

    this.desiredCamPos.set(
      clamp(
        target.x + Math.sin(this.followAzimuth) * horizDist,
        OFFICE_BOUNDS.minX,
        OFFICE_BOUNDS.maxX,
      ),
      clamp(target.y + vertDist, OFFICE_BOUNDS.minY, OFFICE_BOUNDS.maxY),
      clamp(
        target.z + Math.cos(this.followAzimuth) * horizDist,
        OFFICE_BOUNDS.minZ,
        OFFICE_BOUNDS.maxZ,
      ),
    );

    if (this.collisionSystem) {
      // Compute unobstructed ray from target toward full desiredDistance camera position
      const fullHoriz = this.desiredDistance * Math.cos(this.followPitch);
      const fullVert = this.desiredDistance * Math.sin(this.followPitch);
      this.scratchLook.set(
        clamp(
          target.x + Math.sin(this.followAzimuth) * fullHoriz,
          OFFICE_BOUNDS.minX,
          OFFICE_BOUNDS.maxX,
        ),
        clamp(target.y + fullVert, OFFICE_BOUNDS.minY, OFFICE_BOUNDS.maxY),
        clamp(
          target.z + Math.cos(this.followAzimuth) * fullHoriz,
          OFFICE_BOUNDS.minZ,
          OFFICE_BOUNDS.maxZ,
        ),
      );
      this.collisionSystem.resolveCameraRay(target, this.scratchLook, this.safeCamPos, 0.28);
      const safeDist = this.safeCamPos.distanceTo(target);
      const clampedSafeDist = clamp(safeDist, 1.35, this.desiredDistance);
      // Fast pull-in on obstruction, smooth restore when clear
      if (clampedSafeDist < this.actualDistance) {
        this.actualDistance = clampedSafeDist;
      }
      const nextHoriz = this.actualDistance * Math.cos(this.followPitch);
      const nextVert = this.actualDistance * Math.sin(this.followPitch);
      this.desiredCamPos.set(
        target.x + Math.sin(this.followAzimuth) * nextHoriz,
        clamp(target.y + nextVert, 0.55, OFFICE_BOUNDS.maxY),
        target.z + Math.cos(this.followAzimuth) * nextHoriz,
      );
      // Final safety pass
      this.collisionSystem.resolveCameraRay(target, this.desiredCamPos, this.safeCamPos, 0.22);
      this.camera.position.copy(this.safeCamPos);
    } else {
      this.camera.position.copy(this.desiredCamPos);
    }

    this._suppressControlsChange = true;
    this.controls.target.copy(target);
    this.camera.lookAt(target);
    this.controls.update();
    this._suppressControlsChange = false;
  }

  update(deltaSeconds, followState = null) {
    if (this.paused) return;

    const dt = Math.min(Math.max(deltaSeconds, 0.001), 0.05);
    const reduced = Boolean(this.quality?.prefersReducedMotion);

    if (this.userOrbitCooldown > 0 && !this.isUserDragging) {
      this.userOrbitCooldown = Math.max(0, this.userOrbitCooldown - dt);
    }

    const vPos = followState?.visitorPos;
    const vYaw = followState?.visitorYaw ?? Math.PI;
    const isMoving = Boolean(followState?.isVisitorMoving);
    const isManualMove = Boolean(followState?.isManualMove);
    const moveDirX = followState?.moveDirX ?? 0;
    const moveDirZ = followState?.moveDirZ ?? 0;

    if (vPos) {
      // 1. Update activeZoneIndex cleanly from visitor physical position / arrival
      const physicalZone = getZoneIndexForPosition(vPos);
      if (this.mode === "free") {
        this.activeZoneIndex = physicalZone;
        this.targetZoneIndex = physicalZone;
      } else {
        const goalZone = OFFICE_ZONES[this.targetZoneIndex];
        const gPos = goalZone?.visitorPos || [0, 0.16, 19.6];
        const distToGoal = Math.hypot(vPos.x - gPos[0], vPos.z - gPos[2]);
        if (distToGoal < 0.85 || !isMoving) {
          this.activeZoneIndex = this.targetZoneIndex;
        } else {
          this.activeZoneIndex = physicalZone;
        }
      }

      // Smooth progress bar readout
      const activeScrollAt = OFFICE_ZONES[this.activeZoneIndex]?.scrollAt ?? 0;
      this.targetProgress =
        this.mode === "scroll"
          ? activeScrollAt
          : activeScrollAt;
      const progAlpha = reduced ? 1 : 1 - Math.exp(-8 * dt);
      this.currentProgress += (this.targetProgress - this.currentProgress) * progAlpha;

      // 2. Smoothly track visitor upper body (x, y + 1.46, z)
      this.scratchLook.set(vPos.x, vPos.y + 1.46, vPos.z);
      const targetAlpha = reduced ? 1 : 1 - Math.exp(-14 * dt);
      this.followTarget.lerp(this.scratchLook, targetAlpha);

      // 3. Smooth third-person follow & station framing (unless user is dragging)
      if (!this.isUserDragging) {
        if (this.mode === "scroll") {
          const targetZone = OFFICE_ZONES[this.targetZoneIndex] || OFFICE_ZONES[0];
          const gPos = targetZone.visitorPos;
          const distToGoal = Math.hypot(vPos.x - gPos[0], vPos.z - gPos[2]);

          if (isMoving && distToGoal > 1.75) {
            // Smoothly swing behind the walking character during long transits
            const behindYaw = normalizeAngle(vYaw + Math.PI);
            const yawAlpha = reduced ? 0.35 : 1 - Math.exp(-2.8 * dt);
            this.followAzimuth = lerpAngle(this.followAzimuth, behindYaw, yawAlpha);
            this.followPitch += (0.38 - this.followPitch) * (1 - Math.exp(-3.5 * dt));
            this.desiredDistance += (4.35 - this.desiredDistance) * (1 - Math.exp(-3.5 * dt));
          } else if (this.userOrbitCooldown <= 0) {
            // Settle into clean unobstructed third-person station framing
            const desiredAzimuth = targetZone.followAzimuth ?? 0;
            const desiredPitch = targetZone.followPitch ?? 0.34;
            const desiredDist = targetZone.followDistance ?? 4.2;
            const settleAlpha = reduced ? 0.6 : 1 - Math.exp(-4.2 * dt);
            this.followAzimuth = lerpAngle(this.followAzimuth, desiredAzimuth, settleAlpha);
            this.followPitch += (desiredPitch - this.followPitch) * settleAlpha;
            this.desiredDistance += (desiredDist - this.desiredDistance) * settleAlpha;
          }
        } else if (isManualMove && this.userOrbitCooldown <= 0) {
          // Free Explore manual chase: gently align behind curved forward/lateral walking,
          // never flipping wildly when backing up with S.
          const camFwdX = -Math.sin(this.followAzimuth);
          const camFwdZ = -Math.cos(this.followAzimuth);
          const fwdDot = moveDirX * camFwdX + moveDirZ * camFwdZ;
          if (fwdDot > -0.25) {
            const behindYaw = normalizeAngle(vYaw + Math.PI);
            const chaseAlpha = reduced ? 0.25 : 1 - Math.exp(-1.55 * dt);
            this.followAzimuth = lerpAngle(this.followAzimuth, behindYaw, chaseAlpha);
          }
        }

        // Smoothly restore camera distance when obstructions clear
        this.actualDistance +=
          (this.desiredDistance - this.actualDistance) * (1 - Math.exp(-6 * dt));

        this._applyCameraTransform(this.followTarget);
      } else {
        // Keep OrbitControls anchored to visitor while dragging
        this._suppressControlsChange = true;
        this.controls.target.copy(this.followTarget);
        this.controls.update();
        this._suppressControlsChange = false;
      }
    }
  }

  dispose() {
    this.controls.dispose();
  }
}
