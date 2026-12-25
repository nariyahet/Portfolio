import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { OFFICE_BOUNDS, OFFICE_ZONES } from "../config/officeZones";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export class CameraRig {
  constructor(camera, domElement, quality, onModeChange) {
    this.camera = camera;
    this.quality = quality;
    this.onModeChange = onModeChange;

    this.mode = "scroll"; // "scroll" | "free"
    this.paused = false;

    this.targetProgress = 0;
    this.currentProgress = 0;

    // Blend factor from free-roam camera back onto scroll spline (0..1)
    this.splineBlend = 1;
    this.scrollZoomScale = 1;

    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = !quality.prefersReducedMotion;
    this.controls.dampingFactor = 0.065;
    this.controls.enableZoom = false; // Normal wheel drives scroll tour cleanly
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = false;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.14;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 42;
    this.controls.rotateSpeed = 0.72;
    this.controls.panSpeed = 0.85;

    const camPoints = OFFICE_ZONES.map((z) => new THREE.Vector3(...z.cameraPos));
    const lookPoints = OFFICE_ZONES.map((z) => new THREE.Vector3(...z.lookAt));

    this.cameraCurve = new THREE.CatmullRomCurve3(camPoints, false, "catmullrom", 0.45);
    this.lookAtCurve = new THREE.CatmullRomCurve3(lookPoints, false, "catmullrom", 0.45);

    this.desiredPos = new THREE.Vector3();
    this.desiredLookAt = new THREE.Vector3();
    this.forwardVec = new THREE.Vector3();
    this.rightVec = new THREE.Vector3();
    this.moveDelta = new THREE.Vector3();
    this.zoomOffsetVec = new THREE.Vector3();

    this.handleControlsStart = () => {
      if (this.mode !== "free") {
        this.setMode("free");
      }
    };

    this.controls.addEventListener("start", this.handleControlsStart);

    // Initialize at Zone 0
    this.cameraCurve.getPointAt(0, this.desiredPos);
    this.lookAtCurve.getPointAt(0, this.desiredLookAt);
    this.camera.position.copy(this.desiredPos);
    this.controls.target.copy(this.desiredLookAt);
    this.controls.update();
  }

  setMode(nextMode) {
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    if (nextMode === "scroll") {
      // Start smoothly blending from current camera position back onto the spline
      this.splineBlend = 0;
    }
    if (this.onModeChange) {
      this.onModeChange(nextMode);
    }
  }

  setPaused(paused) {
    this.paused = paused;
  }

  addScrollDelta(deltaProgress) {
    if (this.paused) return;
    this.setMode("scroll");
    this.targetProgress = clamp(this.targetProgress + deltaProgress, 0, 1);
  }

  setScrollProgress(progress) {
    this.setMode("scroll");
    this.targetProgress = clamp(progress, 0, 1);
  }

  goToZone(zoneIndex) {
    const zone = OFFICE_ZONES[zoneIndex];
    if (!zone) return;
    this.setPaused(false);
    this.setMode("scroll");
    this.targetProgress = zone.scrollAt;
  }

  releaseFreeExplore() {
    this.setMode("scroll");
  }

  zoomBy(delta) {
    if (this.mode === "scroll") {
      this.scrollZoomScale = clamp(
        this.scrollZoomScale + delta * 0.04,
        0.68,
        1.4,
      );
      return;
    }

    this.zoomOffsetVec.copy(this.camera.position).sub(this.controls.target);
    const currentDist = this.zoomOffsetVec.length();
    const nextDist = clamp(
      currentDist + delta,
      this.controls.minDistance,
      this.controls.maxDistance,
    );
    this.zoomOffsetVec.setLength(nextDist);
    this.camera.position.copy(this.controls.target).add(this.zoomOffsetVec);
  }

  moveHorizontal(inputForward, inputRight, deltaSeconds) {
    if (this.paused || (inputForward === 0 && inputRight === 0)) return;

    this.setMode("free");

    this.camera.getWorldDirection(this.forwardVec);
    this.forwardVec.y = 0;
    if (this.forwardVec.lengthSq() > 0.0001) {
      this.forwardVec.normalize();
    } else {
      this.forwardVec.set(0, 0, -1);
    }

    this.rightVec.crossVectors(this.forwardVec, this.camera.up).normalize();

    const speed = this.quality.prefersReducedMotion ? 9 : 13;
    this.moveDelta
      .set(0, 0, 0)
      .addScaledVector(this.forwardVec, inputForward)
      .addScaledVector(this.rightVec, inputRight);

    if (this.moveDelta.lengthSq() > 1) {
      this.moveDelta.normalize();
    }

    this.moveDelta.multiplyScalar(speed * deltaSeconds);

    const nextTargetX = clamp(
      this.controls.target.x + this.moveDelta.x,
      OFFICE_BOUNDS.minX,
      OFFICE_BOUNDS.maxX,
    );
    const nextTargetZ = clamp(
      this.controls.target.z + this.moveDelta.z,
      OFFICE_BOUNDS.minZ,
      OFFICE_BOUNDS.maxZ,
    );

    const actualDx = nextTargetX - this.controls.target.x;
    const actualDz = nextTargetZ - this.controls.target.z;

    this.controls.target.x = nextTargetX;
    this.controls.target.z = nextTargetZ;
    this.camera.position.x += actualDx;
    this.camera.position.z += actualDz;
  }

  getActiveZoneIndex() {
    let closestIndex = 0;
    let smallestDiff = Infinity;
    OFFICE_ZONES.forEach((zone, index) => {
      const diff = Math.abs(zone.scrollAt - this.currentProgress);
      if (diff < smallestDiff) {
        smallestDiff = diff;
        closestIndex = index;
      }
    });
    return closestIndex;
  }

  getTargetZoneIndex() {
    let closestIndex = 0;
    let smallestDiff = Infinity;
    OFFICE_ZONES.forEach((zone, index) => {
      const diff = Math.abs(zone.scrollAt - this.targetProgress);
      if (diff < smallestDiff) {
        smallestDiff = diff;
        closestIndex = index;
      }
    });
    return closestIndex;
  }

  update(deltaSeconds) {
    if (this.paused) {
      return;
    }

    if (this.mode === "scroll") {
      const progressRate = this.quality.prefersReducedMotion ? 1 : 1 - Math.exp(-5.5 * deltaSeconds);
      this.currentProgress +=
        (this.targetProgress - this.currentProgress) * progressRate;

      const u = clamp(this.currentProgress, 0, 1);
      this.cameraCurve.getPointAt(u, this.desiredPos);
      this.lookAtCurve.getPointAt(u, this.desiredLookAt);

      if (Math.abs(this.scrollZoomScale - 1) > 0.005) {
        this.zoomOffsetVec
          .copy(this.desiredPos)
          .sub(this.desiredLookAt)
          .multiplyScalar(this.scrollZoomScale);
        this.desiredPos.copy(this.desiredLookAt).add(this.zoomOffsetVec);
      }

      const blendStep = this.quality.prefersReducedMotion
        ? 1
        : 1 - Math.exp(-4.8 * deltaSeconds);
      this.splineBlend = Math.min(1, this.splineBlend + blendStep * 0.55);

      const lerpAlpha = this.splineBlend < 0.99 ? blendStep : 1 - Math.exp(-7 * deltaSeconds);
      this.camera.position.lerp(this.desiredPos, lerpAlpha);
      this.controls.target.lerp(this.desiredLookAt, lerpAlpha);
    } else {
      // Clamp OrbitControls pan target inside compound bounds
      this.controls.target.x = clamp(
        this.controls.target.x,
        OFFICE_BOUNDS.minX,
        OFFICE_BOUNDS.maxX,
      );
      this.controls.target.z = clamp(
        this.controls.target.z,
        OFFICE_BOUNDS.minZ,
        OFFICE_BOUNDS.maxZ,
      );
      this.camera.position.y = clamp(
        this.camera.position.y,
        OFFICE_BOUNDS.minY,
        OFFICE_BOUNDS.maxY,
      );
    }

    this.controls.update();
  }

  dispose() {
    this.controls.removeEventListener("start", this.handleControlsStart);
    this.controls.dispose();
  }
}
