import * as THREE from "three";
import { resolveQualitySettings } from "../office/config/qualitySettings";
import { InteractionManager } from "../office/controllers/InteractionManager";
import { HQ_CONFIG } from "./config/hqConfig";
import { createHQScene } from "./scene/createHQScene";
import { HQCameraController } from "./controllers/HQCameraController";
import { HQMovementController } from "./controllers/HQMovementController";

export class HQEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;
    this.paused = false;
    this.isTabVisible = document.visibilityState !== "hidden";
    this.quality = resolveQualitySettings();

    this.doorOverride = null; // null = auto proximity, true = manual open, false = manual closed
    this.doorOpenAmount = 0;
    this.wasNearDoor = false;
    this.prevVisitorZ = HQ_CONFIG.visitorSpawn.z;
    this.activeHint = null;
    this.infoModalOpen = false;
    this.receptionDialogOpen = false;

    this.lastReportedState = {
      viewMode: "overview",
      qualityTier: this.quality.tier,
      doorsOpen: false,
      nearEntrance: false,
      insideVestibule: false,
      nearReception: false,
      inElevatorAlcove: false,
      visitorPos: { x: HQ_CONFIG.visitorSpawn.x, z: HQ_CONFIG.visitorSpawn.z },
      activeHint: null,
      infoModalOpen: false,
      receptionDialogOpen: false,
    };

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: this.quality.antialias,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (error) {
      if (this.callbacks.onWebGLError) {
        this.callbacks.onWebGLError(error);
      }
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = this.quality.shadows;
    if (this.quality.shadows) {
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
    }

    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.25, 220);

    const built = createHQScene(this.quality);
    this.scene = built.scene;
    this.exterior = built.exterior;
    this.lobby = built.lobby;
    this.visitor = built.visitor;
    this.collisionSystem = built.collisionSystem;
    this.disposeScene = built.dispose;

    this.cameraController = new HQCameraController(
      this.camera,
      this.renderer.domElement,
      this.quality,
      this.visitor.root,
      () => this.emitState(true),
    );

    this.movementController = new HQMovementController({
      visitor: this.visitor,
      collisionSystem: this.collisionSystem,
      cameraController: this.cameraController,
      onInteract: () => this.triggerInteract(),
      onEscape: () => {
        if (this.receptionDialogOpen) {
          this.setReceptionDialogOpen(false);
          return true;
        }
        if (this.infoModalOpen) {
          this.setInfoModalOpen(false);
          return true;
        }
        if (this.cameraController.viewMode !== "overview") {
          this.setViewMode("overview");
          return true;
        }
        return false;
      },
    });

    this.interactionManager = new InteractionManager(
      this.renderer.domElement,
      this.camera,
      [...this.exterior.interactiveMeshes, ...this.lobby.interactiveMeshes],
      (payload) => {
        if (payload.interactionType === "entrance_door") {
          this.toggleDoors();
        } else if (payload.interactionType === "receptionist") {
          this.setReceptionDialogOpen(true);
        }
      },
    );

    this.handleResize = () => {
      if (this.disposed || !this.renderer) return;
      const nextW = this.container.clientWidth || window.innerWidth;
      const nextH = this.container.clientHeight || window.innerHeight;
      if (nextW === 0 || nextH === 0) return;

      this.renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, this.quality.maxPixelRatio),
      );
      this.camera.aspect = nextW / nextH;
      this.camera.updateProjectionMatrix();
      this.cameraController?.refreshOverviewOnResize();
      this.renderer.setSize(nextW, nextH);
      this.renderer.render(this.scene, this.camera);
    };

    this.handleContextLost = (event) => {
      event.preventDefault();
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
      if (this.callbacks.onWebGLError && !this.disposed) {
        this.callbacks.onWebGLError(new Error("WebGL context lost"));
      }
    };

    this.handleVisibilityChange = () => {
      this.isTabVisible = document.visibilityState === "visible";
      if (this.isTabVisible) {
        this.lastFrameTime = performance.now();
      }
    };

    this.renderer.domElement.addEventListener(
      "webglcontextlost",
      this.handleContextLost,
    );
    window.addEventListener("resize", this.handleResize, { passive: true });
    document.addEventListener("visibilitychange", this.handleVisibilityChange);

    this.renderer.render(this.scene, this.camera);
    this.emitState(true);
    if (this.callbacks.onReady) {
      this.callbacks.onReady();
    }

    this.lastFrameTime = performance.now();
    this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
  }

  loop(timestamp) {
    if (this.disposed) return;
    this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));

    if (!this.isTabVisible || this.paused) {
      return;
    }

    const deltaMs = Math.min(48, Math.max(1, timestamp - this.lastFrameTime));
    this.lastFrameTime = timestamp;
    const dt = deltaMs / 1000;
    const elapsed = timestamp / 1000;
    const reducedMotion = Boolean(this.quality.prefersReducedMotion);

    const moved = this.movementController.update(dt, elapsed, reducedMotion);
    this.cameraController.update(dt, moved);

    // Entrance Glass Doors Proximity + Manual Override Logic
    const vp = this.visitor.root.position;
    const distToDoor = Math.hypot(vp.x, vp.z - HQ_CONFIG.facadeFrontZ);
    const nearDoor = distToDoor < 4.6;
    const crossedDoor =
      Math.abs(vp.x) < 2.5 &&
      ((this.prevVisitorZ >= 6.0 && vp.z < 6.0) ||
        (this.prevVisitorZ <= 6.0 && vp.z > 6.0));
    const enteredZone = !this.wasNearDoor && nearDoor;

    if (enteredZone || crossedDoor) {
      this.doorOverride = null;
    }

    this.wasNearDoor = nearDoor;
    this.prevVisitorZ = vp.z;

    const shouldOpen = this.doorOverride !== null ? this.doorOverride : nearDoor;
    const targetOpen = shouldOpen ? 1 : 0;
    const doorStep = reducedMotion ? 1 : Math.min(1, dt * 5.2);
    this.doorOpenAmount += (targetOpen - this.doorOpenAmount) * doorStep;

    // Smooth lateral sliding leaf positions
    this.exterior.leftEntranceDoor.position.x = -1.08 - this.doorOpenAmount * 1.82;
    this.exterior.rightEntranceDoor.position.x = 1.08 + this.doorOpenAmount * 1.82;

    this.collisionSystem.setDoorsPassable(this.doorOpenAmount > 0.65);

    const insideVestibule = vp.z < 5.35 && Math.abs(vp.x) < 10.2;
    const nearReception =
      vp.z < 3.4 &&
      vp.z > -3.2 &&
      Math.abs(vp.x) < 4.4 &&
      Math.hypot(vp.x, vp.z - -1.95) < 4.6;
    const inElevatorAlcove = vp.z < -4.2 && Math.abs(vp.x) < 6.4;

    // Update Receptionist idle breath, gaze tracking, and greeting wave
    this.lobby?.receptionist?.updatePose(
      elapsed,
      dt,
      vp,
      nearReception || this.receptionDialogOpen,
      reducedMotion,
    );

    const viewMode = this.cameraController.viewMode;
    const isExteriorView = viewMode === "overview" || viewMode === "entrance";

    if (nearReception && !isExteriorView) {
      this.activeHint = {
        id: "receptionist",
        title: "Receptionist",
        actionText: "Press E or Click to Greet · Floor 1 Reception",
      };
    } else if (inElevatorAlcove && !isExteriorView) {
      this.activeHint = {
        id: "elevator-alcove",
        title: "Elevator Bank Alcove",
        actionText: "Floors 1–10 Elevator Portal (Coming in Phase 3)",
      };
    } else if (nearDoor) {
      this.activeHint = {
        id: "entrance-doors",
        title: "Main Entrance Glass Doors",
        actionText:
          this.doorOpenAmount > 0.5
            ? "Press E to Close Doors · Walk inside to enter"
            : "Press E or Click to Open Entrance Doors",
      };
    } else if (insideVestibule && !isExteriorView) {
      this.activeHint = {
        id: "lobby",
        title: "Floor 1 — Grand Reception Lobby",
        actionText: "Walk to Receptionist or Rear Elevator Alcove",
      };
    } else {
      this.activeHint = null;
    }

    this.renderer.render(this.scene, this.camera);
    this.emitState(false);
  }

  emitState(force = false) {
    if (!this.callbacks.onStateChange) return;

    const vp = this.visitor.root.position;
    const doorsOpen = this.doorOpenAmount > 0.45;
    const nearEntrance = Math.hypot(vp.x, vp.z - HQ_CONFIG.facadeFrontZ) < 4.6;
    const insideVestibule = vp.z < 5.35 && Math.abs(vp.x) < 10.2;
    const nearReception =
      vp.z < 3.4 &&
      vp.z > -3.2 &&
      Math.abs(vp.x) < 4.4 &&
      Math.hypot(vp.x, vp.z - -1.95) < 4.6;
    const inElevatorAlcove = vp.z < -4.2 && Math.abs(vp.x) < 6.4;
    const prev = this.lastReportedState;

    if (
      !force &&
      prev.viewMode === this.cameraController.viewMode &&
      prev.doorsOpen === doorsOpen &&
      prev.nearEntrance === nearEntrance &&
      prev.insideVestibule === insideVestibule &&
      prev.nearReception === nearReception &&
      prev.inElevatorAlcove === inElevatorAlcove &&
      prev.infoModalOpen === this.infoModalOpen &&
      prev.receptionDialogOpen === this.receptionDialogOpen &&
      prev.activeHint?.id === this.activeHint?.id &&
      prev.activeHint?.actionText === this.activeHint?.actionText
    ) {
      return;
    }

    this.lastReportedState = {
      viewMode: this.cameraController.viewMode,
      qualityTier: this.quality.tier,
      doorsOpen,
      nearEntrance,
      insideVestibule,
      nearReception,
      inElevatorAlcove,
      visitorPos: { x: Number(vp.x.toFixed(2)), z: Number(vp.z.toFixed(2)) },
      activeHint: this.activeHint,
      infoModalOpen: this.infoModalOpen,
      receptionDialogOpen: this.receptionDialogOpen,
    };

    this.callbacks.onStateChange(this.lastReportedState);
  }

  setViewMode(mode) {
    if (mode === "lobby") {
      this.doorOverride = true;
      const vp = this.visitor.root.position;
      if (vp.z >= 5.35) {
        this.movementController?.walkPath([
          { x: 0, z: 6.4 },
          { x: 0, z: 1.6 },
        ]);
      }
    }
    this.cameraController?.setViewMode(mode);
    this.emitState(true);
  }

  walkToEntrance() {
    this.receptionDialogOpen = false;
    this.cameraController?.setViewMode("follow");
    this.movementController?.walkToPoint(0, 7.6);
  }

  enterBuilding() {
    this.receptionDialogOpen = false;
    this.doorOverride = true;
    this.cameraController?.setViewMode("lobby");
    this.movementController?.walkPath([
      { x: 0, z: 6.2 },
      { x: 0, z: 1.2 },
    ]);
  }

  walkToElevatorAlcove() {
    this.receptionDialogOpen = false;
    this.doorOverride = true;
    const vp = this.visitor.root.position;
    if (vp.z >= 5.35) {
      this.movementController?.walkPath([
        { x: 0, z: 6.2 },
        { x: 4.85, z: 1.2 },
        { x: 4.85, z: -5.4 },
        { x: 0.4, z: -6.4 },
      ]);
    } else if (vp.z > -4.0) {
      const sideX = vp.x < 0 ? -4.85 : 4.85;
      this.movementController?.walkPath([
        { x: sideX, z: 0.6 },
        { x: sideX, z: -5.4 },
        { x: 0.4, z: -6.4 },
      ]);
    } else {
      this.movementController?.walkToPoint(0.4, -6.4);
    }
    this.cameraController?.setViewMode("lobby");
    this.emitState(true);
  }

  toggleDoors() {
    const nextOpen = !(this.doorOpenAmount > 0.45 || this.doorOverride === true);
    this.doorOverride = nextOpen;
    this.emitState(true);
  }

  setReceptionDialogOpen(open) {
    this.receptionDialogOpen = Boolean(open);
    this.emitState(true);
  }

  triggerInteract() {
    const vp = this.visitor.root.position;
    const nearReception =
      vp.z < 3.4 &&
      vp.z > -3.2 &&
      Math.abs(vp.x) < 4.4 &&
      Math.hypot(vp.x, vp.z - -1.95) < 4.6;

    if (nearReception) {
      this.setReceptionDialogOpen(!this.receptionDialogOpen);
      return;
    }

    if (Math.hypot(vp.x, vp.z - HQ_CONFIG.facadeFrontZ) < 5.2) {
      this.toggleDoors();
      return;
    }

    if (vp.z < 5.35 && Math.abs(vp.x) < 10.2) {
      this.movementController?.walkToPoint(0, 1.0);
    } else {
      this.walkToEntrance();
    }
  }

  setVirtualInput(forward, right) {
    this.movementController?.setVirtualInput(forward, right);
  }

  setInfoModalOpen(open) {
    this.infoModalOpen = Boolean(open);
    this.emitState(true);
  }

  zoomBy(delta) {
    this.cameraController?.zoomBy(delta);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    if (this.renderer?.domElement && this.handleContextLost) {
      this.renderer.domElement.removeEventListener(
        "webglcontextlost",
        this.handleContextLost,
      );
    }
    window.removeEventListener("resize", this.handleResize);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);

    this.interactionManager?.dispose();
    this.movementController?.dispose();
    this.cameraController?.dispose();
    this.disposeScene?.();

    if (this.renderer) {
      this.renderer.renderLists?.dispose?.();
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
