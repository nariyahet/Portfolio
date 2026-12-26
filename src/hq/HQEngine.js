import * as THREE from "three";
import { resolveQualitySettings } from "../office/config/qualitySettings";
import { InteractionManager } from "../office/controllers/InteractionManager";
import { HQ_CONFIG } from "./config/hqConfig";
import { createHQScene } from "./scene/createHQScene";
import { HQCameraController } from "./controllers/HQCameraController";
import { HQMovementController } from "./controllers/HQMovementController";
import { ELEVATOR_CONFIG, ELEVATOR_FLOORS } from "./elevator/elevatorConfig";
import { ElevatorController } from "./elevator/ElevatorController";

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
    this.floorModal = null;
    this.activeFloorInstance = null;
    this.nearestStation = null;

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
      floorModal: null,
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
    if (this.quality.shadows) {
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
    }

    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.25, 220);

    const built = createHQScene(this.quality);
    this.scene = built.scene;
    this.matCtx = built.matCtx;
    this.exterior = built.exterior;
    this.lobby = built.lobby;
    this.elevator = built.elevator;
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

    this.elevatorController = new ElevatorController({
      scene: this.scene,
      matCtx: this.matCtx,
      quality: this.quality,
      assembly: this.elevator,
      visitor: this.visitor,
      movementController: this.movementController,
      cameraController: this.cameraController,
      collisionSystem: this.collisionSystem,
      lobbyGroup: this.lobby.lobbyGroup,
      onStateChange: () => this.emitState(true),
      onFloorMounted: (floorNumber, floorInstance) => {
        this.activeFloorInstance = floorInstance || null;
        this.floorModal = null;
        this.nearestStation = null;

        if (this.interactionManager) {
          if (floorNumber === 1) {
            this.interactionManager.interactiveObjects = [
              ...this.exterior.interactiveMeshes,
              ...this.lobby.interactiveMeshes,
              ...(this.elevator?.interactiveMeshes || []),
            ];
          } else if (floorNumber === 5) {
            this.interactionManager.interactiveObjects = [
              ...(this.elevator?.interactiveMeshes || []),
              ...(this.elevator?.floor5PortalMeshes || []),
            ];
          } else {
            this.interactionManager.interactiveObjects = [
              ...(this.elevator?.interactiveMeshes || []),
              ...(floorInstance?.interactiveMeshes || []),
            ];
          }
        }
        this.emitState(true);
      },
    });

    this.interactionManager = new InteractionManager(
      this.renderer.domElement,
      this.camera,
      [
        ...this.exterior.interactiveMeshes,
        ...this.lobby.interactiveMeshes,
        ...(this.elevator?.interactiveMeshes || []),
      ],
      (payload) => {
        if (payload.interactionType === "elevator_call") {
          this.boardElevator();
        } else if (payload.interactionType === "elevator_panel") {
          if (
            this.elevatorController?.fsm.state === "SELECTING" &&
            payload.floorNumber
          ) {
            this.selectElevatorFloor(payload.floorNumber);
          } else {
            this.boardElevator();
          }
        } else if (payload.interactionType === "open_office_route") {
          if (this.elevatorController?.currentFloor === 5) {
            this.callbacks.onOpenOfficeRoute?.();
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

    const elevFsmState = this.elevatorController?.fsm.state || "IDLE";
    const lockMovement =
      this.elevatorController?.fsm.isMovingSequence() ||
      elevFsmState === "BOARDING" ||
      elevFsmState === "EXITING";
    this.movementController.setInputLocked(Boolean(lockMovement));

    const moved = this.movementController.update(dt, elapsed, reducedMotion);
    this.elevatorController?.update(dt, elapsed, reducedMotion);
    this.cameraController.update(dt, moved);

    const isFloor1 = (this.elevatorController?.currentFloor || 1) === 1;

    // Entrance Glass Doors Proximity + Manual Override Logic (Floor 1 only)
    const vp = this.visitor.root.position;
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
    const prevZ = this.prevVisitorZ;
    this.prevVisitorZ = vp.z;

    const shouldOpen = isFloor1
      ? this.doorOverride !== null
        ? this.doorOverride
        : nearDoor
      : false;
    const targetOpen = shouldOpen ? 1 : 0;
    const doorStep = reducedMotion ? 1 : Math.min(1, dt * 5.2);
    this.doorOpenAmount += (targetOpen - this.doorOpenAmount) * doorStep;

    // Smooth lateral sliding leaf positions
    this.exterior.leftEntranceDoor.position.x = -1.08 - this.doorOpenAmount * 1.82;
    this.exterior.rightEntranceDoor.position.x = 1.08 + this.doorOpenAmount * 1.82;

    this.collisionSystem.setDoorsPassable(isFloor1 && this.doorOpenAmount > 0.65);

    const insideVestibule = isFloor1 && vp.z < 5.35 && Math.abs(vp.x) < 10.2;
    const nearReception =
      isFloor1 &&
      vp.z < 3.4 &&
      vp.z > -3.2 &&
      Math.abs(vp.x) < 4.4 &&
      Math.hypot(vp.x, vp.z - -1.95) < 4.6;
    const inElevatorAlcove = vp.z < -4.2 && Math.abs(vp.x) < 6.4;
    const nearElevatorPortal = Boolean(
      this.elevatorController?.isVisitorNearOutsidePortal(),
    );

    if (
      this.queuedBoardOnArrival &&
      nearElevatorPortal &&
      elevFsmState === "IDLE"
    ) {
      this.queuedBoardOnArrival = false;
      this.elevatorController?.requestBoardElevator();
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
    }

    const viewMode = this.cameraController.viewMode;
    if (
      isFloor1 &&
      viewMode === "lobby" &&
      prevZ >= -3.95 &&
      vp.z < -3.95 &&
      !this.cameraController.isOrbitDragging
    ) {
      // Smoothly clear Reception Feature Wall (z = -3.6) as visitor enters Elevator Alcove
      this.cameraController.setViewMode("lobby");
    } else if (
      isFloor1 &&
      viewMode === "lobby" &&
      prevZ < -3.95 &&
      vp.z >= -3.95 &&
      !this.cameraController.isOrbitDragging
    ) {
      this.cameraController.setViewMode("lobby");
    }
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
    } else if (inElevatorAlcove && !isExteriorView) {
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
      this.activeHint =
        curFloorNum === 5
          ? {
              id: "floor5-office-portal",
              title: "Floor 5 — Main Portfolio Office",
              actionText: "Press E or Click Plaque to launch 7-Zone Office (/office)",
            }
          : {
              id: "upper-floor-explore",
              title: `Floor ${curFloorNum} — ${floorInfo.title}`,
              actionText: "Walk to displays (WASD/Arrows) or Return to Elevator",
            };
    } else if (insideVestibule && !isExteriorView) {
      this.activeHint = {
        id: "lobby",
        title: "Floor 1 — Grand Reception Lobby",
        actionText: "Speak with Receptionist (E) or Walk to Elevator Alcove",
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
    const isFloor1 = (this.elevatorController?.currentFloor || 1) === 1;
    const doorsOpen = isFloor1 && this.doorOpenAmount > 0.45;
    const nearEntrance =
      isFloor1 && Math.hypot(vp.x, vp.z - HQ_CONFIG.facadeFrontZ) < 4.6;
    const insideVestibule = isFloor1 && vp.z < 5.35 && Math.abs(vp.x) < 10.2;
    const nearReception =
      isFloor1 &&
      vp.z < 3.4 &&
      vp.z > -3.2 &&
      Math.abs(vp.x) < 4.4 &&
      Math.hypot(vp.x, vp.z - -1.95) < 4.6;
    const inElevatorAlcove = vp.z < -4.2 && Math.abs(vp.x) < 6.4;
    const elevSnap = this.elevatorController?.getSnapshot() || this.lastReportedState.elevator;
    const prev = this.lastReportedState;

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
      prev.doorsOpen === doorsOpen &&
      prev.nearEntrance === nearEntrance &&
      prev.insideVestibule === insideVestibule &&
      prev.nearReception === nearReception &&
      prev.inElevatorAlcove === inElevatorAlcove &&
      prev.infoModalOpen === this.infoModalOpen &&
      prev.receptionDialogOpen === this.receptionDialogOpen &&
      prev.floorModal?.id === this.floorModal?.id &&
      prev.activeHint?.id === this.activeHint?.id &&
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
      nearEntrance,
      insideVestibule,
      nearReception,
      inElevatorAlcove,
      visitorPos: { x: Number(vp.x.toFixed(2)), z: Number(vp.z.toFixed(2)) },
      activeHint: this.activeHint,
      infoModalOpen: this.infoModalOpen,
      receptionDialogOpen: this.receptionDialogOpen,
      floorModal: this.floorModal,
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
      { x: 0, z: 6.2 },
      { x: 0, z: 1.2 },
    ]);
  }

  walkToElevatorAlcove() {
    if (this.elevatorController?.fsm.isBusy()) {
      return;
    }
    this.receptionDialogOpen = false;
    this.queuedBoardOnArrival = false;
    const isFloor1 = (this.elevatorController?.currentFloor || 1) === 1;
    const bx = ELEVATOR_CONFIG.outsideBoardPos.x;
    const bz = ELEVATOR_CONFIG.outsideBoardPos.z;
    if (!isFloor1) {
      this.movementController?.walkToPoint(bx, bz);
      this.cameraController?.setViewMode("upper_landing");
      this.emitState(true);
      return;
    }

    this.doorOverride = true;
    const vp = this.visitor.root.position;
    if (vp.z >= 5.35) {
      this.movementController?.walkPath([
        { x: 0, z: 6.2 },
        { x: 4.85, z: 1.2 },
        { x: 4.85, z: -5.2 },
        { x: bx, z: bz },
      ]);
    } else if (vp.z > -4.0) {
      const sideX = vp.x < 0 ? -4.85 : 4.85;
      this.movementController?.walkPath([
        { x: sideX, z: 0.6 },
        { x: sideX, z: -5.2 },
        { x: bx, z: bz },
      ]);
    } else {
      this.movementController?.walkToPoint(bx, bz);
    }
    this.cameraController?.setViewMode("lobby");
    this.emitState(true);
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
    if (isFloor1 && vp.z >= 5.35) {
      this.doorOverride = true;
      this.cameraController?.setViewMode("lobby");
      this.movementController?.walkPath([
        { x: 0, z: 6.2 },
        { x: 4.85, z: 1.2 },
        { x: 4.85, z: -5.1 },
        { x: ELEVATOR_CONFIG.outsideBoardPos.x, z: ELEVATOR_CONFIG.outsideBoardPos.z },
      ]);
    } else if (isFloor1 && vp.z > -3.8) {
      const sideX = vp.x < 0 ? -4.85 : 4.85;
      this.cameraController?.setViewMode("lobby");
      this.movementController?.walkPath([
        { x: sideX, z: 0.6 },
        { x: sideX, z: -5.1 },
        { x: ELEVATOR_CONFIG.outsideBoardPos.x, z: ELEVATOR_CONFIG.outsideBoardPos.z },
      ]);
    } else {
      this.cameraController?.setViewMode(
        this.elevatorController?.getFloorViewMode(curFloor) || "upper_landing",
      );
      this.movementController?.walkToPoint(
        ELEVATOR_CONFIG.outsideBoardPos.x,
        ELEVATOR_CONFIG.outsideBoardPos.z,
      );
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
    // Walk back to portal on current upper floor and ride straight to Floor 1
    this.elevatorController.queuedDestination = 1;
    this.queuedBoardOnArrival = true;
    this.cameraController?.setViewMode(
      this.elevatorController?.getFloorViewMode(curFloor) || "upper_landing",
    );
    this.movementController?.walkToPoint(
      ELEVATOR_CONFIG.outsideBoardPos.x,
      ELEVATOR_CONFIG.outsideBoardPos.z,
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

  triggerInteract() {
    if (this.elevatorController?.fsm.isBusy()) {
      return;
    }

    if (this.elevatorController?.isVisitorNearOutsidePortal()) {
      this.boardElevator();
      return;
    }

    const vp = this.visitor.root.position;
    const curFloor = this.elevatorController?.currentFloor || 1;
    const isFloor1 = curFloor === 1;

    if (!isFloor1) {
      if (curFloor === 5) {
        this.callbacks.onOpenOfficeRoute?.();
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

    const nearReception =
      vp.z < 3.4 &&
      vp.z > -3.2 &&
      Math.abs(vp.x) < 4.4 &&
      Math.hypot(vp.x, vp.z - -1.95) < 4.6;

    if (nearReception) {
      this.setReceptionDialogOpen(!this.receptionDialogOpen);
      return;
    }

    if (vp.z < -4.2 && Math.abs(vp.x) < 6.4) {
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
