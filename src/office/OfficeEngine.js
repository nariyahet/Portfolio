import * as THREE from "three";
import projects from "../data/projects";
import { OFFICE_ZONES } from "./config/officeZones";
import {
  getNextQualityTier,
  getQualityPreset,
  resolveQualitySettings,
} from "./config/qualitySettings";
import { createOfficeScene } from "./scene/createOfficeScene";
import { CameraRig } from "./controllers/CameraRig";
import { ScrollController } from "./controllers/ScrollController";
import { KeyboardController } from "./controllers/KeyboardController";
import { InteractionManager } from "./controllers/InteractionManager";
import { AnimationController } from "./controllers/AnimationController";
import { OfficeCollisionSystem } from "./controllers/OfficeCollisionSystem";
import { EXPANDED_OFFICE_LOCAL_BOUNDS } from "./config/officeLayoutColliders";
import {
  OFFICE_LOCAL_SEATS,
  findNearestInteractableSeatWithDistance,
  getSeatById,
} from "../shared/furniture/seatingSystem";
import {
  loadOfficePlayerState,
  saveOfficePlayerState,
} from "../shared/utils/playerPersistence";

export class OfficeEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;
    this.paused = false;
    this.isTabVisible = document.visibilityState !== "hidden";
    this.quality = callbacks.initialQualityTier
      ? getQualityPreset(callbacks.initialQualityTier)
      : resolveQualitySettings();

    this.gateOverride = null; // null = auto proximity, true = manual open, false = manual closed
    this.wasNearGate = false;
    this.prevVisitorZ = OFFICE_ZONES[0].visitorPos[2];
    this.prevDistToGate = Math.hypot(0, this.prevVisitorZ - 14);
    this.gateOpenAmount = 0;
    this.receptionOpen = false;
    this.selectedProjectSlug = null;
    this.activePanel = null;
    this.activeHint = null;
    this.pendingArrivalPanel = null;
    this.prevRecState = "seated";
    this.presentationDismissedRoomId = null;
    this.lastPersistTime = 0;
    this.lastSavedSignature = "";

    this.tourStatus = "idle"; // "idle" | "running" | "paused" | "completed"
    this.tourStep = 0;
    this.tourTimer = 0;

    this.visitorTarget = new THREE.Vector3(...OFFICE_ZONES[0].visitorPos);
    this.manualMoveVec = new THREE.Vector3();
    this.manualInputActive = false;
    this.manualMoveDirX = 0;
    this.manualMoveDirZ = 0;

    this.lastReportedState = {
      zoneIndex: 0,
      targetZoneIndex: 0,
      mode: "scroll",
      progressPct: 0,
      paused: false,
      qualityTier: this.quality.tier,
      gateOpen: false,
      nearReception: false,
      receptionOpen: false,
      selectedProjectSlug: null,
      boardroomSlideSlug: projects[0]?.slug || null,
      meetingRoomContext: null,
      activePanel: null,
      activeHint: null,
      tourStatus: "idle",
      tourStep: 0,
      receptionistState: "seated",
      receptionistLabel: "",
    };

    this.ownsRenderer = !callbacks.sharedRenderer;
    try {
      this.renderer =
        callbacks.sharedRenderer ||
        new THREE.WebGLRenderer({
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

    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.autoUpdate = false;
    if (this.quality.shadows) {
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.shadowMap.needsUpdate = true;
    }

    container.appendChild(this.renderer.domElement);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.2, 160);

    const built = createOfficeScene(this.quality);
    this.scene = built.scene;
    this.zoneMarkers = built.zoneMarkers;
    this.exterior = built.exterior;
    this.interior = built.interior;
    this.characters = built.characters;
    this.lights = built.lights;
    this.shadowUpdateTimer = 0;
    this.forceShadowRefresh = true;
    this.qualityApplyRaf = null;
    this.qualityApplyTimer = null;
    this.disposeScene = built.dispose;
    this.collisionSystem = new OfficeCollisionSystem();
    this.animationController = new AnimationController(
      this.characters,
      this.quality,
      this.collisionSystem,
    );

    this.cameraRig = new CameraRig(
      this.camera,
      this.renderer.domElement,
      this.quality,
      () => this.emitState(),
    );
    this.cameraRig.setCollisionSystem(this.collisionSystem);
    this.restoreSavedPlayerState();

    this.scrollController = new ScrollController(container, this.cameraRig);
    this.keyboardController = new KeyboardController(this.cameraRig, {
      onEscape: () => {
        if (this.selectedProjectSlug) {
          this.setSelectedProject(null);
          return true;
        }
        if (this.activePanel) {
          this.setActivePanel(null);
          return true;
        }
        if (this.receptionOpen) {
          this.setReceptionOpen(false);
          return true;
        }
        if (this.tourStatus === "running") {
          this.pauseGuidedTour();
          return true;
        }
        if (this.callbacks.onEscape && this.paused) {
          this.callbacks.onEscape();
          return true;
        }
        return false;
      },
      onInteract: () => {
        this.triggerProximityAction();
      },
      onMove: (forward, right) => {
        if (forward !== 0 || right !== 0) {
          if (this.cameraRig.mode !== "free") {
            this.cameraRig.setMode("free");
          }
          if (this.tourStatus === "running") {
            this.tourStatus = "paused";
          }
          this.cameraRig.getWorldMovementDirection(forward, right, this.manualMoveVec);
          this.animationController.setManualMove(
            this.manualMoveVec.x,
            this.manualMoveVec.z,
          );
          this.manualInputActive = true;
          this.manualMoveDirX = this.manualMoveVec.x;
          this.manualMoveDirZ = this.manualMoveVec.z;
        } else {
          this.animationController.clearManualMove();
          this.manualInputActive = false;
          this.manualMoveDirX = 0;
          this.manualMoveDirZ = 0;
        }
      },
    });

    this.interactionManager = new InteractionManager(
      this.renderer.domElement,
      this.camera,
      built.interactiveObjects,
      (payload) => this.handleSceneInteraction(payload),
      {
        shouldCheckHover: () =>
          !this.paused &&
          !this.selectedProjectSlug &&
          !this.activePanel &&
          !this.receptionOpen,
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
      this.renderer.setSize(nextW, nextH);
      if (this.quality.shadows) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      this.renderer.render(this.scene, this.camera);
    };

    this.handleContextLost = (event) => {
      event.preventDefault();
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    };

    this.handleContextRestored = () => {
      if (this.disposed || !this.renderer) return;
      this.renderer.setPixelRatio(this.quality.pixelRatio);
      this.renderer.shadowMap.enabled = this.quality.shadows;
      this.renderer.shadowMap.autoUpdate = false;
      this.forceShadowRefresh = true;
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

    this.renderer.domElement.addEventListener(
      "webglcontextlost",
      this.handleContextLost,
    );
    this.renderer.domElement.addEventListener(
      "webglcontextrestored",
      this.handleContextRestored,
    );
    this.handleBeforeUnload = () => {
      this.persistPlayerState(true);
    };

    window.addEventListener("resize", this.handleResize, { passive: true });
    window.addEventListener("pagehide", this.handleBeforeUnload);
    window.addEventListener("beforeunload", this.handleBeforeUnload);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);

    // Initial synchronous frame + state sync
    this.renderer.render(this.scene, this.camera);
    this.emitState(true);
    if (this.callbacks.onReady) {
      this.callbacks.onReady();
    }

    this.lastFrameTime = performance.now();
    this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
  }

  handleSceneInteraction(payload) {
    if (payload.interactionType === "stand") {
      this.animationController?.standUpVisitor();
      return;
    }

    if (payload.interactionType === "seat" && payload.seatId) {
      const seat = getSeatById(OFFICE_LOCAL_SEATS, payload.seatId);
      if (seat) {
        if (this.cameraRig?.mode !== "free") {
          this.cameraRig?.setMode("free");
        }
        this.animationController?.startVisitorSeat(seat);
      }
      return;
    }

    if (payload.interactionType === "zone") {
      this.goToZone(payload.zoneIndex);
      return;
    }

    if (payload.interactionType === "gate") {
      this.toggleGate();
      return;
    }

    if (payload.interactionType === "reception") {
      this.goToZone(1);
      return;
    }

    if (payload.interactionType === "panel" && payload.panelId) {
      if (payload.panelId === "skills") {
        this.presentationDismissedRoomId = null;
      }
      const zoneMatch = OFFICE_ZONES.findIndex((z) => z.panelId === payload.panelId);
      if (
        zoneMatch >= 0 &&
        this.cameraRig?.mode === "scroll" &&
        this.cameraRig.getActiveZoneIndex() !== zoneMatch
      ) {
        this.goToZone(zoneMatch);
      }
      this.setActivePanel(payload.panelId);
      return;
    }

    if (payload.interactionType === "toggle_office_door" && payload.doorId) {
      this.interior?.toggleDoorManualOverride?.(payload.doorId);
      this.emitState(true);
      return;
    }

    if (payload.interactionType === "project" && payload.projectSlug) {
      this.presentationDismissedRoomId = null;
      this.setSelectedProject(payload.projectSlug);
      return;
    }

    if (payload.interactionType === "project_slide") {
      this.presentationDismissedRoomId = null;
      const roomCtx = this.computeMeetingRoomContext(this.characters?.visitor?.root?.position, true);
      if (roomCtx?.roomId === "l2" && this.interior?.l2Board?.cycleSlide) {
        this.interior.l2Board.cycleSlide(payload.delta || 1);
      } else {
        this.interior?.boardroom?.cycleSlide?.(payload.delta || 1);
        if (this.selectedProjectSlug) {
          const nextProj = this.interior?.boardroom?.getCurrentProject?.();
          if (nextProj?.slug) {
            this.selectedProjectSlug = nextProj.slug;
          }
        }
      }
      this.emitState(true);
      return;
    }

    if (payload.interactionType === "project_current") {
      this.presentationDismissedRoomId = null;
      const roomCtx = this.computeMeetingRoomContext(this.characters?.visitor?.root?.position, true);
      if (roomCtx?.roomId === "l2") {
        this.setActivePanel("skills");
        return;
      }
      const activeProject = this.interior?.boardroom?.getCurrentProject?.();
      if (activeProject?.slug) {
        this.setSelectedProject(activeProject.slug);
      }
    }
  }

  toggleMeetingDoor(doorId) {
    if (!doorId || !this.interior?.setDoorManualOverride) return;
    const doors = this.interior?.getDoorStates?.() || [];
    const target = doors.find((d) => d.id === doorId);
    const nextOpen = target ? !target.isOpen : true;
    this.interior.setDoorManualOverride(doorId, nextOpen);
    this.emitState(true);
  }

  cyclePresentationSlide(delta = 1) {
    this.handleSceneInteraction({ interactionType: "project_slide", delta });
  }

  toggleActiveProjectDetails() {
    const roomCtx = this.computeMeetingRoomContext(this.characters?.visitor?.root?.position, true);
    if (roomCtx?.roomId === "l2") {
      this.setActivePanel(this.activePanel === "skills" ? null : "skills");
      return;
    }
    if (this.selectedProjectSlug) {
      this.setSelectedProject(null);
      return;
    }
    const activeProject = this.interior?.boardroom?.getCurrentProject?.();
    if (activeProject?.slug) {
      this.setSelectedProject(activeProject.slug);
    }
  }

  exitPresentationMode() {
    const roomCtx = this.computeMeetingRoomContext(this.characters?.visitor?.root?.position, true);
    if (roomCtx?.roomId) {
      this.presentationDismissedRoomId = roomCtx.roomId;
    }
    this.selectedProjectSlug = null;
    if (this.activePanel === "skills") {
      this.activePanel = null;
    }
    this.emitState(true);
  }

  computeMeetingRoomContext(vPos, ignoreDismissed = false) {
    if (!vPos) return null;
    const inR2Room = vPos.x >= 5.85 && vPos.z >= -6.05 && vPos.z <= 3.65;
    const inL2Room = vPos.x <= -6.05 && vPos.z >= -3.65 && vPos.z <= 3.65;

    if (!inR2Room && !inL2Room) {
      this.presentationDismissedRoomId = null;
      return null;
    }

    const roomId = inR2Room ? "r2" : "l2";
    if (!ignoreDismissed && this.presentationDismissedRoomId === roomId) {
      return null;
    }

    const doors = this.interior?.getDoorStates?.() || [];
    const doorId = inR2Room ? "auto-door-r2" : "auto-door-l2";
    const door = doors.find((d) => d.id === doorId);
    const activeProj = this.interior?.boardroom?.getCurrentProject?.();
    const activeIdx = activeProj
      ? Math.max(0, projects.findIndex((p) => p.slug === activeProj.slug))
      : 0;
    const l2Idx = this.interior?.l2Board?.getSlideIndex?.() ?? 0;
    const l2Count = this.interior?.l2Board?.getSlideCount?.() ?? 4;

    return {
      roomId,
      doorId,
      roomLabel: inR2Room ? "Conference Room R2" : "Meeting Room L2",
      doorOpen: Boolean(door?.isOpen),
      isSeated: Boolean(this.animationController?.isVisitorSeatedOrSitting()),
      hasPresentationControls: true,
      slideTitle: inR2Room ? activeProj?.title || "" : "Skills & Tech Stack",
      slideIndex: inR2Room ? activeIdx + 1 : l2Idx + 1,
      totalSlides: inR2Room ? projects.length : l2Count,
      detailsOpen: inR2Room ? Boolean(this.selectedProjectSlug) : this.activePanel === "skills",
    };
  }

  findNearbyOfficeDoor(vPos) {
    const doors = this.interior?.getDoorStates?.() || [];
    let bestDoor = null;
    let bestDist = Infinity;
    for (let i = 0; i < doors.length; i += 1) {
      const door = doors[i];
      const dx = Math.abs(vPos.x - door.wallX);
      if (dx > 1.45 || vPos.z < door.minZ - 0.45 || vPos.z > door.maxZ + 0.45) {
        continue;
      }
      const dist = Math.hypot(dx, vPos.z - door.centerZ);
      if (dist <= 1.85 && dist < bestDist) {
        bestDist = dist;
        bestDoor = door;
      }
    }
    return bestDoor;
  }

  computeProximityHint(vPos) {
    if (this.animationController?.isVisitorSeatedOrSitting()) {
      const activeSeat = this.animationController.getActiveVisitorSeat();
      return {
        id: "office-visitor-seated",
        title: `Seated · ${activeSeat?.title || "Lounge"}`,
        actionText: "E — Stand Up · or Move (WASD / Arrows)",
        payload: { interactionType: "stand" },
      };
    }

    const inProjectsZone = vPos.x >= 5.85 && vPos.z >= -6.05 && vPos.z <= 3.65;
    const inContactZone = vPos.x >= 5.85 && vPos.z < -6.15;
    const inLeftMeetingZone = vPos.x <= -6.05 && vPos.z >= -3.65 && vPos.z <= 3.65;

    const nearDoor = this.findNearbyOfficeDoor(vPos);
    const insidePrivateRoom =
      vPos.x >= 5.85 || vPos.x <= -6.05;
    if (nearDoor && (!nearDoor.passable || !insidePrivateRoom)) {
      return {
        id: `door-${nearDoor.id}`,
        title: `${nearDoor.label} · Sliding Glass Door`,
        actionText: nearDoor.passable
          ? "Walk Inside or Press E / Click Door to Close"
          : "Press E or Click Glass Door to Open",
        payload: { interactionType: "toggle_office_door", doorId: nearDoor.id },
      };
    }

    const clampedTvZ = Math.max(-4.35, Math.min(-0.95, vPos.z));
    const distToTvFront = Math.hypot(vPos.x - 10.95, vPos.z - clampedTvZ);
    const inBoardroomDoorway =
      vPos.x >= 5.85 && vPos.x <= 7.15 && vPos.z >= -0.15 && vPos.z <= 2.35;
    const inCeoDoorway =
      vPos.x >= 5.85 && vPos.x <= 7.1 && vPos.z >= -10.0 && vPos.z <= -7.5;
    const distToCeoDeskFront = Math.hypot(vPos.x - 8.85, vPos.z - -11.35);
    const activeBoardroomProject = this.interior?.boardroom?.getCurrentProject?.();
    const boardroomTvHint = this.interior?.boardroom
      ? {
          id: "boardroom-presentation",
          title: activeBoardroomProject
            ? `Giant Presentation TV · ${activeBoardroomProject.title}`
            : "Giant Presentation TV",
          actionText: "E — View Case Study · Use Bottom HUD Controls",
          payload: { interactionType: "project_current" },
        }
      : null;

    const seatMatch = findNearestInteractableSeatWithDistance(
      OFFICE_LOCAL_SEATS,
      vPos,
      this.collisionSystem,
    );

    const tvTakesPriority =
      Boolean(boardroomTvHint) &&
      inProjectsZone &&
      (inBoardroomDoorway ||
        (distToTvFront <= 1.35 && (!seatMatch || distToTvFront < seatMatch.distance - 0.08)));

    const contactTakesPriority =
      inContactZone &&
      (inCeoDoorway ||
        Math.hypot(vPos.x - 6.85, vPos.z - -11.35) <= 0.65 ||
        (distToCeoDeskFront <= 1.3 &&
          (!seatMatch || distToCeoDeskFront <= seatMatch.distance + 0.25)));

    if (tvTakesPriority) {
      return boardroomTvHint;
    }

    if (seatMatch && !contactTakesPriority) {
      return {
        id: `seat-${seatMatch.seat.id}`,
        title: seatMatch.seat.title,
        actionText:
          seatMatch.seat.seatType === "sofa"
            ? "E — Sit on Sofa"
            : "E — Sit on Executive Chair",
        payload: { interactionType: "seat", seatId: seatMatch.seat.id },
      };
    }

    const candidates = [
      {
        id: "contact",
        x: 8.85,
        z: -11.35,
        radius: 4.2,
        allowed: inContactZone,
        title: "Executive Office & Contact",
        actionText: "Press E or Click to Open Contact Panel",
        payload: { interactionType: "panel", panelId: "contact" },
      },
      {
        id: "skills",
        x: -9.35,
        z: 0.0,
        radius: 4.4,
        allowed: inLeftMeetingZone,
        title: "Meeting Room L2 · Skills & Tech Stack",
        actionText: "Press E or Click TV/Laptop to View Skills",
        payload: { interactionType: "panel", panelId: "skills" },
      },
    ];

    if (boardroomTvHint) {
      candidates.push({
        id: boardroomTvHint.id,
        x: 8.85,
        z: -2.65,
        radius: 5.5,
        allowed: inProjectsZone,
        title: boardroomTvHint.title,
        actionText: boardroomTvHint.actionText,
        payload: boardroomTvHint.payload,
      });
    }

    let best = null;
    let bestScore = Infinity;

    for (const item of candidates) {
      if (item.allowed === false) continue;
      if (
        this.collisionSystem &&
        this.collisionSystem.isSeparatedByWall(vPos.x, vPos.z, item.x, item.z)
      ) {
        continue;
      }
      const dist = Math.hypot(vPos.x - item.x, vPos.z - item.z);
      if (dist <= item.radius) {
        const score = dist / item.radius;
        if (score < bestScore) {
          bestScore = score;
          best = item;
        }
      }
    }

    if (!best) return null;
    return {
      id: best.id,
      title: best.title,
      actionText: best.actionText,
      payload: best.payload,
    };
  }

  triggerProximityAction() {
    if (!this.activeHint?.payload) return false;
    this.handleSceneInteraction(this.activeHint.payload);
    return true;
  }

  loop(timestamp) {
    if (this.disposed) return;

    this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));

    if (!this.isTabVisible || this.paused) {
      return;
    }

    const rawDelta = (timestamp - this.lastFrameTime) / 1000;
    this.lastFrameTime = timestamp;
    const deltaSeconds = Math.min(Math.max(rawDelta, 0.001), 0.05);
    const elapsedSeconds = timestamp * 0.001;

    this.keyboardController.update(deltaSeconds);

    const targetIndex = this.cameraRig.getTargetZoneIndex();
    const targetZone = OFFICE_ZONES[targetIndex] || OFFICE_ZONES[0];

    if (this.cameraRig.mode === "scroll") {
      this.visitorTarget.set(...targetZone.visitorPos);
    }

    // Continuous indoor entrance atrium (no outdoor security gate)
    const vPos = this.characters.visitor.root.position;
    this.gateOpenAmount = 1;
    const distToReception = Math.hypot(vPos.x - 0, vPos.z - 7.1);
    const nearReception =
      vPos.z < 9.6 && distToReception < 3.4 && Math.abs(vPos.x) <= 3.55;

    // Update sliding double-leaf glass doors (auto-open ONLY during guided/zone auto-walk; manual WASD toggles via E/Click)
    if (this.interior?.updateDoors) {
      const visitorAutoOpen =
        this.cameraRig?.mode === "scroll" ||
        Boolean(this.animationController?.visitorWaypoints?.length);
      const doorActors = [{ x: vPos.x, z: vPos.z, autoOpen: visitorAutoOpen }];
      if (
        this.characters?.receptionist?.root &&
        this.animationController?.receptionState !== "seated"
      ) {
        const rp = this.characters.receptionist.root.position;
        doorActors.push({ x: rp.x, z: rp.z, autoOpen: true });
      }
      const states = this.interior.updateDoors(
        deltaSeconds,
        doorActors,
        Boolean(this.quality?.prefersReducedMotion),
      );
      this.collisionSystem.setAutoDoorsState(states);
    }

    // Update articulated characters first so camera tracks exact same-frame position
    this.animationController.update({
      deltaSeconds,
      elapsedSeconds,
      visitorTargetPos: this.cameraRig.mode === "scroll" ? this.visitorTarget : null,
      visitorFaceLookAt:
        this.cameraRig.mode === "scroll" ? targetZone.faceLookAt : null,
      gateOpenAmount: this.gateOpenAmount,
      nearReception,
      receptionOpen: this.receptionOpen,
      activeZoneIndex: this.cameraRig.getActiveZoneIndex(),
    });

    this.cameraRig.update(deltaSeconds, {
      visitorPos: this.characters.visitor.root.position,
      visitorYaw: this.characters.visitor.root.rotation.y,
      isVisitorMoving: this.animationController.isVisitorMoving(),
      isManualMove: this.manualInputActive,
      moveDirX: this.manualMoveDirX,
      moveDirZ: this.manualMoveDirZ,
    });

    const activeIndex = this.cameraRig.getActiveZoneIndex();

    // Check Receptionist arrival trigger for destination-linked panel (e.g. Contact Me)
    const recStatus = this.animationController.getReceptionStatus();
    if (
      this.prevRecState === "guiding" &&
      recStatus.state === "arrived" &&
      this.pendingArrivalPanel
    ) {
      const targetPanel = this.pendingArrivalPanel;
      this.pendingArrivalPanel = null;
      this.setActivePanel(targetPanel);
    }
    this.prevRecState = recStatus.state;

    // Proximity interactive object detection & Meeting Room HUD context
    this.activeHint = this.computeProximityHint(vPos);
    const meetingRoomContext = this.computeMeetingRoomContext(vPos);

    // Close modals automatically if scroll navigation moves away from their owning zone
    if (this.cameraRig.mode === "scroll") {
      const navTargetIndex = this.cameraRig.getTargetZoneIndex();
      if (this.selectedProjectSlug && activeIndex !== 4 && navTargetIndex !== 4) {
        this.selectedProjectSlug = null;
      }
      if (this.receptionOpen && activeIndex !== 1 && navTargetIndex !== 1) {
        this.receptionOpen = false;
      }
      const activePanelOwner = OFFICE_ZONES[activeIndex]?.panelId;
      const targetPanelOwner = OFFICE_ZONES[navTargetIndex]?.panelId;
      if (
        this.activePanel &&
        activePanelOwner !== this.activePanel &&
        targetPanelOwner !== this.activePanel
      ) {
        this.activePanel = null;
      }
    }

    // Guided Tour progression (waits for visitor arrival before dwelling)
    if (this.tourStatus === "running") {
      if (this.cameraRig.mode === "free") {
        this.tourStatus = "paused";
      } else if (!this.receptionOpen && !this.selectedProjectSlug && !this.activePanel) {
        const currentZone = OFFICE_ZONES[this.tourStep] || OFFICE_ZONES[0];
        const distToTourGoal = Math.hypot(
          vPos.x - currentZone.visitorPos[0],
          vPos.z - currentZone.visitorPos[2],
        );
        const nearTarget =
          distToTourGoal < 0.85 &&
          Math.abs(this.cameraRig.currentProgress - currentZone.scrollAt) < 0.05;
        if (nearTarget) {
          this.tourTimer += deltaSeconds;
          const dwell = this.tourStep === 0 ? 2.4 : 4.2;
          if (this.tourTimer >= dwell) {
            this.tourTimer = 0;
            if (this.tourStep < OFFICE_ZONES.length - 1) {
              this.tourStep += 1;
              this.cameraRig.goToZone(this.tourStep);
            } else {
              this.tourStatus = "completed";
            }
          }
        }
      }
    }

    // Project kiosk highlights (and optional zone markers when present)
    if (this.zoneMarkers?.length > 0) {
      const pulse = this.quality.prefersReducedMotion
        ? 1
        : 1 + Math.sin(timestamp * 0.004) * 0.08;

      this.zoneMarkers.forEach((marker, index) => {
        const isActive = index === activeIndex;
        marker.ring.scale.setScalar(isActive ? pulse * 1.18 : 1);
        marker.ringMat.opacity = isActive ? 0.92 : 0.42;
        marker.discMat.emissiveIntensity = isActive ? 0.92 : 0.35;
      });
    }

    if (this.quality.shadows) {
      this.shadowUpdateTimer += deltaSeconds;
      if (this.forceShadowRefresh || this.shadowUpdateTimer >= 1 / 30) {
        this.renderer.shadowMap.needsUpdate = true;
        this.forceShadowRefresh = false;
        this.shadowUpdateTimer = 0;
      }
    }

    this.renderer.render(this.scene, this.camera);
    this.emitState(false, {
      gateOpen: this.gateOpenAmount > 0.35,
      nearReception,
      meetingRoomContext,
    });
    this.persistPlayerState(false, timestamp);
  }

  restoreSavedPlayerState() {
    const saved = loadOfficePlayerState();
    const visitor = this.characters?.visitor?.root;
    if (!saved || !visitor) return;
    if (!Number.isFinite(saved.x) || !Number.isFinite(saved.z)) return;
    const x = Math.max(
      EXPANDED_OFFICE_LOCAL_BOUNDS.minX + 0.45,
      Math.min(EXPANDED_OFFICE_LOCAL_BOUNDS.maxX - 0.45, saved.x),
    );
    const z = Math.max(
      EXPANDED_OFFICE_LOCAL_BOUNDS.minZ + 0.45,
      Math.min(EXPANDED_OFFICE_LOCAL_BOUNDS.maxZ - 0.45, saved.z),
    );
    const pos = new THREE.Vector3(x, visitor.position.y, z);
    // Pre-open ONLY an interior door whose threshold the saved position directly straddles
    if (this.interior?.updateDoors) {
      const nearAnyDoor = (this.interior.getDoorStates?.() || []).some(
        (d) =>
          Math.abs(pos.x - d.wallX) <= 0.72 &&
          pos.z >= d.minZ - 0.15 &&
          pos.z <= d.maxZ + 0.15,
      );
      const states = this.interior.updateDoors(
        0.25,
        [{ x: pos.x, z: pos.z, autoOpen: nearAnyDoor }],
        true,
      );
      this.collisionSystem?.setAutoDoorsState?.(states);
    }
    this.collisionSystem?.resolveWalk?.(pos, 0.28);
    if (this.animationController?._separateVisitorFromNpcs) {
      this.animationController._separateVisitorFromNpcs(pos);
      this.collisionSystem?.resolveWalk?.(pos, 0.28);
    }

    const displaced = Math.hypot(pos.x - x, pos.z - z);
    const validRestore = displaced <= 0.85 && Math.hypot(x - saved.x, z - saved.z) <= 0.85;
    if (!validRestore) {
      pos.set(0, visitor.position.y, 10.6);
      this.collisionSystem?.resolveWalk?.(pos, 0.28);
    }

    visitor.position.set(pos.x, visitor.position.y, pos.z);
    if (validRestore && typeof saved.rotY === "number" && Number.isFinite(saved.rotY)) {
      visitor.rotation.y = saved.rotY;
    } else if (!validRestore) {
      visitor.rotation.y = Math.PI;
    }
    this.visitorTarget.copy(visitor.position);
    this.animationController?.visitorTargetGoal?.copy?.(visitor.position);
    this.cameraRig?.restoreSavedCamera?.(
      visitor.position,
      validRestore ? saved : { zoneIndex: 0, mode: "scroll" },
    );
  }

  persistPlayerState(force = false, timestamp = performance.now()) {
    if (this.disposed || !this.characters?.visitor?.root || !this.cameraRig) return;
    if (!force && timestamp - this.lastPersistTime < 350) return;

    const vp = this.characters.visitor.root.position;
    const rotY = this.characters.visitor.root.rotation.y;
    const mode = this.cameraRig.mode === "free" ? "free" : "scroll";
    const zoneIndex = this.cameraRig.getActiveZoneIndex();
    const sig = `${zoneIndex}|${mode}|${vp.x.toFixed(2)}|${vp.z.toFixed(2)}|${rotY.toFixed(2)}|${this.cameraRig.followAzimuth.toFixed(2)}`;
    if (!force && sig === this.lastSavedSignature) {
      return;
    }
    this.lastPersistTime = timestamp;
    this.lastSavedSignature = sig;
    saveOfficePlayerState({
      zoneIndex,
      mode,
      x: vp.x,
      y: vp.y,
      z: vp.z,
      rotY,
      camera: {
        azimuth: this.cameraRig.followAzimuth,
        pitch: this.cameraRig.followPitch,
        distance: this.cameraRig.desiredDistance,
      },
    });
  }

  emitState(force = false, dynamicFlags = null) {
    if (!this.cameraRig || !this.callbacks.onStateChange) return;

    const nextZoneIndex = this.cameraRig.getActiveZoneIndex();
    const nextTargetZoneIndex = this.cameraRig.getTargetZoneIndex();
    const nextMode = this.cameraRig.mode;
    const nextProgressPct = Math.round(this.cameraRig.currentProgress * 100);
    const gateOpen = dynamicFlags
      ? dynamicFlags.gateOpen
      : this.gateOpenAmount > 0.35;
    const nearReception = dynamicFlags
      ? dynamicFlags.nearReception
      : this.lastReportedState.nearReception;
    const nextMeetingCtx = dynamicFlags?.meetingRoomContext !== undefined
      ? dynamicFlags.meetingRoomContext
      : this.computeMeetingRoomContext(this.characters?.visitor?.root?.position);
    const recStatus = this.animationController
      ? this.animationController.getReceptionStatus()
      : { state: "seated", label: "" };

    const prev = this.lastReportedState;
    const hintId = this.activeHint ? this.activeHint.id : null;
    const hintTitle = this.activeHint ? this.activeHint.title : null;
    const boardroomSlideSlug =
      this.interior?.boardroom?.getCurrentProject?.()?.slug || null;
    const meetingKey = nextMeetingCtx
      ? `${nextMeetingCtx.roomId}:${nextMeetingCtx.doorOpen}:${nextMeetingCtx.isSeated}:${nextMeetingCtx.slideIndex}:${nextMeetingCtx.detailsOpen}`
      : "";
    const prevMeetingKey = prev.meetingRoomContext
      ? `${prev.meetingRoomContext.roomId}:${prev.meetingRoomContext.doorOpen}:${prev.meetingRoomContext.isSeated}:${prev.meetingRoomContext.slideIndex}:${prev.meetingRoomContext.detailsOpen}`
      : "";
    if (
      !force &&
      prev.zoneIndex === nextZoneIndex &&
      prev.targetZoneIndex === nextTargetZoneIndex &&
      prev.mode === nextMode &&
      prev.progressPct === nextProgressPct &&
      prev.paused === this.paused &&
      prev.qualityTier === this.quality.tier &&
      prev.gateOpen === gateOpen &&
      prev.nearReception === nearReception &&
      prev.receptionOpen === this.receptionOpen &&
      prev.selectedProjectSlug === this.selectedProjectSlug &&
      prev.boardroomSlideSlug === boardroomSlideSlug &&
      meetingKey === prevMeetingKey &&
      prev.activePanel === this.activePanel &&
      prev.activeHint?.id === hintId &&
      prev.activeHint?.title === hintTitle &&
      prev.tourStatus === this.tourStatus &&
      prev.tourStep === this.tourStep &&
      prev.receptionistState === recStatus.state
    ) {
      return;
    }

    this.lastReportedState = {
      zoneIndex: nextZoneIndex,
      targetZoneIndex: nextTargetZoneIndex,
      mode: nextMode,
      progressPct: nextProgressPct,
      paused: this.paused,
      qualityTier: this.quality.tier,
      gateOpen,
      nearReception,
      receptionOpen: this.receptionOpen,
      selectedProjectSlug: this.selectedProjectSlug,
      boardroomSlideSlug,
      meetingRoomContext: nextMeetingCtx,
      activePanel: this.activePanel,
      activeHint: this.activeHint,
      tourStatus: this.tourStatus,
      tourStep: this.tourStep,
      receptionistState: recStatus.state,
      receptionistLabel: recStatus.label,
    };

    this.callbacks.onStateChange(this.lastReportedState);
  }

  setPaused(paused) {
    this.paused = paused;
    if (this.cameraRig) {
      this.cameraRig.setPaused(paused);
    }
    if (!paused) {
      this.lastFrameTime = performance.now();
    }
    this.emitState(true);
  }

  toggleGate() {
    // Indoor Floor 5 entrance has no exterior security gate checkpoint
  }

  setReceptionOpen(open) {
    this.receptionOpen = open;
    if (open) {
      this.selectedProjectSlug = null;
      this.activePanel = null;
    }
    this.emitState(true);
  }

  clearModals() {
    this.selectedProjectSlug = null;
    this.activePanel = null;
    this.receptionOpen = false;
  }

  setSelectedProject(slug) {
    this.selectedProjectSlug = slug;
    if (slug) {
      this.interior?.boardroom?.setSlideBySlug?.(slug);
      this.receptionOpen = false;
      this.activePanel = null;
    }
    this.emitState(true);
  }

  setActivePanel(panelId) {
    this.activePanel = panelId;
    if (panelId) {
      this.receptionOpen = false;
      this.selectedProjectSlug = null;
    }
    this.emitState(true);
  }

  guideFromReception(zoneIndex, openPanelId = null) {
    this.setReceptionOpen(false);
    this.setActivePanel(null);
    this.tourStatus = "idle";
    this.pendingArrivalPanel = openPanelId;
    if (this.paused) {
      this.setPaused(false);
    }
    if (this.animationController) {
      this.animationController.startReceptionGuidance(zoneIndex);
    }
    if (this.cameraRig) {
      this.cameraRig.goToZone(zoneIndex);
    }
    this.emitState(true);
  }

  startGuidedTour() {
    this.clearModals();
    this.pendingArrivalPanel = null;
    if (this.paused) {
      this.setPaused(false);
    }
    this.tourStep = 0;
    this.tourTimer = 0;
    this.tourStatus = "running";
    if (this.cameraRig) {
      this.cameraRig.goToZone(0);
    }
    this.emitState(true);
  }

  pauseGuidedTour() {
    if (this.tourStatus !== "running") return;
    this.tourStatus = "paused";
    this.emitState(true);
  }

  resumeGuidedTour() {
    if (this.tourStatus !== "paused") return;
    if (this.paused) {
      this.setPaused(false);
    }
    this.tourStatus = "running";
    this.tourTimer = 0;
    if (this.cameraRig) {
      this.cameraRig.goToZone(this.tourStep);
    }
    this.emitState(true);
  }

  skipGuidedTour() {
    this.tourStatus = "idle";
    this.tourTimer = 0;
    if (this.cameraRig) {
      this.cameraRig.setMode("free");
    }
    this.emitState(true);
  }

  enterFreeExplore() {
    if (this.tourStatus === "running") {
      this.tourStatus = "paused";
    }
    if (this.paused) {
      this.setPaused(false);
    }
    if (this.cameraRig) {
      this.cameraRig.setMode("free");
    }
    this.emitState(true);
  }

  goToZone(zoneIndex) {
    this.clearModals();
    this.pendingArrivalPanel = null;
    this.tourStep = Math.max(0, Math.min(OFFICE_ZONES.length - 1, zoneIndex));
    this.tourTimer = 0;
    if (this.paused) {
      this.setPaused(false);
    }
    if (this.cameraRig) {
      this.cameraRig.goToZone(zoneIndex);
    }
    this.emitState(true);
  }

  setScrollProgress(progress) {
    this.clearModals();
    if (this.paused) {
      this.setPaused(false);
    }
    if (this.cameraRig) {
      this.cameraRig.setScrollProgress(progress);
    }
    this.emitState(true);
  }

  releaseFreeExplore() {
    if (this.cameraRig) {
      this.cameraRig.releaseFreeExplore();
    }
    this.emitState(true);
  }

  setQualityTier(nextTier) {
    if (this.disposed || !this.renderer) return;
    const nextQuality = getQualityPreset(nextTier, this.quality);
    if (nextQuality.tier === this.quality.tier) return;
    this.quality = nextQuality;
    // Flush React/HUD state immediately while deferring heavy WebGL shader/DPR updates past paint
    this.emitState(true);

    if (this.qualityApplyRaf) {
      cancelAnimationFrame(this.qualityApplyRaf);
      this.qualityApplyRaf = null;
    }
    if (this.qualityApplyTimer) {
      clearTimeout(this.qualityApplyTimer);
      this.qualityApplyTimer = null;
    }

    this.qualityApplyRaf = requestAnimationFrame(() => {
      this.qualityApplyRaf = null;
      this.qualityApplyTimer = setTimeout(() => {
        this.qualityApplyTimer = null;
        if (this.disposed || !this.renderer) return;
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
        if (this.lights?.fillLight) {
          this.lights.fillLight.visible = this.quality.tier !== "low";
        }
        this.forceShadowRefresh = Boolean(this.quality.shadows);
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

  zoomBy(delta) {
    if (this.cameraRig) {
      this.cameraRig.zoomBy(delta);
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.persistPlayerState(true);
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

    if (this.renderer?.domElement) {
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
    window.removeEventListener("pagehide", this.handleBeforeUnload);
    window.removeEventListener("beforeunload", this.handleBeforeUnload);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);

    if (this.interactionManager) this.interactionManager.dispose();
    if (this.keyboardController) this.keyboardController.dispose();
    if (this.scrollController) this.scrollController.dispose();
    if (this.cameraRig) this.cameraRig.dispose();
    if (this.disposeScene) this.disposeScene();

    if (this.renderer) {
      this.renderer.renderLists?.dispose?.();
      if (this.ownsRenderer) {
        this.renderer.dispose();
      }
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
