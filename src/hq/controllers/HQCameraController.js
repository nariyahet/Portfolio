import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { HQ_CONFIG } from "../config/hqConfig";
import { ELEVATOR_CONFIG, getElevatorPose } from "../elevator/elevatorConfig";
import { OFFICE_LOCAL_ROOM_BOUNDS } from "../../office/config/officeLayoutColliders";

const FLOOR5_OFFSET_Z = 9.78;

function getContainingHQFloor5Room(vp) {
  if (!vp) return null;
  const rooms = Object.values(OFFICE_LOCAL_ROOM_BOUNDS);
  for (let i = 0; i < rooms.length; i += 1) {
    const r = rooms[i];
    const minX = -r.maxX;
    const maxX = -r.minX;
    const minZ = FLOOR5_OFFSET_Z - r.maxZ;
    const maxZ = FLOOR5_OFFSET_Z - r.minZ;
    if (vp.x >= minX && vp.x <= maxX && vp.z >= minZ && vp.z <= maxZ) {
      return { minX, maxX, minZ, maxZ };
    }
  }
  return null;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerpAngle(current, target, alpha) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * clamp(alpha, 0, 1);
}

function isFollowMode(mode) {
  return (
    mode === "follow" ||
    mode === "lobby" ||
    mode === "upper_landing" ||
    mode === "upper_floor"
  );
}

export class HQCameraController {
  constructor(
    camera,
    domElement,
    quality,
    visitorRoot,
    collisionSystem,
    onModeChange,
  ) {
    this.camera = camera;
    this.quality = quality;
    this.visitorRoot = visitorRoot;
    this.collisionSystem = collisionSystem;
    this.onModeChange = onModeChange;

    this.viewMode = "overview"; // "overview" | "entrance" | "follow" | "lobby" | "elevator" | "upper_landing" | "upper_floor"
    this.isOrbitDragging = false;
    this.manualPresetBlend = 0;
    this.customPresetActive = false;
    this.orbitCooldown = 0;
    this.cinematicGoal = null;
    this.currentTargetOffset = new THREE.Vector3();

    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = !quality.prefersReducedMotion;
    this.controls.dampingFactor = 0.08;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = false;
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
    this.controls.minDistance = 4.5;
    this.controls.maxDistance = 98;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.85;

    this.desiredPos = new THREE.Vector3();
    this.desiredTarget = new THREE.Vector3();
    this.unobstructedPos = new THREE.Vector3();
    this.resolvedPos = new THREE.Vector3();
    this.spherical = new THREE.Spherical();
    this.offsetVec = new THREE.Vector3();
    this.lastVisitorPos = visitorRoot.position.clone();
    this.deltaVisitor = new THREE.Vector3();
    this.forwardVec = new THREE.Vector3();
    this.rightVec = new THREE.Vector3();

    this.followTheta = visitorRoot.rotation.y + Math.PI;
    this.followPhi = 1.28;
    this.unobstructedRadius = HQ_CONFIG.followCameraOffset.distance;
    this.currentActualRadius = this.unobstructedRadius;
    this.userZoomedFollow = false;

    this.userOrbitedOverview = false;
    this.applyOverviewPreset(true);

    this.handleStart = () => {
      this.isOrbitDragging = true;
      this.manualPresetBlend = 0;
      this.customPresetActive = false;
      this.cinematicGoal = null;
      this.orbitCooldown = 1.35;
      if (this.viewMode === "overview") {
        this.userOrbitedOverview = true;
      }
    };
    this.handleEnd = () => {
      this.isOrbitDragging = false;
      this.orbitCooldown = 1.15;
    };
    this.controls.addEventListener("start", this.handleStart);
    this.controls.addEventListener("end", this.handleEnd);
  }

  getOverviewPreset() {
    const aspect = this.camera.aspect || 1;
    return aspect < 0.9
      ? HQ_CONFIG.mobileOverviewCamera
      : HQ_CONFIG.exteriorOverviewCamera;
  }

  getFollowProfile(mode) {
    const portrait = (this.camera.aspect || 1) < 0.9;
    if (mode === "upper_floor") {
      const dist = portrait ? 5.25 : 4.55;
      const height = portrait ? 2.04 : 1.88;
      const lookAtHeight = 1.66;
      const dy = height - lookAtHeight;
      const radius = Math.hypot(dist, dy);
      return {
        radius,
        phi: Math.acos(clamp(dy / radius, -0.95, 0.95)),
        lookAtHeight,
        minDist: 2.1,
        maxDist: 7.5,
        minPhi: 0.48,
        maxPhi: Math.PI / 2 - 0.04,
      };
    }

    if (mode === "upper_landing") {
      const dist = portrait ? 3.25 : 2.55;
      const height = portrait ? 2.02 : 1.88;
      const lookAtHeight = 1.48;
      const dy = height - lookAtHeight;
      const radius = Math.hypot(dist, dy);
      return {
        radius,
        phi: Math.acos(clamp(dy / radius, -0.95, 0.95)),
        lookAtHeight,
        minDist: 1.15,
        maxDist: 6.2,
        minPhi: 0.44,
        maxPhi: Math.PI / 2 - 0.04,
      };
    }

    if (mode === "lobby") {
      const lcfg = HQ_CONFIG.lobbyFollowOffset;
      const dist = portrait ? lcfg.distance + 0.55 : lcfg.distance;
      const dy = (portrait ? lcfg.height + 0.2 : lcfg.height) - lcfg.lookAtHeight;
      const radius = Math.hypot(dist, dy);
      return {
        radius,
        phi: Math.acos(clamp(dy / radius, -0.95, 0.95)),
        lookAtHeight: lcfg.lookAtHeight,
        minDist: 2.1,
        maxDist: 7.5,
        minPhi: 0.48,
        maxPhi: Math.PI / 2 - 0.04,
      };
    }

    const cfg = HQ_CONFIG.followCameraOffset;
    const dist = portrait ? cfg.distance + 1.2 : cfg.distance;
    const dy = (portrait ? cfg.height + 0.35 : cfg.height) - cfg.lookAtHeight;
    const radius = Math.hypot(dist, dy);
    return {
      radius,
      phi: Math.acos(clamp(dy / radius, -0.95, 0.95)),
      lookAtHeight: cfg.lookAtHeight,
      minDist: 3.2,
      maxDist: 22.0,
      minPhi: 0.28,
      maxPhi: Math.PI / 2 - 0.05,
    };
  }

  applyOverviewPreset(snapImmediately = false) {
    const preset = this.getOverviewPreset();
    this.desiredPos.set(...preset.pos);
    this.desiredTarget.set(...preset.lookAt);
    this.customPresetActive = false;
    this.controls.enablePan = true;
    this.controls.minDistance = 4.5;
    this.controls.maxDistance = 98;
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
    if (snapImmediately) {
      this.camera.position.copy(this.desiredPos);
      this.controls.target.copy(this.desiredTarget);
      this.controls.update();
    } else {
      this.manualPresetBlend = 1;
    }
  }

  refreshOverviewOnResize() {
    if (this.viewMode !== "overview" || this.userOrbitedOverview || this.isOrbitDragging) {
      return;
    }
    this.applyOverviewPreset(true);
  }

  blendToPreset(pos, lookAt) {
    this.desiredPos.set(pos.x, pos.y, pos.z);
    this.desiredTarget.set(lookAt.x, lookAt.y, lookAt.z);
    this.customPresetActive = true;
    this.manualPresetBlend = 1;
  }

  setCinematicGoal(goal) {
    if (!goal) {
      this.cinematicGoal = null;
      return;
    }
    this.cinematicGoal = {
      theta: typeof goal.theta === "number" ? goal.theta : null,
      phi: typeof goal.phi === "number" ? goal.phi : null,
      radius: typeof goal.radius === "number" ? goal.radius : null,
      targetOffset: goal.targetOffset
        ? {
            x: goal.targetOffset.x || 0,
            y: goal.targetOffset.y || 0,
            z: goal.targetOffset.z || 0,
          }
        : { x: 0, y: 0, z: 0 },
      rate: goal.rate || 2.8,
    };
  }

  clearCinematicGoal() {
    this.cinematicGoal = null;
  }

  setViewMode(mode, { preserveAngle = false, snap = false } = {}) {
    const prevMode = this.viewMode;
    this.cinematicGoal = null;
    if (this.viewMode !== mode) {
      this.viewMode = mode;
      if (this.onModeChange) {
        this.onModeChange(mode);
      }
    }
    this.customPresetActive = false;

    if (mode === "overview") {
      this.userOrbitedOverview = false;
      this.userZoomedFollow = false;
      this.applyOverviewPreset(false);
      return;
    }

    if (mode === "entrance") {
      const vp = this.visitorRoot.position;
      this.desiredTarget.set(0, 2.25, 6.2);
      this.desiredPos.set(vp.x, 3.85, Math.max(vp.z + 6.8, 15.0));
      this.controls.enablePan = true;
      this.controls.minDistance = 3.5;
      this.controls.maxDistance = 42;
      this.controls.minPolarAngle = 0.25;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
      this.manualPresetBlend = 1;
      return;
    }

    if (mode === "elevator") {
      const pose = getElevatorPose(this.collisionSystem?.activeFloor || 1);
      this.desiredPos.set(...pose.cabinCamera.pos);
      this.desiredTarget.set(...pose.cabinCamera.lookAt);
      this.controls.enablePan = false;
      this.controls.minDistance = 1.1;
      this.controls.maxDistance = 3.8;
      this.controls.minPolarAngle = 0.35;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
      if (snap) {
        this.camera.position.copy(this.desiredPos);
        this.controls.target.copy(this.desiredTarget);
        this.manualPresetBlend = 0;
        this.controls.update();
      } else {
        this.manualPresetBlend = 1;
      }
      return;
    }

    if (isFollowMode(mode)) {
      const profile = this.getFollowProfile(mode);
      this.controls.enablePan = false;
      this.controls.minDistance = profile.minDist;
      this.controls.maxDistance = profile.maxDist;
      this.controls.minPolarAngle = profile.minPhi;
      this.controls.maxPolarAngle = profile.maxPhi;

      const wasFollowing = isFollowMode(prevMode);
      if (!wasFollowing || !preserveAngle) {
        // Align camera directly behind the visitor's facing direction (slight shoulder offset on Floor 5 so doorway stays clear)
        this.followTheta =
          this.visitorRoot.rotation.y + Math.PI - (mode === "upper_landing" ? 0.16 : 0);
        this.followPhi = profile.phi;
        this.unobstructedRadius = profile.radius;
        this.userZoomedFollow = false;
        this.orbitCooldown = 0;
        if (!wasFollowing) {
          this.currentActualRadius = this.camera.position.distanceTo(
            this.visitorRoot.position,
          );
          this.manualPresetBlend = snap ? 0 : 1;
        } else {
          this.manualPresetBlend = snap ? 0 : 1;
        }
        if (snap) {
          const vp = this.visitorRoot.position;
          this.controls.target.set(vp.x, vp.y + profile.lookAtHeight, vp.z);
          this.computeFollowCameraPos(
            this.controls.target,
            this.unobstructedRadius,
            this.followPhi,
            this.followTheta,
            this.unobstructedPos,
          );
          if (this.collisionSystem) {
            this.currentActualRadius = this.collisionSystem.resolveCameraRay(
              this.controls.target.x,
              this.controls.target.y,
              this.controls.target.z,
              this.unobstructedPos.x,
              this.unobstructedPos.y,
              this.unobstructedPos.z,
              this.resolvedPos,
              0.34,
              0.45,
              false,
            );
            this.camera.position.copy(this.resolvedPos);
          } else {
            this.currentActualRadius = this.unobstructedRadius;
            this.camera.position.copy(this.unobstructedPos);
          }
          this.controls.update();
        }
      } else {
        // Crossing exterior <-> interior: preserve user's orbit angle without snapping
        this.followPhi = clamp(this.followPhi, profile.minPhi, profile.maxPhi);
        this.controls.maxDistance = Math.max(profile.maxDist, this.unobstructedRadius);
      }
    }
  }

  zoomBy(delta) {
    this.manualPresetBlend = 0;
    this.cinematicGoal = null;
    if (isFollowMode(this.viewMode) && !this.customPresetActive) {
      this.unobstructedRadius = clamp(
        this.unobstructedRadius + delta,
        this.controls.minDistance,
        this.controls.maxDistance,
      );
      this.userZoomedFollow = true;
      return;
    }

    this.offsetVec.copy(this.camera.position).sub(this.controls.target);
    const nextDist = clamp(
      this.offsetVec.length() + delta,
      this.controls.minDistance,
      this.controls.maxDistance,
    );
    this.offsetVec.setLength(nextDist);
    this.camera.position.copy(this.controls.target).add(this.offsetVec);
    this.controls.update();
  }

  getHorizontalAxes(outForward, outRight) {
    this.camera.getWorldDirection(outForward);
    outForward.y = 0;
    if (outForward.lengthSq() > 0.0001) {
      outForward.normalize();
    } else {
      outForward.set(0, 0, -1);
    }
    outRight.crossVectors(outForward, this.camera.up).normalize();
  }

  computeFollowCameraPos(target, radius, phi, theta, outVec) {
    this.spherical.set(radius, phi, theta);
    this.offsetVec.setFromSpherical(this.spherical);
    outVec.copy(target).add(this.offsetVec);
  }

  update(dt, visitorMoved, moveIntent = null) {
    const vp = this.visitorRoot.position;
    this.deltaVisitor.subVectors(vp, this.lastVisitorPos);
    this.lastVisitorPos.copy(vp);

    const reducedMotion = Boolean(this.quality.prefersReducedMotion);
    const activeFloor = this.collisionSystem?.activeFloor || 1;
    const insideLobby = vp.z < 5.35 && Math.abs(vp.x) < 10.2;

    if (
      visitorMoved &&
      activeFloor === 5 &&
      (this.viewMode === "elevator" || this.customPresetActive) &&
      vp.z > -6.35
    ) {
      // Smoothly transition from Floor 05 open-elevator arrival view into landing follow as visitor walks out
      this.customPresetActive = false;
      this.setViewMode("upper_landing", { preserveAngle: false });
    } else if (
      visitorMoved &&
      activeFloor === 1 &&
      (this.viewMode === "elevator" || this.customPresetActive) &&
      vp.x > -8.6
    ) {
      // Smoothly transition from Floor 01 open-elevator arrival view into lobby follow as visitor walks out
      this.customPresetActive = false;
      this.setViewMode("lobby", { preserveAngle: false });
    } else if (
      visitorMoved &&
      !this.customPresetActive &&
      !isFollowMode(this.viewMode) &&
      this.viewMode !== "elevator"
    ) {
      // Smoothly transition from exterior overview/entrance into third-person follow
      this.setViewMode(insideLobby ? "lobby" : "follow", { preserveAngle: false });
    } else if (visitorMoved && !this.customPresetActive && this.viewMode === "follow" && insideLobby) {
      this.setViewMode("lobby", { preserveAngle: true });
    } else if (visitorMoved && !this.customPresetActive && this.viewMode === "lobby" && !insideLobby) {
      this.setViewMode("follow", { preserveAngle: true });
    }

    if (this.orbitCooldown > 0 && !this.isOrbitDragging) {
      this.orbitCooldown = Math.max(0, this.orbitCooldown - dt);
    }

    // One-shot non-follow presets (overview, entrance, elevator, or floor5 portal walk-in)
    if (this.customPresetActive || !isFollowMode(this.viewMode)) {
      if (this.manualPresetBlend > 0.005 && !this.isOrbitDragging) {
        const alpha = reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
        this.camera.position.lerp(this.desiredPos, alpha);
        this.controls.target.lerp(this.desiredTarget, alpha);
        if (this.camera.position.distanceTo(this.desiredPos) < 0.06) {
          this.manualPresetBlend = 0;
        }
      }

      if (this.viewMode === "elevator") {
        const b = getElevatorPose(this.collisionSystem?.activeFloor || 1).cabinBounds;
        this.camera.position.x = clamp(this.camera.position.x, b.minX + 0.06, b.maxX - 0.06);
        this.camera.position.z = clamp(this.camera.position.z, b.minZ + 0.06, b.maxZ - 0.06);
        this.camera.position.y = clamp(this.camera.position.y, 1.05, 2.62);
      } else {
        this.camera.position.y = clamp(this.camera.position.y, 1.4, 52);
      }
      this.controls.update();
      return;
    }

    // Unified Third-Person Follow System ("follow" | "lobby" | "upper_landing" | "upper_floor")
    const profile = this.getFollowProfile(this.viewMode);
    const goalOffset = this.cinematicGoal?.targetOffset;
    const offsetAlpha = reducedMotion ? 1 : 1 - Math.exp(-3.4 * dt);
    this.currentTargetOffset.x += ((goalOffset?.x || 0) - this.currentTargetOffset.x) * offsetAlpha;
    this.currentTargetOffset.y += ((goalOffset?.y || 0) - this.currentTargetOffset.y) * offsetAlpha;
    this.currentTargetOffset.z += ((goalOffset?.z || 0) - this.currentTargetOffset.z) * offsetAlpha;
    this.desiredTarget.set(
      vp.x + this.currentTargetOffset.x,
      vp.y + profile.lookAtHeight + this.currentTargetOffset.y,
      vp.z + this.currentTargetOffset.z,
    );

    if (this.manualPresetBlend > 0.005 && !this.isOrbitDragging) {
      this.controls.target.add(this.deltaVisitor);
      const targetAlpha = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
      this.controls.target.lerp(this.desiredTarget, targetAlpha);

      this.computeFollowCameraPos(
        this.desiredTarget,
        this.unobstructedRadius,
        this.followPhi,
        this.followTheta,
        this.unobstructedPos,
      );
      if (this.collisionSystem) {
        const keepInsideLobby = this.viewMode === "lobby" && vp.z < 4.0;
        this.collisionSystem.resolveCameraRay(
          this.desiredTarget.x,
          this.desiredTarget.y,
          this.desiredTarget.z,
          this.unobstructedPos.x,
          this.unobstructedPos.y,
          this.unobstructedPos.z,
          this.resolvedPos,
          0.34,
          0.45,
          keepInsideLobby,
        );
      } else {
        this.resolvedPos.copy(this.unobstructedPos);
      }

      this.camera.position.lerp(this.resolvedPos, targetAlpha);
      this.currentActualRadius = this.camera.position.distanceTo(this.controls.target);

      // Keep OrbitControls aligned with blended pose without damping fighting the blend
      this.camera.lookAt(this.controls.target);

      if (
        this.camera.position.distanceTo(this.resolvedPos) < 0.08 &&
        this.controls.target.distanceTo(this.desiredTarget) < 0.06
      ) {
        this.manualPresetBlend = 0;
        this.controls.update();
      }
      return;
    }

    // Keep look target locked smoothly onto visitor's upper body/head with zero drift
    this.controls.target.add(this.deltaVisitor);
    const targetCatchup = reducedMotion ? 1 : 1 - Math.exp(-16 * dt);
    this.controls.target.lerp(this.desiredTarget, targetCatchup);

    // Smoothly adapt follow distance or glide into an active cinematic interaction framing
    if (this.cinematicGoal && !this.isOrbitDragging) {
      const cAlpha = reducedMotion ? 1 : 1 - Math.exp(-(this.cinematicGoal.rate || 2.8) * dt);
      if (this.cinematicGoal.theta !== null) {
        this.followTheta = lerpAngle(this.followTheta, this.cinematicGoal.theta, cAlpha);
      }
      if (this.cinematicGoal.phi !== null) {
        const targetPhi = clamp(this.cinematicGoal.phi, profile.minPhi, profile.maxPhi);
        this.followPhi += (targetPhi - this.followPhi) * cAlpha;
      }
      if (this.cinematicGoal.radius !== null) {
        const targetR = clamp(this.cinematicGoal.radius, profile.minDist, profile.maxDist);
        this.unobstructedRadius += (targetR - this.unobstructedRadius) * cAlpha;
      }
    } else if (!this.userZoomedFollow && !this.isOrbitDragging) {
      const distAlpha = reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt);
      this.unobstructedRadius +=
        (profile.radius - this.unobstructedRadius) * distAlpha;
    } else if (this.unobstructedRadius > profile.maxDist) {
      const capAlpha = reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
      this.unobstructedRadius +=
        (profile.maxDist - this.unobstructedRadius) * capAlpha;
    }
    this.controls.maxDistance = Math.max(profile.maxDist, this.unobstructedRadius);
    this.unobstructedRadius = clamp(
      this.unobstructedRadius,
      profile.minDist,
      this.controls.maxDistance,
    );

    // Gently follow behind the visitor when walking forward or auto-walking
    if (!this.cinematicGoal && !this.isOrbitDragging && this.orbitCooldown <= 0 && visitorMoved) {
      const isAuto = Boolean(moveIntent?.isAutoWalking);
      const movingForward = (moveIntent?.forward ?? 0) > 0.1;
      if (isAuto || movingForward) {
        const behindTheta =
          this.visitorRoot.rotation.y +
          Math.PI -
          (this.viewMode === "upper_landing" ? 0.14 : 0);
        const alignRate = isAuto ? 2.6 : 1.45;
        const alignAlpha = reducedMotion ? 1 : 1 - Math.exp(-alignRate * dt);
        this.followTheta = lerpAngle(this.followTheta, behindTheta, alignAlpha);
      }
    }

    // Reconstruct unobstructed spherical camera pose so OrbitControls operates cleanly
    this.computeFollowCameraPos(
      this.controls.target,
      this.unobstructedRadius,
      this.followPhi,
      this.followTheta,
      this.camera.position,
    );

    this.controls.update();

    // Sync user orbit / zoom changes from OrbitControls back into unobstructed spherical state
    this.offsetVec.copy(this.camera.position).sub(this.controls.target);
    if (this.offsetVec.lengthSq() > 0.0001) {
      this.spherical.setFromVector3(this.offsetVec);
      this.followPhi = clamp(this.spherical.phi, profile.minPhi, profile.maxPhi);
      this.followTheta = this.spherical.theta;
      if (!this.cinematicGoal && Math.abs(this.spherical.radius - this.unobstructedRadius) > 0.003) {
        this.unobstructedRadius = clamp(
          this.spherical.radius,
          profile.minDist,
          this.controls.maxDistance,
        );
        this.userZoomedFollow = true;
      }
    }

    // Compute final desired unobstructed camera position & resolve wall/ceiling collisions
    this.computeFollowCameraPos(
      this.controls.target,
      this.unobstructedRadius,
      this.followPhi,
      this.followTheta,
      this.unobstructedPos,
    );

    let resolvedDist = this.unobstructedRadius;
    const f5RoomBounds = activeFloor === 5 ? getContainingHQFloor5Room(vp) : null;
    if (this.collisionSystem) {
      const keepInsideLobby = this.viewMode === "lobby" && vp.z < 4.0;
      const minCamDist = f5RoomBounds ? 1.08 : 0.65;
      resolvedDist = this.collisionSystem.resolveCameraRay(
        this.controls.target.x,
        this.controls.target.y,
        this.controls.target.z,
        this.unobstructedPos.x,
        this.unobstructedPos.y,
        this.unobstructedPos.z,
        this.resolvedPos,
        0.34,
        minCamDist,
        keepInsideLobby,
      );
    } else {
      this.resolvedPos.copy(this.unobstructedPos);
    }

    // Immediate pull-in on obstruction (zero wall clipping), smooth restore when clear
    if (resolvedDist <= this.currentActualRadius) {
      this.currentActualRadius = resolvedDist;
    } else {
      const outAlpha = reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
      this.currentActualRadius +=
        (resolvedDist - this.currentActualRadius) * outAlpha;
    }

    this.offsetVec.copy(this.unobstructedPos).sub(this.controls.target);
    const fullLen = this.offsetVec.length();
    if (fullLen > 0.001) {
      this.offsetVec.multiplyScalar(
        clamp(this.currentActualRadius, f5RoomBounds ? 1.08 : 0.65, fullLen) / fullLen,
      );
      this.camera.position.copy(this.controls.target).add(this.offsetVec);
    }
    if (f5RoomBounds) {
      this.camera.position.x = clamp(
        this.camera.position.x,
        f5RoomBounds.minX + 0.24,
        f5RoomBounds.maxX - 0.24,
      );
      this.camera.position.z = clamp(
        this.camera.position.z,
        f5RoomBounds.minZ + 0.24,
        f5RoomBounds.maxZ - 0.24,
      );
    }
    if (this.camera.position.y < 0.65) {
      this.camera.position.y = 0.65;
    }
    this.camera.lookAt(this.controls.target);
  }

  restoreCameraAngles({ viewMode, theta, phi, radius } = {}) {
    const mode = viewMode && viewMode !== "elevator" ? viewMode : "follow";
    this.setViewMode(mode, { snap: true, preserveAngle: false });
    if (!isFollowMode(this.viewMode)) {
      return;
    }
    const profile = this.getFollowProfile(this.viewMode);
    if (typeof theta === "number" && Number.isFinite(theta)) {
      this.followTheta = theta;
    }
    if (typeof phi === "number" && Number.isFinite(phi)) {
      this.followPhi = clamp(phi, profile.minPhi, profile.maxPhi);
    }
    if (typeof radius === "number" && Number.isFinite(radius)) {
      this.unobstructedRadius = clamp(radius, profile.minDist, Math.max(profile.maxDist, radius));
      this.currentActualRadius = this.unobstructedRadius;
      this.userZoomedFollow = true;
    }
    const vp = this.visitorRoot.position;
    this.controls.target.set(vp.x, vp.y + profile.lookAtHeight, vp.z);
    this.computeFollowCameraPos(
      this.controls.target,
      this.unobstructedRadius,
      this.followPhi,
      this.followTheta,
      this.unobstructedPos,
    );
    if (this.collisionSystem) {
      this.currentActualRadius = this.collisionSystem.resolveCameraRay(
        this.controls.target.x,
        this.controls.target.y,
        this.controls.target.z,
        this.unobstructedPos.x,
        this.unobstructedPos.y,
        this.unobstructedPos.z,
        this.resolvedPos,
        0.34,
        0.45,
        this.viewMode === "lobby" && vp.z < 4.0,
      );
      this.camera.position.copy(this.resolvedPos);
    } else {
      this.camera.position.copy(this.unobstructedPos);
    }
    this.controls.update();
  }

  dispose() {
    this.controls.removeEventListener("start", this.handleStart);
    this.controls.removeEventListener("end", this.handleEnd);
    this.controls.dispose();
  }
}
