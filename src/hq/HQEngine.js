import * as THREE from "three";
import projects from "../data/projects";
import {
  getNextQualityTier,
  getQualityPreset,
  resolveQualitySettings,
} from "../office/config/qualitySettings";
import { InteractionManager } from "../office/controllers/InteractionManager";
import { HQ_CONFIG } from "./config/hqConfig";
import { createHQScene } from "./scene/createHQScene";
import { HQCameraController } from "./controllers/HQCameraController";
import { HQMovementController } from "./controllers/HQMovementController";
import {
  ELEVATOR_CONFIG,
  ELEVATOR_FLOORS,
  getElevatorPose,
} from "./elevator/elevatorConfig";
import { ElevatorController } from "./elevator/ElevatorController";
import {
  HQ_FLOOR5_ALL_SEATS,
  findNearestInteractableSeatWithDistance,
  getSeatById,
} from "../shared/furniture/seatingSystem";

export class HQEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;
    this.suspended = false;
    this.paused = false;
    this.isTabVisible = document.visibilityState !== "hidden";
    this.quality = resolveQualitySettings();

    this.doorOverride = null; // null = auto proximity, true = manual open, false = manual closed
    this.doorOpenAmount = 0;
    this.floor5DoorOverride = null;
    this.floor5DoorOpenAmount = 0;
    this.wasNearDoor = false;
    this.wasNearFloor5Door = false;
    this.prevVisitorZ = HQ_CONFIG.visitorSpawn.z;
    this.activeHint = null;
    this.infoModalOpen = false;
    this.receptionDialogOpen = false;
    this.floorModal = null;
    this.floor5OfficePanel = null;
    this.floor5ProjectSlug = null;
    this.activeFloorInstance = null;
    this.nearestStation = null;

    this.lastReportedState = {
      viewMode: "overview",
      qualityTier: this.quality.tier,
      doorsOpen: false,
      floor5InOffice: false,
      floor5DoorsOpen: false,
      nearEntrance: false,
      insideVestibule: false,
      nearReception: false,
      inElevatorAlcove: false,
      visitorPos: { x: HQ_CONFIG.visitorSpawn.x, z: HQ_CONFIG.visitorSpawn.z },
      activeHint: null,
      infoModalOpen: false,
      receptionDialogOpen: false,
      floorModal: null,
      floor5OfficePanel: null,
      floor5ProjectSlug: null,
      floor5MeetingContext: null,
      floorStations: [],
      elevator: {
        state: "IDLE",
        isBusy: false,
        doorsOpen: false,
        currentFloor: 1,
        displayFloor: 1,
        targetFloor: 1,
        currentFloorTitle: ELEVATOR_FLOORS[0].title,
        targetFloorTitle: ELEVATOR_FLOORS[0].title,
        panelOpen: false,
        statusNote: "",
      },
    };
    this.queuedBoardOnArrival = false;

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
    this.renderer.shadowMap.autoUpdate = false;
    if (this.quality.shadows) {
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.shadowMap.needsUpdate = true;
    }

    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.25, 220);

    const built = createHQScene(this.quality, this.renderer);
    this.scene = built.scene;
    this.matCtx = built.matCtx;
    this.exterior = built.exterior;
    this.lobby = built.lobby;
    this.elevator = built.elevator;
    this.visitor = built.visitor;
    this.collisionSystem = built.collisionSystem;
    this.lights = built.lights;
    this.disposeScene = built.dispose;
    this.shadowNeedsRefresh = true;
    this.contextLost = false;
    this.qualityApplyRaf = null;
    this.qualityApplyTimer = null;

    this.elevatorController = new ElevatorController({
      scene: this.scene,
      matCtx: this.matCtx,
      quality: this.quality,
      assembly: this.elevator,
      visitor: this.visitor,
      movementController: null,
      cameraController: null,
      collisionSystem: this.collisionSystem,
      lobbyGroup: this.lobby.lobbyGroup,
      exteriorGroup: this.exterior.exteriorGroup,
      onStateChange: () => this.emitState(true),
      onFloorMounted: (floorNumber, floorInstance) => {
        this.activeFloorInstance = floorInstance || null;
        this.floorModal = null;
        this.nearestStation = null;
        this.shadowNeedsRefresh = true;
        this.updateInteractiveTargets(floorNumber, floorInstance);
        this.emitState(true);
      },
    });

    this.handleResize = () => {
      if (this.disposed || this.suspended || !this.renderer) return;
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
      if (this.quality.shadows) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      this.renderer.render(this.scene, this.camera);
    };

    this.handleContextLost = (event) => {
      event.preventDefault();
      this.contextLost = true;
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    };

    this.handleContextRestored = () => {
      if (this.disposed || this.suspended || !this.renderer) return;
      this.contextLost = false;
      this.scene.traverse((obj) => {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.map) m.map.needsUpdate = true;
          if (m.bumpMap) m.bumpMap.needsUpdate = true;
          if (m.roughnessMap) m.roughnessMap.needsUpdate = true;
          if (m.emissiveMap) m.emissiveMap.needsUpdate = true;
          m.needsUpdate = true;
        });
      });
      this.renderer.setPixelRatio(this.quality.pixelRatio);
      this.renderer.shadowMap.enabled = this.quality.shadows;
      this.renderer.shadowMap.autoUpdate = false;
      this.shadowNeedsRefresh = true;
      if (this.quality.shadows) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      this.renderer.render(this.scene, this.camera);
      this.lastFrameTime = performance.now();
      this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
    };

    this.handleVisibilityChange = () => {
      this.isTabVisible = document.visibilityState === "visible";
      if (this.isTabVisible) {
        this.lastFrameTime = performance.now();
      }
    };

    this.attachInputControllers(1, null);

    this.renderer.domElement.addEventListener(
      "webglcontextlost",
      this.handleContextLost,
    );
    this.renderer.domElement.addEventListener(
      "webglcontextrestored",
      this.handleContextRestored,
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

  getInteractiveTargetsForFloor(floorNumber, floorInstance) {
    if (floorNumber === 1) {
      return [
        ...this.exterior.interactiveMeshes,
        ...this.lobby.interactiveMeshes,
        ...(this.elevator?.interactiveMeshes || []),
      ];
    }
    if (floorNumber === 5) {
      return [
        ...(this.elevator?.interactiveMeshes || []),
        ...(this.elevator?.floor5PortalMeshes || []),
        ...(floorInstance?.interactiveMeshes || []),
      ];
    }
    return [
      ...(this.elevator?.interactiveMeshes || []),
      ...(floorInstance?.interactiveMeshes || []),
    ];
  }

  updateInteractiveTargets(floorNumber, floorInstance) {
    if (!this.interactionManager) return;
    this.interactionManager.interactiveObjects = this.getInteractiveTargetsForFloor(
      floorNumber,
      floorInstance,
    );
  }

  attachInputControllers(floorNumber = 1, floorInstance = null, initialViewMode = "overview") {
    this.cameraController = new HQCameraController(
      this.camera,
      this.renderer.domElement,
      this.quality,
      this.visitor.root,
      this.collisionSystem,
      () => this.emitState(true),
    );
    if (initialViewMode && initialViewMode !== "overview") {
      this.cameraController.setViewMode(initialViewMode, { snap: true });
    }

    this.movementController = new HQMovementController({
      visitor: this.visitor,
      collisionSystem: this.collisionSystem,
      cameraController: this.cameraController,
      onInteract: () => this.triggerInteract(),
      onEscape: () => {
        if (this.floor5ProjectSlug) {
          this.setFloor5Project(null);
          return true;
        }
        if (this.floor5OfficePanel) {
          this.setFloor5OfficePanel(null);
          return true;
        }
        if (this.floorModal) {
          this.setFloorModal(null);
          return true;
        }
        if (this.receptionDialogOpen) {
          this.setReceptionDialogOpen(false);
          return true;
        }
        if (this.infoModalOpen) {
          this.setInfoModalOpen(false);
          return true;
        }
        if (this.elevatorController?.fsm.isBusy()) {
          return true;
        }
        if (this.elevatorController?.fsm.state === "SELECTING") {
          return this.elevatorController.exitCabinSafely();
        }
        const curFloor = this.elevatorController?.currentFloor || 1;
        if (curFloor > 1) {
          const expectedMode = curFloor === 5 ? "upper_landing" : "upper_floor";
          if (this.cameraController.viewMode !== expectedMode) {
            this.cameraController.setViewMode(expectedMode);
            this.emitState(true);
            return true;
          }
          return false;
        }
        if (this.cameraController.viewMode !== "overview") {
          this.setViewMode("overview");
          return true;
        }
        return false;
      },
    });

    if (this.elevatorController) {
      this.elevatorController.movementController = this.movementController;
      this.elevatorController.cameraController = this.cameraController;
    }

    this.interactionManager = new InteractionManager(
      this.renderer.domElement,
      this.camera,
      this.getInteractiveTargetsForFloor(floorNumber, floorInstance),
      (payload) => {
        if (payload.interactionType === "elevator_call") {
          this.boardElevator();
        } else if (payload.interactionType === "elevator_panel") {
          if (payload.floorNumber) {
            if (!this.selectElevatorFloor(payload.floorNumber)) {
              this.boardElevator();
            }
          } else {
            this.boardElevator();
          }
        } else if (payload.interactionType === "open_office_route") {
          if (this.elevatorController?.currentFloor === 5) {
            this.toggleFloor5Doors();
          }
        } else if (payload.interactionType === "seat" && payload.seatId && this.elevatorController?.currentFloor === 5) {
          const seat = getSeatById(HQ_FLOOR5_ALL_SEATS, payload.seatId);
          if (seat) {
            if (this.movementController?.isSeatedOrSitting()) {
              this.movementController.standUp();
            } else {
              this.movementController?.startSit(seat);
            }
          }
        } else if (payload.interactionType === "reception" && this.elevatorController?.currentFloor === 5) {
          this.setFloor5OfficePanel("reception");
        } else if (payload.interactionType === "panel" && payload.panelId && this.elevatorController?.currentFloor === 5) {
          this.setFloor5OfficePanel(payload.panelId);
        } else if (payload.interactionType === "project" && payload.projectSlug && this.elevatorController?.currentFloor === 5) {
          this.setFloor5Project(payload.projectSlug);
        } else if (payload.interactionType === "project_slide" && this.elevatorController?.currentFloor === 5) {
          this.activeFloorInstance?.boardroom?.cycleSlide?.(payload.delta || 1);
          if (this.floor5ProjectSlug) {
            const nextProj = this.activeFloorInstance?.boardroom?.getCurrentProject?.();
            if (nextProj?.slug) {
              this.floor5ProjectSlug = nextProj.slug;
            }
          }
          this.emitState(true);
        } else if (payload.interactionType === "project_current" && this.elevatorController?.currentFloor === 5) {
          const activeProject = this.activeFloorInstance?.boardroom?.getCurrentProject?.();
          if (activeProject?.slug) {
            this.setFloor5Project(activeProject.slug);
          }
        } else if (payload.interactionType === "floor_station") {
          const station = this.activeFloorInstance?.stations?.find(
            (s) => s.id === payload.stationId,
          );
          if (station) {
            this.setFloorModal(station);
          }
        } else if (this.elevatorController?.currentFloor === 1) {
          if (payload.interactionType === "entrance_door") {
            this.toggleDoors();
          } else if (payload.interactionType === "receptionist") {
            this.setReceptionDialogOpen(true);
          }
        }
      },
      {
        shouldCheckHover: () =>
          !this.paused &&
          !this.floorModal &&
          !this.floor5OfficePanel &&
          !this.floor5ProjectSlug &&
          !this.receptionDialogOpen &&
          !this.infoModalOpen &&
          !this.elevatorController?.fsm.isBusy(),
      },
    );
  }

  syncQualityTierState(nextTier) {
    if (this.disposed) return;
    this.quality = getQualityPreset(nextTier, this.quality);
    if (this.elevatorController) {
      this.elevatorController.quality = this.quality;
    }
  }

  setQualityTier(nextTier) {
    if (this.disposed || !this.renderer) return;
    const nextQuality = getQualityPreset(nextTier, this.quality);
    if (nextQuality.tier === this.quality.tier) return;
    this.quality = nextQuality;
    if (this.elevatorController) {
      this.elevatorController.quality = this.quality;
    }
    if (!this.suspended) {
      this.emitState(true);
    }

    if (this.qualityApplyRaf) {
      cancelAnimationFrame(this.qualityApplyRaf);
      this.qualityApplyRaf = null;
    }
    if (this.qualityApplyTimer) {
      clearTimeout(this.qualityApplyTimer);
      this.qualityApplyTimer = null;
    }

    if (this.suspended) return;

    this.qualityApplyRaf = requestAnimationFrame(() => {
      this.qualityApplyRaf = null;
      this.qualityApplyTimer = setTimeout(() => {
        this.qualityApplyTimer = null;
        if (this.disposed || this.suspended || !this.renderer) return;
        const targetDpr = this.quality.pixelRatio;
        if (this.renderer.getPixelRatio() !== targetDpr) {
          this.renderer.setPixelRatio(targetDpr);
        }
        const shadowChanged =
          this.renderer.shadowMap.enabled !== this.quality.shadows;
        this.renderer.shadowMap.enabled = this.quality.shadows;
        this.renderer.shadowMap.autoUpdate = false;
        if (this.lights?.sunLight) {
          this.lights.sunLight.castShadow = this.quality.shadows;
        }
        if (this.lights?.rimLight) {
          this.lights.rimLight.visible = this.quality.tier !== "low";
        }
        this.shadowNeedsRefresh = Boolean(this.quality.shadows);
        if (this.quality.shadows && (shadowChanged || this.paused)) {
          this.renderer.shadowMap.needsUpdate = true;
        }
        if (this.paused) {
          this.renderer.render(this.scene, this.camera);
        }
      }, 0);
    });
  }

  cycleQualityTier() {
    this.setQualityTier(getNextQualityTier(this.quality.tier));
  }

  /**
   * Suspends HQ animation & detaches canvas/window input listeners without destroying
   * the WebGLRenderer or HQ scene state so Floor 5 Integrated Office shares one renderer.
   */
  suspend() {
    if (this.disposed || this.suspended) return null;
    this.suspended = true;
    this.enteringFloor5Office = false;

    if (this.qualityApplyRaf) {
      cancelAnimationFrame(this.qualityApplyRaf);
      this.qualityApplyRaf = null;
    }
    if (this.qualityApplyTimer) {
      clearTimeout(this.qualityApplyTimer);
      this.qualityApplyTimer = null;
    }
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.renderer?.domElement && this.handleContextLost) {
      this.renderer.domElement.removeEventListener(
        "webglcontextlost",
        this.handleContextLost,
      );
      this.renderer.domElement.removeEventListener(
        "webglcontextrestored",
        this.handleContextRestored,
      );
    }
    window.removeEventListener("resize", this.handleResize);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);

    this.interactionManager?.dispose();
    this.interactionManager = null;
    this.movementController?.dispose();
    this.movementController = null;
    this.cameraController?.dispose();
    this.cameraController = null;

    if (this.renderer?.domElement?.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }

    return this.renderer;
  }

  /**
   * Re-attaches the shared WebGLRenderer and restores Floor 5 HQ interactive state
   * when returning from the integrated 7-Zone Office.
   */
  resume(targetContainer = this.container) {
    if (this.disposed || !this.suspended || !this.renderer) return;
    this.suspended = false;
    this.paused = false;
    this.enteringFloor5Office = false;
    this.floor5DoorOpenAmount = 0;

    if (targetContainer) {
      this.container = targetContainer;
    }

    if (this.renderer.domElement.parentNode !== this.container) {
      this.container.appendChild(this.renderer.domElement);
    }

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.autoUpdate = false;
    if (this.lights?.sunLight) {
      this.lights.sunLight.castShadow = this.quality.shadows;
    }
    if (this.lights?.rimLight) {
      this.lights.rimLight.visible = this.quality.tier !== "low";
    }
    this.shadowNeedsRefresh = true;
    if (this.quality.shadows) {
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    // Place visitor safely inside Floor 5 Landing left-of-center so center glass entrance stays unobstructed
    this.visitor.root.position.set(-1.05, 0.08, -2.95);
    this.visitor.root.rotation.y = 0;
    if (this.elevator?.floor5LeftDoor && this.elevator?.floor5RightDoor) {
      this.elevator.floor5LeftDoor.position.x = -0.59;
      this.elevator.floor5RightDoor.position.x = 0.59;
    }

    const curFloor = this.elevatorController?.currentFloor || 5;
    const mode = curFloor === 5 ? "upper_landing" : curFloor === 1 ? "lobby" : "upper_floor";
    this.attachInputControllers(curFloor, this.activeFloorInstance, mode);

    this.renderer.domElement.addEventListener(
      "webglcontextlost",
      this.handleContextLost,
    );
    this.renderer.domElement.addEventListener(
      "webglcontextrestored",
      this.handleContextRestored,
    );
    window.addEventListener("resize", this.handleResize, { passive: true });
    document.addEventListener("visibilitychange", this.handleVisibilityChange);

    this.renderer.render(this.scene, this.camera);
    this.emitState(true);
    this.lastFrameTime = performance.now();
    this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
  }

  loop(timestamp) {
    if (this.disposed || this.suspended) return;
    this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));

    if (!this.isTabVisible || this.paused) {
      return;
    }

    const deltaMs = Math.min(48, Math.max(1, timestamp - this.lastFrameTime));
    this.lastFrameTime = timestamp;
    const dt = deltaMs / 1000;
    const elapsed = timestamp / 1000;
    const reducedMotion = Boolean(this.quality.prefersReducedMotion);

    const elevFsmState = this.elevatorController?.fsm.state || "IDLE";
    const lockMovement =
      Boolean(
        this.floorModal ||
          this.floor5OfficePanel ||
          this.floor5ProjectSlug ||
          this.receptionDialogOpen ||
          this.infoModalOpen,
      ) ||
      this.elevatorController?.fsm.isMovingSequence() ||
      elevFsmState === "BOARDING" ||
      elevFsmState === "EXITING";
    this.movementController.setInputLocked(Boolean(lockMovement));

    const moved = this.movementController.update(dt, elapsed, reducedMotion);
    this.elevatorController?.update(dt, elapsed, reducedMotion);
    this.cameraController.update(dt, moved, this.movementController.lastMoveIntent);

    const isFloor1 = (this.elevatorController?.currentFloor || 1) === 1;
    const vp = this.visitor.root.position;
    let sceneAnimated = moved || elevFsmState !== "IDLE";

    // Floor 5 Continuous Two-Way Elevator Doors & Glass Office Sliding Doors (Recording 2 Behavior)
    if (this.elevatorController?.currentFloor === 5) {
      // Hold elevator doors open naturally while visitor stands inside/at cabin threshold; auto-close once clear
      if (elevFsmState === "IDLE") {
        const visitorInOrAtElevator = Math.abs(vp.x) < 1.85 && vp.z <= -5.2;
        this.elevatorController.doors.setTargetOpen(visitorInOrAtElevator);
      }

      const nearFloor5Portal =
        Math.abs(vp.x) < 2.35 && vp.z > -2.55 && vp.z < 2.25;
      const crossedFloor5Portal =
        Math.abs(vp.x) < 2.5 &&
        ((this.prevVisitorZ <= -0.15 && vp.z > -0.15) ||
          (this.prevVisitorZ >= -0.15 && vp.z < -0.15));
      const enteredF5Zone = !this.wasNearFloor5Door && nearFloor5Portal;

      if (enteredF5Zone || crossedFloor5Portal) {
        this.floor5DoorOverride = null;
      }
      this.wasNearFloor5Door = nearFloor5Portal;

      const shouldOpenF5 =
        this.floor5DoorOverride !== null
          ? this.floor5DoorOverride
          : nearFloor5Portal;
      const targetPortalOpen = shouldOpenF5 ? 1 : 0;
      const portalStep = reducedMotion ? 1 : Math.min(1, dt * 5.2);
      const prevF5Door = this.floor5DoorOpenAmount;
      this.floor5DoorOpenAmount +=
        (targetPortalOpen - this.floor5DoorOpenAmount) * portalStep;
      if (Math.abs(this.floor5DoorOpenAmount - prevF5Door) > 0.002) {
        sceneAnimated = true;
      }

      if (this.elevator?.floor5LeftDoor && this.elevator?.floor5RightDoor) {
        this.elevator.floor5LeftDoor.position.x =
          -0.59 - this.floor5DoorOpenAmount * 1.04;
        this.elevator.floor5RightDoor.position.x =
          0.59 + this.floor5DoorOpenAmount * 1.04;
      }
      this.collisionSystem.setFloor5DoorsPassable(this.floor5DoorOpenAmount > 0.65);
    }
    // Entrance Glass Doors Proximity + Manual Override Logic (Floor 1 only)
    const distToDoor = Math.hypot(vp.x, vp.z - HQ_CONFIG.facadeFrontZ);
    const nearDoor = isFloor1 && distToDoor < 4.6;
    const crossedDoor =
      isFloor1 &&
      Math.abs(vp.x) < 2.5 &&
      ((this.prevVisitorZ >= 6.0 && vp.z < 6.0) ||
        (this.prevVisitorZ <= 6.0 && vp.z > 6.0));
    const enteredZone = !this.wasNearDoor && nearDoor;

    if (enteredZone || crossedDoor) {
      this.doorOverride = null;
    }

    this.wasNearDoor = nearDoor;
    this.prevVisitorZ = vp.z;

    const shouldOpen = isFloor1
      ? this.doorOverride !== null
        ? this.doorOverride
        : nearDoor
      : false;
    const targetOpen = shouldOpen ? 1 : 0;
    const doorStep = reducedMotion ? 1 : Math.min(1, dt * 5.2);
    const prevDoorAmt = this.doorOpenAmount;
    this.doorOpenAmount += (targetOpen - this.doorOpenAmount) * doorStep;
    if (Math.abs(this.doorOpenAmount - prevDoorAmt) > 0.002) {
      sceneAnimated = true;
    }

    // Smooth lateral sliding leaf positions
    this.exterior.leftEntranceDoor.position.x = -1.08 - this.doorOpenAmount * 1.82;
    this.exterior.rightEntranceDoor.position.x = 1.08 + this.doorOpenAmount * 1.82;

    this.collisionSystem.setDoorsPassable(isFloor1 && this.doorOpenAmount > 0.65);

    const insideVestibule = isFloor1 && vp.z < 5.35 && Math.abs(vp.x) < 10.2;
    const nearReception = this.isNearFloor1Reception(vp, isFloor1);
    const inElevatorAlcove = this.isInElevatorAlcove(vp, isFloor1);
    const nearElevatorPortal = Boolean(
      this.elevatorController?.isVisitorNearOutsidePortal(),
    );
    const insideElevatorCabin = Boolean(
      this.elevatorController?.isVisitorInsideCabin(),
    );

    if (
      this.queuedBoardOnArrival &&
      elevFsmState === "IDLE"
    ) {
      if (nearElevatorPortal || insideElevatorCabin) {
        this.queuedBoardOnArrival = false;
        this.elevatorController?.requestBoardElevator();
      } else if (!this.movementController.autoWalkTarget) {
        // Failsafe if diagonal approach clipped a piece of furniture: clear directly to portal entrance
        const curFloor = this.elevatorController?.currentFloor || 1;
        const boardPos = getElevatorPose(curFloor).outsideBoardPos;
        this.queuedBoardOnArrival = false;
        this.visitor.root.position.set(
          boardPos.x,
          0.08,
          boardPos.z,
        );
        this.elevatorController?.requestBoardElevator();
      }
    }

    if (isFloor1) {
      // Update Receptionist idle breath, gaze tracking, and greeting wave
      this.lobby?.receptionist?.updatePose(
        elapsed,
        dt,
        vp,
        nearReception || this.receptionDialogOpen,
        reducedMotion,
      );
    } else {
      if ((this.elevatorController?.currentFloor || 1) === 5 && this.elevator?.updateFloor5Landing) {
        this.elevator.updateFloor5Landing(elapsed, dt, vp, reducedMotion);
      }
      if (this.activeFloorInstance?.onUpdate) {
        this.activeFloorInstance.onUpdate(elapsed, dt, vp, reducedMotion);
      }
    }

    const viewMode = this.cameraController.viewMode;
    const isExteriorView =
      isFloor1 && (viewMode === "overview" || viewMode === "entrance");

    const curFloorNum = this.elevatorController?.currentFloor || 1;
    let closestStation = null;
    if (!isFloor1 && curFloorNum !== 5 && this.activeFloorInstance?.stations?.length) {
      let bestDist = 3.45;
      for (let i = 0; i < this.activeFloorInstance.stations.length; i++) {
        const st = this.activeFloorInstance.stations[i];
        if (!st.interactPos) continue;
        const d = Math.hypot(vp.x - st.interactPos.x, vp.z - st.interactPos.z);
        if (d < bestDist) {
          bestDist = d;
          closestStation = st;
        }
      }
    }
    this.nearestStation = closestStation;

    if (elevFsmState === "SELECTING") {
      this.activeHint = {
        id: "elevator-cabin",
        title: `Inside Elevator · Floor ${curFloorNum}`,
        actionText: "Choose Floor 1–10 on panel · Press Esc to exit cabin",
      };
    } else if (this.elevatorController?.fsm.isBusy()) {
      this.activeHint = null;
    } else if (insideElevatorCabin) {
      this.activeHint = {
        id: "elevator-cabin-idle",
        title: `Inside Elevator · Floor ${curFloorNum}`,
        actionText: "Press E to Select Floor 01–10 · or Walk forward (W) into Lobby",
      };
    } else if (nearElevatorPortal && !isExteriorView) {
      this.activeHint = {
        id: "elevator-portal",
        title: `Headquarters Elevator · Floor ${curFloorNum}`,
        actionText: "Press E or Click to Enter Elevator (Floors 1–10)",
      };
    } else if (closestStation) {
      this.activeHint = {
        id: closestStation.id,
        title: closestStation.title,
        actionText: "Press E or Click display to inspect",
      };
    } else if (nearReception && !isExteriorView) {
      this.activeHint = {
        id: "receptionist",
        title: "Receptionist",
        actionText: "Press E or Click to Greet · Floor 1 Reception",
      };
    } else if (inElevatorAlcove && !isExteriorView && !this.movementController?.isSeatedOrSitting()) {
      this.activeHint = {
        id: "elevator-alcove",
        title: "Elevator Bank Alcove",
        actionText: "Walk up to Elevator Doors · Press E to Board",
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
    } else if (!isFloor1) {
      const floorInfo = ELEVATOR_FLOORS[curFloorNum - 1] || ELEVATOR_FLOORS[0];
      if (curFloorNum === 5) {
        const nearFloor5Glass =
          Math.abs(vp.x) < 2.35 && vp.z > -2.55 && vp.z < 2.25;
        const nearF5LobbyReception =
          vp.z < -0.15 &&
          vp.x <= -1.45 &&
          Math.hypot(vp.x + 4.02, vp.z + 3.35) <= 2.95;
        const seatMatch = !this.movementController?.isSeatedOrSitting()
          ? findNearestInteractableSeatWithDistance(
              HQ_FLOOR5_ALL_SEATS,
              vp,
              this.collisionSystem,
            )
          : null;
        const inFloor5Boardroom =
          vp.x <= -5.2 && vp.z >= 5.98 && vp.z <= 15.68;
        const inFloor5Contact =
          vp.x <= -5.2 && vp.z > 15.68;
        let tvTakesPriority = false;
        let contactTakesPriority = false;
        if (inFloor5Boardroom) {
          const localX = -vp.x;
          const localZ = 9.78 - vp.z;
          const clampedTvZ = Math.max(-2.7, Math.min(0.7, localZ));
          const distToTvFront = Math.hypot(localX - 10.1, localZ - clampedTvZ);
          const inDoorway =
            localX >= 5.0 && localX <= 6.85 && localZ >= 1.35 && localZ <= 3.25;
          tvTakesPriority =
            inDoorway ||
            (distToTvFront <= 1.25 && (!seatMatch || distToTvFront < seatMatch.distance - 0.08));
        }
        if (inFloor5Contact) {
          const localX = -vp.x;
          const localZ = 9.78 - vp.z;
          const inCeoDoorway =
            localX >= 5.0 && localX <= 6.5 && localZ >= -9.6 && localZ <= -7.3;
          const distToCeoDeskFront = Math.hypot(localX - 8.4, localZ - -11.2);
          contactTakesPriority =
            inCeoDoorway ||
            Math.hypot(localX - 6.4, localZ - -11.2) <= 0.65 ||
            (distToCeoDeskFront <= 1.3 &&
              (!seatMatch || distToCeoDeskFront <= seatMatch.distance + 0.25));
        }

        if (this.movementController?.isSeatedOrSitting()) {
          const activeSeat = this.movementController.getActiveSeat();
          this.activeHint = {
            id: "f5-visitor-seated",
            title: `Seated · ${activeSeat?.title || "Lounge"}`,
            actionText: "E — Stand Up · or Move (WASD / Arrows)",
          };
        } else if (nearF5LobbyReception) {
          this.activeHint = {
            id: "floor5-lobby-reception",
            title: "Floor 05 Reception Concierge",
            actionText: "Press E or Click Receptionist for Guided Assistance",
            panelId: "reception",
          };
        } else if (seatMatch && !tvTakesPriority && !contactTakesPriority) {
          this.activeHint = {
            id: `seat-${seatMatch.seat.id}`,
            title: seatMatch.seat.title,
            actionText:
              seatMatch.seat.seatType === "sofa"
                ? "E — Sit on Sofa"
                : "E — Sit on Executive Chair",
            seatId: seatMatch.seat.id,
          };
        } else if (vp.z >= -0.15) {
          // Visitor is continuously inside the 5,877 sq ft Floor 05 Corporate Office
          const zoneHit = this.getFloor5OfficeZoneHint(vp);
          if (zoneHit) {
            this.activeHint = zoneHit;
          } else if (nearFloor5Glass) {
            this.activeHint = {
              id: "floor5-office-exit",
              title: "Floor 05 Lobby Glass Doors",
              actionText:
                this.floor5DoorOpenAmount > 0.5
                  ? "Walk through to return to Floor 5 Elevator Lobby · E toggles doors"
                  : "Press E or Approach to Open Lobby Doors",
            };
          } else {
            this.activeHint = {
              id: "floor5-inside-office",
              title: "Floor 5 — Main Portfolio Office",
              actionText:
                "Explore Workstations, Private Offices, Conference Room & CEO Suite · E sits or interacts",
            };
          }
        } else if (nearFloor5Glass) {
          this.activeHint = {
            id: "floor5-office-portal",
            title: "Main Portfolio Office Entrance",
            actionText:
              this.floor5DoorOpenAmount > 0.5
                ? "Press E to Close Doors · Walk Straight Inside to Enter Office"
                : "Press E or Approach to Open Glass Doors",
          };
        } else {
          this.activeHint = {
            id: "floor5-lobby-explore",
            title: "Floor 5 — Main Portfolio Office Lobby",
            actionText: "Walk to Glass Doors (WASD / Arrows) to Enter Office or Board Elevator",
          };
        }
      } else {
        this.activeHint = {
          id: "upper-floor-explore",
          title: `Floor ${curFloorNum} — ${floorInfo.title}`,
          actionText: "Walk to displays (WASD/Arrows) or Return to Elevator",
        };
      }
    } else if (insideVestibule && !isExteriorView) {
      this.activeHint = {
        id: "lobby",
        title: "Floor 1 — Grand Reception Lobby",
        actionText: "Speak with Receptionist (E) or Walk to Elevator Alcove",
      };
    } else {
      this.activeHint = null;
    }

    if (isFloor1 && (nearReception || this.receptionDialogOpen)) {
      sceneAnimated = true;
    }
    if (this.quality.shadows && (sceneAnimated || this.shadowNeedsRefresh)) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowNeedsRefresh = false;
    }

    this.renderer.render(this.scene, this.camera);
    this.emitState(false);
  }

  isNearFloor1Reception(vp, isFloor1 = (this.elevatorController?.currentFloor || 1) === 1) {
    if (!isFloor1 || this.isInElevatorAlcove(vp, isFloor1)) {
      return false;
    }
    return (
      vp.z < -0.6 &&
      vp.z > -6.3 &&
      Math.abs(vp.x) < 3.45 &&
      Math.hypot(vp.x, vp.z - -3.8) < 3.65
    );
  }

  isInElevatorAlcove(vp, isFloor1 = (this.elevatorController?.currentFloor || 1) === 1) {
    if (isFloor1) {
      const f1 = getElevatorPose(1);
      return (
        vp.x <= f1.portalX + 3.6 &&
        vp.x >= f1.portalX - 0.15 &&
        Math.abs(vp.z - f1.portalZ) < 2.8
      );
    }
    if ((this.elevatorController?.currentFloor || 1) === 5) {
      return vp.z < -4.65 && Math.abs(vp.x) < 2.25;
    }
    return vp.z < -4.2 && Math.abs(vp.x) < 6.4;
  }

  getFloor5OfficeZoneHint(vp) {
    // Coordinates mapped from 6,510 sq ft (22.4m x 27.0m) office: worldX = -localX, worldZ = 9.78 - localZ
    if (vp.x <= -5.2 && vp.z > 15.68) {
      return {
        id: "f5-zone-contact",
        title: "Executive Office & Contact",
        actionText: "Press E or Click CEO / Desk to Open Contact Panel",
        panelId: "contact",
      };
    }
    if (vp.x <= -5.2 && vp.z >= 5.98 && vp.z <= 15.68) {
      const activeProject = this.activeFloorInstance?.boardroom?.getCurrentProject?.();
      return {
        id: "f5-zone-projects",
        title: activeProject
          ? `Giant Presentation TV · ${activeProject.title}`
          : "Giant Presentation TV",
        actionText: "E — View Project Presentation · Click ◀ ▶ to Switch",
        projectSlug: activeProject?.slug || null,
      };
    }
    if (vp.x >= 5.45 && vp.z >= 5.98 && vp.z <= 13.18) {
      return {
        id: "f5-zone-skills-l2",
        title: "Meeting Room L2 · Skills & Tech Stack",
        actionText: "Press E or Click TV/Laptop to View Skills",
        panelId: "skills",
      };
    }
    return null;
  }

  computeFloor5MeetingContext(vp, curFloorNum) {
    if (curFloorNum !== 5 || !vp) return null;
    const localX = -vp.x;
    const localZ = 9.78 - vp.z;
    const doors = this.activeFloorInstance?.getDoorStates?.() || [];

    const inR2 = localX >= 5.35 && localZ >= -5.95 && localZ <= 3.85;
    const nearR2Door = Math.hypot(localX - 5.45, localZ - 2.05) <= 2.35;
    const inL2 = localX <= -5.55 && localZ >= -3.45 && localZ <= 3.85;
    const nearL2Door = Math.hypot(localX - -5.65, localZ - 0.3) <= 2.35;

    if (!inR2 && !nearR2Door && !inL2 && !nearL2Door) {
      return null;
    }

    const isR2 = inR2 || (!inL2 && nearR2Door);
    const doorId = isR2 ? "auto-door-r2" : "auto-door-l2";
    const door = doors.find((d) => d.id === doorId);
    const activeProj = this.activeFloorInstance?.boardroom?.getCurrentProject?.();
    const activeIdx = activeProj
      ? Math.max(0, projects.findIndex((p) => p.slug === activeProj.slug))
      : 0;

    return {
      roomId: isR2 ? "r2" : "l2",
      doorId,
      roomLabel: isR2 ? "Conference Room R2" : "Meeting Room L2",
      doorOpen: Boolean(door?.isOpen),
      isSeated: Boolean(this.movementController?.isSeatedOrSitting()),
      hasPresentationControls: isR2,
      slideTitle: activeProj?.title || "",
      slideIndex: activeIdx + 1,
      totalSlides: projects.length,
      detailsOpen: Boolean(this.floor5ProjectSlug),
    };
  }

  toggleFloor5MeetingDoor(doorId) {
    if (!doorId || !this.activeFloorInstance?.setDoorManualOverride) return;
    const doors = this.activeFloorInstance?.getDoorStates?.() || [];
    const target = doors.find((d) => d.id === doorId);
    const nextOpen = target ? !target.isOpen : true;
    this.activeFloorInstance.setDoorManualOverride(doorId, nextOpen);
    this.emitState(true);
  }

  cycleFloor5PresentationSlide(delta = 1) {
    if (this.elevatorController?.currentFloor !== 5) return;
    this.activeFloorInstance?.boardroom?.cycleSlide?.(delta);
    if (this.floor5ProjectSlug) {
      const nextProj = this.activeFloorInstance?.boardroom?.getCurrentProject?.();
      if (nextProj?.slug) {
        this.floor5ProjectSlug = nextProj.slug;
      }
    }
    this.emitState(true);
  }

  toggleFloor5ProjectDetails() {
    if (this.floor5ProjectSlug) {
      this.setFloor5Project(null);
      return;
    }
    const activeProject = this.activeFloorInstance?.boardroom?.getCurrentProject?.();
    if (activeProject?.slug) {
      this.setFloor5Project(activeProject.slug);
    }
  }

  emitState(force = false) {
    if (!this.cameraController || !this.callbacks.onStateChange) return;

    const vp = this.visitor.root.position;
    const isFloor1 = (this.elevatorController?.currentFloor || 1) === 1;
    const isFloor5 = (this.elevatorController?.currentFloor || 1) === 5;
    const doorsOpen = isFloor1 && this.doorOpenAmount > 0.45;
    const floor5DoorsOpen = isFloor5 && this.floor5DoorOpenAmount > 0.45;
    const floor5InOffice = isFloor5 && vp.z >= -0.15;
    const nearEntrance =
      isFloor1 && Math.hypot(vp.x, vp.z - HQ_CONFIG.facadeFrontZ) < 4.6;
    const insideVestibule = isFloor1 && vp.z < 5.35 && Math.abs(vp.x) < 10.2;
    const nearReception = this.isNearFloor1Reception(vp, isFloor1);
    const inElevatorAlcove = this.isInElevatorAlcove(vp, isFloor1);
    const floor5MeetingContext = this.computeFloor5MeetingContext(
      vp,
      this.elevatorController?.currentFloor || 1,
    );
    const elevSnap = this.elevatorController?.getSnapshot() || this.lastReportedState.elevator;
    const prev = this.lastReportedState;
    const meetingKey = floor5MeetingContext
      ? `${floor5MeetingContext.roomId}:${floor5MeetingContext.doorOpen}:${floor5MeetingContext.isSeated}:${floor5MeetingContext.slideIndex}:${floor5MeetingContext.detailsOpen}`
      : "";
    const prevMeetingKey = prev.floor5MeetingContext
      ? `${prev.floor5MeetingContext.roomId}:${prev.floor5MeetingContext.doorOpen}:${prev.floor5MeetingContext.isSeated}:${prev.floor5MeetingContext.slideIndex}:${prev.floor5MeetingContext.detailsOpen}`
      : "";

    const seenTitles = new Set();
    const floorStations = [];
    (this.activeFloorInstance?.stations || []).forEach((s) => {
      if (!seenTitles.has(s.title)) {
        seenTitles.add(s.title);
        floorStations.push({ id: s.id, title: s.title });
      }
    });

    if (
      !force &&
      prev.viewMode === this.cameraController.viewMode &&
      prev.qualityTier === this.quality.tier &&
      prev.doorsOpen === doorsOpen &&
      prev.floor5DoorsOpen === floor5DoorsOpen &&
      prev.floor5InOffice === floor5InOffice &&
      prev.nearEntrance === nearEntrance &&
      prev.insideVestibule === insideVestibule &&
      prev.nearReception === nearReception &&
      prev.inElevatorAlcove === inElevatorAlcove &&
      prev.infoModalOpen === this.infoModalOpen &&
      prev.receptionDialogOpen === this.receptionDialogOpen &&
      prev.floorModal?.id === this.floorModal?.id &&
      prev.floor5OfficePanel === this.floor5OfficePanel &&
      prev.floor5ProjectSlug === this.floor5ProjectSlug &&
      meetingKey === prevMeetingKey &&
      prev.activeHint?.id === this.activeHint?.id &&
      prev.activeHint?.title === this.activeHint?.title &&
      prev.activeHint?.actionText === this.activeHint?.actionText &&
      prev.elevator?.state === elevSnap.state &&
      prev.elevator?.currentFloor === elevSnap.currentFloor &&
      prev.elevator?.displayFloor === elevSnap.displayFloor &&
      prev.elevator?.targetFloor === elevSnap.targetFloor &&
      prev.elevator?.panelOpen === elevSnap.panelOpen &&
      prev.elevator?.doorsOpen === elevSnap.doorsOpen &&
      prev.elevator?.statusNote === elevSnap.statusNote
    ) {
      return;
    }

    this.lastReportedState = {
      viewMode: this.cameraController.viewMode,
      qualityTier: this.quality.tier,
      doorsOpen,
      floor5DoorsOpen,
      floor5InOffice,
      nearEntrance,
      insideVestibule,
      nearReception,
      inElevatorAlcove,
      visitorPos: { x: Number(vp.x.toFixed(2)), z: Number(vp.z.toFixed(2)) },
      activeHint: this.activeHint,
      infoModalOpen: this.infoModalOpen,
      receptionDialogOpen: this.receptionDialogOpen,
      floorModal: this.floorModal,
      floor5OfficePanel: this.floor5OfficePanel,
      floor5ProjectSlug: this.floor5ProjectSlug,
      floor5MeetingContext,
      floorStations,
      elevator: elevSnap,
    };

    this.callbacks.onStateChange(this.lastReportedState);
  }

  setViewMode(mode) {
    if (this.elevatorController?.fsm.isBusy()) {
      return;
    }
    const curFloor = this.elevatorController?.currentFloor || 1;
    if (curFloor > 1 && mode !== "upper_landing" && mode !== "upper_floor" && mode !== "elevator") {
      return;
    }
    this.queuedBoardOnArrival = false;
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
    if (this.elevatorController?.fsm.isBusy() || (this.elevatorController?.currentFloor || 1) > 1) {
      return;
    }
    this.queuedBoardOnArrival = false;
    this.receptionDialogOpen = false;
    this.cameraController?.setViewMode("follow");
    this.movementController?.walkToPoint(0, 7.6);
  }

  enterBuilding() {
    if (this.elevatorController?.fsm.isBusy() || (this.elevatorController?.currentFloor || 1) > 1) {
      return;
    }
    this.queuedBoardOnArrival = false;
    this.receptionDialogOpen = false;
    this.doorOverride = true;
    this.cameraController?.setViewMode("lobby");
    this.movementController?.walkPath([
      { x: 0, z: 6.0 },
      { x: 0, z: 0.4 },
    ]);
  }

  getFloor1ElevatorPath(vp) {
    const f1 = getElevatorPose(1).outsideBoardPos;
    if (vp.z >= 5.35) {
      return [
        { x: 0, z: 5.0 },
        { x: -3.2, z: -0.6 },
        { x: f1.x, z: f1.z },
      ];
    }
    if (vp.x > 3.2) {
      return [
        { x: 0.6, z: -1.4 },
        { x: f1.x, z: f1.z },
      ];
    }
    return [{ x: f1.x, z: f1.z }];
  }

  walkToElevatorAlcove() {
    if (this.elevatorController?.fsm.isBusy()) {
      return;
    }
    this.receptionDialogOpen = false;
    this.queuedBoardOnArrival = false;
    const curFloor = this.elevatorController?.currentFloor || 1;
    const isFloor1 = curFloor === 1;
    const boardPos = getElevatorPose(curFloor).outsideBoardPos;
    if (!isFloor1) {
      this.movementController?.walkToPoint(boardPos.x, boardPos.z);
      this.cameraController?.setViewMode("upper_landing");
      this.emitState(true);
      return;
    }

    this.doorOverride = true;
    this.movementController?.walkPath(this.getFloor1ElevatorPath(this.visitor.root.position));
    this.cameraController?.setViewMode("lobby");
    this.emitState(true);
  }

  getUpperFloorAislePath(curFloor, vp) {
    if (curFloor === 5 && vp.z >= -0.2) {
      this.floor5DoorOverride = true;
      const points = [];
      let laneX = vp.x >= 0 ? 4.25 : -4.1;
      if (vp.x <= -5.2 && vp.z > 15.68) {
        points.push({ x: -4.1, z: 18.23 });
        laneX = -4.1;
      } else if (vp.x <= -5.2 && vp.z >= 5.98 && vp.z <= 15.68) {
        points.push({ x: -6.1, z: 7.73 }, { x: -4.1, z: 7.73 });
        laneX = -4.1;
      } else if (vp.x >= 5.45 && vp.z >= 19.98) {
        points.push({ x: 4.25, z: 23.43 });
        laneX = 4.25;
      } else if (vp.x >= 5.45 && vp.z >= 13.18) {
        points.push({ x: 4.25, z: 16.53 });
        laneX = 4.25;
      } else if (vp.x >= 5.45 && vp.z >= 5.98) {
        points.push({ x: 4.25, z: 9.48 });
        laneX = 4.25;
      } else if (vp.x >= 5.45 && vp.z < 5.98) {
        points.push({ x: 4.25, z: 2.93 });
        laneX = 4.25;
      } else if (vp.z > 21.4) {
        points.push({ x: laneX, z: 22.93 });
      }
      if (vp.z > 1.8) {
        points.push({ x: laneX, z: 1.38 }, { x: 0, z: 1.38 });
      }
      points.push(
        { x: 0, z: -1.8 },
        {
          x: ELEVATOR_CONFIG.outsideBoardPos.x,
          z: ELEVATOR_CONFIG.outsideBoardPos.z,
        },
      );
      return points;
    }

    if (vp.z <= -3.3 && Math.abs(vp.x) <= 2.4) {
      return [
        {
          x: ELEVATOR_CONFIG.outsideBoardPos.x,
          z: ELEVATOR_CONFIG.outsideBoardPos.z,
        },
      ];
    }

    // 3-zone floor plan has an unobstructed Central Elevator Lobby along x = 0 ([-2.8, +2.8])
    return [
      { x: 0, z: vp.z },
      {
        x: ELEVATOR_CONFIG.outsideBoardPos.x,
        z: ELEVATOR_CONFIG.outsideBoardPos.z,
      },
    ];
  }

  boardElevator() {
    if (this.elevatorController?.fsm.isBusy()) {
      return false;
    }
    this.receptionDialogOpen = false;
    this.floorModal = null;
    const vp = this.visitor.root.position;
    const curFloor = this.elevatorController?.currentFloor || 1;
    const isFloor1 = curFloor === 1;

    if (
      this.elevatorController?.isVisitorNearOutsidePortal() ||
      this.elevatorController?.isVisitorInsideCabin()
    ) {
      this.queuedBoardOnArrival = false;
      return this.elevatorController.requestBoardElevator();
    }

    this.queuedBoardOnArrival = true;
    if (isFloor1) {
      if (vp.z >= 5.35) {
        this.doorOverride = true;
      }
      this.cameraController?.setViewMode("lobby");
      this.movementController?.walkPath(this.getFloor1ElevatorPath(vp));
    } else {
      this.cameraController?.setViewMode(
        this.elevatorController?.getFloorViewMode(curFloor) || "upper_landing",
      );
      this.movementController?.walkPath(this.getUpperFloorAislePath(curFloor, vp));
    }
    this.emitState(true);
    return true;
  }

  selectElevatorFloor(floorNumber) {
    return this.elevatorController?.selectFloor(floorNumber) || false;
  }

  exitElevator() {
    this.queuedBoardOnArrival = false;
    return this.elevatorController?.exitCabinSafely() || false;
  }

  returnToFloor1() {
    if (this.elevatorController?.fsm.isBusy()) {
      return false;
    }
    this.receptionDialogOpen = false;
    this.floorModal = null;
    const curFloor = this.elevatorController?.currentFloor || 1;
    if (curFloor === 1 && this.elevatorController?.fsm.state === "IDLE") {
      this.queuedBoardOnArrival = false;
      this.cameraController?.setViewMode("lobby");
      this.movementController?.walkToPoint(0, -1.0);
      return true;
    }
    if (
      this.elevatorController?.fsm.state === "SELECTING" ||
      this.elevatorController?.isVisitorNearOutsidePortal() ||
      this.elevatorController?.isVisitorInsideCabin()
    ) {
      this.queuedBoardOnArrival = false;
      return this.elevatorController.returnToFloor1();
    }
    // Walk cleanly via clear side aisle back to portal on current upper floor and ride straight to Floor 1
    this.elevatorController.queuedDestination = 1;
    this.queuedBoardOnArrival = true;
    this.cameraController?.setViewMode(
      this.elevatorController?.getFloorViewMode(curFloor) || "upper_landing",
    );
    this.movementController?.walkPath(
      this.getUpperFloorAislePath(curFloor, this.visitor.root.position),
    );
    this.emitState(true);
    return true;
  }

  setFloorModal(station) {
    this.floorModal = station || null;
    this.emitState(true);
  }

  inspectStationById(stationId) {
    const station = this.activeFloorInstance?.stations?.find((s) => s.id === stationId);
    if (!station) return false;
    if (station.interactPos) {
      this.movementController?.walkToPoint(station.interactPos.x, station.interactPos.z);
    }
    this.setFloorModal(station);
    return true;
  }

  toggleDoors() {
    if ((this.elevatorController?.currentFloor || 1) > 1) return;
    const nextOpen = !(this.doorOpenAmount > 0.45 || this.doorOverride === true);
    this.doorOverride = nextOpen;
    this.emitState(true);
  }

  setReceptionDialogOpen(open) {
    if ((this.elevatorController?.currentFloor || 1) > 1) return;
    this.receptionDialogOpen = Boolean(open);
    this.emitState(true);
  }

  toggleFloor5Doors() {
    if ((this.elevatorController?.currentFloor || 1) !== 5) return;
    const nextOpen = !(
      this.floor5DoorOpenAmount > 0.45 || this.floor5DoorOverride === true
    );
    this.floor5DoorOverride = nextOpen;
    this.emitState(true);
  }

  setFloor5OfficePanel(panelId) {
    if ((this.elevatorController?.currentFloor || 1) !== 5) return;
    this.floor5OfficePanel = panelId || null;
    if (panelId) {
      this.floor5ProjectSlug = null;
      this.floorModal = null;
    }
    this.emitState(true);
  }

  setFloor5Project(slug) {
    if ((this.elevatorController?.currentFloor || 1) !== 5) return;
    this.floor5ProjectSlug = slug || null;
    if (slug) {
      this.activeFloorInstance?.boardroom?.setSlideBySlug?.(slug);
      this.floor5OfficePanel = null;
      this.floorModal = null;
    }
    this.emitState(true);
  }

  walkToFloor5Zone(zoneId) {
    if (
      this.disposed ||
      this.suspended ||
      this.elevatorController?.fsm.isBusy() ||
      this.elevatorController?.currentFloor !== 5
    ) {
      return false;
    }

    this.floorModal = null;
    this.floor5OfficePanel = null;
    this.floor5ProjectSlug = null;
    this.receptionDialogOpen = false;
    this.queuedBoardOnArrival = false;

    const vp = this.visitor.root.position;
    const zoneTargets = {
      lobby: { x: -1.05, z: -2.95 },
      entrance: { x: -0.25, z: 1.38 },
      reception: { x: -2.2, z: -3.35 },
      about: { x: 6.45, z: 2.93 },
      skills: { x: 2.4, z: 10.28 },
      projects: { x: -6.75, z: 7.73 },
      services: { x: 0.1, z: 22.93 },
      contact: { x: -6.4, z: 20.98 },
    };
    const faceTargets = {
      reception: { x: -3.4, z: -4.2 },
      entrance: { x: -1.55, z: 2.33 },
      about: { x: 8.7, z: 2.93 },
      skills: { x: 0.1, z: 10.28 },
      projects: { x: -10.94, z: 10.78 },
      services: { x: 0.1, z: 25.4 },
      contact: { x: -9.83, z: 20.98 },
    };
    const dest = zoneTargets[zoneId] || zoneTargets.entrance;
    const pts = [];

    // Clear longitudinal highways: East-HQ (+4.25), West-HQ (-4.10), Front spine (z = 1.38), Rear spine (z = 22.93)
    const curXStart = vp.x;
    const curZStart = vp.z;

    // 1. Exit any enclosed glass cabin cleanly through its wide doorway onto the adjacent highway
    if (curZStart >= -0.15) {
      if (curXStart <= -5.2 && curZStart > 15.68 && zoneId !== "contact") {
        pts.push({ x: -4.1, z: 18.23 });
      } else if (curXStart <= -5.2 && curZStart >= 5.98 && curZStart <= 15.68 && zoneId !== "projects") {
        pts.push({ x: -6.1, z: 7.73 }, { x: -4.1, z: 7.73 });
      } else if (curXStart >= 5.45 && curZStart >= 19.98) {
        pts.push({ x: 4.25, z: 23.43 });
      } else if (curXStart >= 5.45 && curZStart >= 13.18) {
        pts.push({ x: 4.25, z: 16.53 });
      } else if (curXStart >= 5.45 && curZStart >= 5.98) {
        pts.push({ x: 4.25, z: 9.48 });
      } else if (curXStart >= 5.45 && curZStart < 5.98 && zoneId !== "about") {
        pts.push({ x: 4.25, z: 2.93 });
      } else if (curXStart <= -5.2 && curZStart < 5.98) {
        pts.push({ x: -4.1, z: 2.93 });
      } else if (Math.abs(curXStart - 0.1) < 1.8 && curZStart >= 7.8 && curZStart <= 20.6) {
        pts.push({ x: curXStart >= 0.1 ? 4.25 : -4.1, z: curZStart });
      }
    }

    // 2. Cross Floor 05 Lobby sliding glass doors cleanly
    const lastPt = pts.length > 0 ? pts[pts.length - 1] : { x: curXStart, z: curZStart };
    if (lastPt.z < -0.15 && dest.z >= -0.15) {
      this.floor5DoorOverride = true;
      pts.push({ x: 0, z: -1.4 }, { x: 0, z: 1.38 });
    } else if (lastPt.z >= -0.15 && dest.z < -0.15) {
      this.floor5DoorOverride = true;
      if (lastPt.z > 2.2) {
        const laneX = lastPt.x >= 0 ? 4.25 : -4.1;
        if (Math.abs(lastPt.x - laneX) > 0.3) {
          pts.push({ x: laneX, z: lastPt.z });
        }
        pts.push({ x: laneX, z: 1.38 });
      }
      pts.push({ x: 0, z: 1.38 }, { x: 0, z: -1.5 });
    }

    // 3. Travel exclusively down unobstructed wide corridors & crossways to target doorway
    const afterPortal = pts.length > 0 ? pts[pts.length - 1] : { x: curXStart, z: curZStart };
    if (dest.z >= -0.15 && zoneId !== "entrance") {
      const targetSide =
        zoneId === "projects" || zoneId === "contact" ? -4.1 : 4.25;
      const curLaneX = afterPortal.x >= 0 ? 4.25 : -4.1;
      const needsCross =
        Math.abs(afterPortal.x) < 2.2 ||
        Math.sign(afterPortal.x) !== Math.sign(targetSide);

      if (needsCross) {
        const crossZ = afterPortal.z >= 14.5 ? 22.93 : 1.38;
        if (Math.abs(afterPortal.x) >= 2.2 && Math.abs(afterPortal.z - crossZ) > 0.4) {
          pts.push({ x: curLaneX, z: crossZ });
        }
        pts.push({ x: targetSide, z: crossZ });
      } else if (Math.abs(afterPortal.x - targetSide) > 0.4) {
        pts.push({ x: targetSide, z: afterPortal.z });
      }

      if (zoneId === "projects") {
        pts.push({ x: -4.1, z: 7.73 }, { x: -6.1, z: 7.73 });
      } else if (zoneId === "contact") {
        pts.push({ x: -4.1, z: 18.23 }, { x: -6.4, z: 18.23 });
      } else if (zoneId === "services") {
        const preX = pts.length > 0 ? pts[pts.length - 1].x : curLaneX;
        const preZ = pts.length > 0 ? pts[pts.length - 1].z : afterPortal.z;
        if (preZ < 21.8) {
          pts.push({ x: preX, z: 22.93 });
        }
      } else if (zoneId === "skills") {
        pts.push({ x: 4.25, z: 9.48 });
      } else {
        pts.push({ x: targetSide, z: dest.z });
      }
    }

    pts.push(dest);

    this.cameraController?.setViewMode("upper_landing");
    this.movementController?.walkPath(pts, {
      faceTarget: faceTargets[zoneId] || null,
    });
    this.emitState(true);
    return true;
  }

  enterFloor5Office() {
    return this.walkToFloor5Zone("entrance");
  }

  triggerInteract() {
    if (this.elevatorController?.fsm.isBusy()) {
      return;
    }

    if (
      this.elevatorController?.isVisitorNearOutsidePortal() ||
      this.elevatorController?.isVisitorInsideCabin()
    ) {
      this.boardElevator();
      return;
    }

    const vp = this.visitor.root.position;
    const curFloor = this.elevatorController?.currentFloor || 1;
    const isFloor1 = curFloor === 1;

    if (!isFloor1) {
      if (curFloor === 5) {
        if (this.movementController?.isSeatedOrSitting()) {
          this.movementController.standUp();
          return;
        }
        if (this.activeHint?.seatId) {
          const seat = getSeatById(HQ_FLOOR5_ALL_SEATS, this.activeHint.seatId);
          if (seat) {
            this.movementController?.startSit(seat);
            return;
          }
        }
        if (this.activeHint?.panelId) {
          this.setFloor5OfficePanel(this.activeHint.panelId);
          return;
        }
        if (this.activeHint?.projectSlug) {
          this.setFloor5Project(this.activeHint.projectSlug);
          return;
        }
        if (this.floor5ProjectSlug) {
          this.setFloor5Project(null);
          return;
        }
        if (this.floor5OfficePanel) {
          this.setFloor5OfficePanel(null);
          return;
        }
        const nearFloor5Glass =
          Math.abs(vp.x) < 2.35 && vp.z > -2.55 && vp.z < 2.25;
        if (vp.z >= -0.15) {
          const zoneHit = this.getFloor5OfficeZoneHint(vp);
          if (zoneHit?.panelId) {
            this.setFloor5OfficePanel(zoneHit.panelId);
            return;
          }
          if (zoneHit?.projectSlug) {
            this.setFloor5Project(zoneHit.projectSlug);
            return;
          }
          if (nearFloor5Glass) {
            this.toggleFloor5Doors();
          }
          return;
        }
        if (nearFloor5Glass) {
          this.toggleFloor5Doors();
        } else {
          this.enterFloor5Office();
        }
        return;
      }
      if (this.floorModal) {
        this.setFloorModal(null);
        return;
      }
      if (this.nearestStation) {
        this.setFloorModal(this.nearestStation);
        return;
      }
      const fallbackStation = this.activeFloorInstance?.stations?.[0];
      if (fallbackStation) {
        this.setFloorModal(fallbackStation);
        return;
      }
      this.boardElevator();
      return;
    }

    if (this.isNearFloor1Reception(vp, true)) {
      this.setReceptionDialogOpen(!this.receptionDialogOpen);
      return;
    }

    if (this.isInElevatorAlcove(vp, true)) {
      this.boardElevator();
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

    if (this.qualityApplyRaf) {
      cancelAnimationFrame(this.qualityApplyRaf);
      this.qualityApplyRaf = null;
    }
    if (this.qualityApplyTimer) {
      clearTimeout(this.qualityApplyTimer);
      this.qualityApplyTimer = null;
    }
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    if (this.renderer?.domElement && this.handleContextLost) {
      this.renderer.domElement.removeEventListener(
        "webglcontextlost",
        this.handleContextLost,
      );
      this.renderer.domElement.removeEventListener(
        "webglcontextrestored",
        this.handleContextRestored,
      );
    }
    window.removeEventListener("resize", this.handleResize);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);

    this.interactionManager?.dispose();
    this.movementController?.dispose();
    this.cameraController?.dispose();
    this.elevatorController?.dispose();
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
