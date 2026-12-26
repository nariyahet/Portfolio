import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { HQ_CONFIG } from "../config/hqConfig";
import { ELEVATOR_CONFIG } from "../elevator/elevatorConfig";

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class HQCameraController {
  constructor(camera, domElement, quality, visitorRoot, onModeChange) {
    this.camera = camera;
    this.quality = quality;
    this.visitorRoot = visitorRoot;
    this.onModeChange = onModeChange;

    this.viewMode = "overview"; // "overview" | "entrance" | "follow"
    this.isOrbitDragging = false;
    this.manualPresetBlend = 0;

    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = !quality.prefersReducedMotion;
    this.controls.dampingFactor = 0.07;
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
    this.userOrbitedOverview = false;
    this.applyOverviewPreset(true);

    this.lastVisitorPos = visitorRoot.position.clone();
    this.deltaVisitor = new THREE.Vector3();
    this.forwardVec = new THREE.Vector3();
    this.rightVec = new THREE.Vector3();
    this.offsetVec = new THREE.Vector3();

    this.handleStart = () => {
      this.isOrbitDragging = true;
      this.manualPresetBlend = 0;
      if (this.viewMode === "overview") {
        this.userOrbitedOverview = true;
      }
    };
    this.handleEnd = () => {
      this.isOrbitDragging = false;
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

  applyOverviewPreset(snapImmediately = false) {
    const preset = this.getOverviewPreset();
    this.desiredPos.set(...preset.pos);
    this.desiredTarget.set(...preset.lookAt);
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

  setViewMode(mode) {
    if (this.viewMode !== mode) {
      this.viewMode = mode;
      if (this.onModeChange) {
        this.onModeChange(mode);
      }
    }

    if (mode === "overview") {
      this.userOrbitedOverview = false;
      this.applyOverviewPreset(false);
    } else if (mode === "entrance") {
      const vp = this.visitorRoot.position;
      this.desiredTarget.set(0, 2.2, 6.2);
      this.desiredPos.set(vp.x + 5.2, 5.2, Math.max(vp.z + 6.5, 13.5));
      this.manualPresetBlend = 1;
    } else if (mode === "elevator") {
      this.desiredPos.set(...ELEVATOR_CONFIG.cabinCamera.pos);
      this.desiredTarget.set(...ELEVATOR_CONFIG.cabinCamera.lookAt);
      this.manualPresetBlend = 1;
    } else if (mode === "upper_landing") {
      const portrait = (this.camera.aspect || 1) < 0.9;
      this.desiredTarget.set(-0.75, 1.42, -4.8);
      this.desiredPos.set(portrait ? 2.85 : 4.35, 2.15, portrait ? -0.45 : -0.5);
      this.manualPresetBlend = 1;
    } else if (mode === "upper_floor") {
      const vp = this.visitorRoot.position;
      const portrait = (this.camera.aspect || 1) < 0.9;
      const targetX = clamp(vp.x * 0.72, -6.5, 6.5);
      const targetZ = clamp(vp.z + 2.2, -3.5, 4.4);
      this.desiredTarget.set(targetX, 1.45, targetZ);
      this.desiredPos.set(
        clamp(vp.x + (portrait ? 2.6 : 4.2), -9.2, 9.2),
        portrait ? 2.85 : 2.95,
        clamp(vp.z + (portrait ? 5.6 : 5.2), -1.6, 5.15),
      );
      this.manualPresetBlend = 1;
    } else if (mode === "lobby") {
      const vp = this.visitorRoot.position;
      const inAlcove = vp.z < -3.95 && Math.abs(vp.x) < 9.5;
      const inside = vp.z < 5.35 && Math.abs(vp.x) < 10.2;
      const portrait = (this.camera.aspect || 1) < 0.9;
      if (inAlcove) {
        // Strictly past the z = -3.6 Reception Feature Wall inside Elevator Bank Alcove
        this.desiredTarget.set(portrait ? 0 : -0.25, 1.42, -6.3);
        this.desiredPos.set(portrait ? 2.15 : 2.95, 2.22, portrait ? -4.05 : -4.15);
      } else if (inside) {
        this.desiredTarget.set(0, 1.4, -1.7);
        this.desiredPos.set(
          portrait ? 3.8 : 2.6,
          portrait ? 2.75 : 2.55,
          portrait ? 5.5 : Math.min(5.4, Math.max(vp.z + 3.6, 3.2)),
        );
      } else {
        this.desiredTarget.set(0, 1.4, -1.6);
        this.desiredPos.set(portrait ? 3.8 : 2.6, portrait ? 2.75 : 2.55, 5.45);
      }
      this.manualPresetBlend = 1;
    } else if (mode === "follow") {
      const vp = this.visitorRoot.position;
      const inside = vp.z < 5.35 && Math.abs(vp.x) < 10.2;
      const portrait = (this.camera.aspect || 1) < 0.9;
      if (inside) {
        const lcfg = HQ_CONFIG.lobbyFollowOffset;
        this.desiredTarget.set(vp.x, vp.y + lcfg.lookAtHeight, vp.z - 1.4);
        this.desiredPos.set(
          clamp(vp.x + (portrait ? 2.6 : 1.6), -9.4, 9.4),
          portrait ? 2.7 : lcfg.height,
          clamp(vp.z + (portrait ? 6.0 : lcfg.distance), -8.5, 5.5),
        );
      } else {
        const cfg = HQ_CONFIG.followCameraOffset;
        this.desiredTarget.set(vp.x, vp.y + cfg.lookAtHeight, vp.z);
        this.desiredPos.set(
          vp.x + 2.8,
          vp.y + cfg.height,
          vp.z + cfg.distance,
        );
      }
      this.manualPresetBlend = 1;
    }
  }

  zoomBy(delta) {
    this.manualPresetBlend = 0;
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

  update(dt, visitorMoved) {
    const vp = this.visitorRoot.position;
    this.deltaVisitor.subVectors(vp, this.lastVisitorPos);
    this.lastVisitorPos.copy(vp);

    const insideLobby = vp.z < 5.35 && Math.abs(vp.x) < 10.2;

    if (
      visitorMoved &&
      this.viewMode !== "follow" &&
      this.viewMode !== "lobby" &&
      this.viewMode !== "elevator" &&
      this.viewMode !== "upper_landing" &&
      this.viewMode !== "upper_floor"
    ) {
      // Smoothly transition from exterior skyline view into walking follow-cam
      this.setViewMode(insideLobby ? "lobby" : "follow");
    } else if (visitorMoved && this.viewMode === "follow" && insideLobby) {
      // Automatically lower camera inside the Floor 1 lobby ceiling when crossing doorway
      this.setViewMode("lobby");
    } else if (visitorMoved && this.viewMode === "lobby" && !insideLobby) {
      this.setViewMode("follow");
    }

    const inAlcove = this.viewMode === "lobby" && vp.z < -3.95 && Math.abs(vp.x) < 9.5;
    if (
      (this.viewMode === "follow" ||
        (this.viewMode === "lobby" && !inAlcove) ||
        this.viewMode === "upper_landing" ||
        this.viewMode === "upper_floor") &&
      !this.isOrbitDragging
    ) {
      if (this.manualPresetBlend > 0.005) {
        this.desiredPos.add(this.deltaVisitor);
        this.desiredTarget.add(this.deltaVisitor);
      } else {
        // Carry camera & target gently with visitor delta
        this.camera.position.add(this.deltaVisitor);
        this.controls.target.add(this.deltaVisitor);
      }
    }

    if (this.manualPresetBlend > 0.005 && !this.isOrbitDragging) {
      const alpha = this.quality.prefersReducedMotion
        ? 1
        : 1 - Math.exp(-5.5 * dt);
      this.camera.position.lerp(this.desiredPos, alpha);
      this.controls.target.lerp(this.desiredTarget, alpha);
      if (this.camera.position.distanceTo(this.desiredPos) < 0.06) {
        this.manualPresetBlend = 0;
      }
    }

    if (this.viewMode === "elevator") {
      // Keep camera cleanly inside the Titanium cabin bounds
      this.camera.position.x = clamp(this.camera.position.x, -1.4, 1.4);
      this.camera.position.z = clamp(this.camera.position.z, -8.92, -6.72);
      this.camera.position.y = clamp(this.camera.position.y, 0.9, 2.65);
      this.controls.minDistance = 1.1;
      this.controls.maxDistance = 3.8;
    } else if (this.viewMode === "upper_landing") {
      this.camera.position.x = clamp(this.camera.position.x, -5.8, 5.8);
      this.camera.position.z = clamp(this.camera.position.z, -6.3, -0.45);
      this.camera.position.y = clamp(this.camera.position.y, 1.2, 3.7);
      this.controls.minDistance = 2.8;
      this.controls.maxDistance = 12;
    } else if (this.viewMode === "upper_floor") {
      this.camera.position.x = clamp(this.camera.position.x, -9.6, 9.6);
      this.camera.position.z = clamp(this.camera.position.z, -6.2, 5.35);
      this.camera.position.y = clamp(this.camera.position.y, 1.25, 3.65);
      this.controls.minDistance = 2.4;
      this.controls.maxDistance = 15.5;
    } else if (insideLobby && (this.viewMode === "lobby" || this.viewMode === "follow")) {
      // Keep camera comfortably below Floor 1 4.25m coffered ceiling & inside walls
      this.camera.position.x = clamp(this.camera.position.x, -9.8, 9.8);
      this.camera.position.z = clamp(this.camera.position.z, -8.8, 5.55);
      this.camera.position.y = clamp(this.camera.position.y, 1.25, 3.8);
      this.controls.minDistance = 2.2;
      this.controls.maxDistance = 15;
    } else {
      this.camera.position.y = clamp(this.camera.position.y, 1.4, 52);
      this.controls.minDistance = 4.5;
      this.controls.maxDistance = 98;
    }
    this.controls.update();
  }

  dispose() {
    this.controls.removeEventListener("start", this.handleStart);
    this.controls.removeEventListener("end", this.handleEnd);
    this.controls.dispose();
  }
}
