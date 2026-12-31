import { ELEVATOR_CONFIG, ELEVATOR_FLOORS, getElevatorPose } from "./elevatorConfig";
import { ELEVATOR_STATES, ElevatorStateMachine } from "./ElevatorStateMachine";
import { ElevatorDoorController } from "./ElevatorDoorController";
import { loadAndBuildFloor } from "../floors/floorLoader";

export class ElevatorController {
  constructor({
    scene,
    matCtx,
    quality,
    assembly,
    visitor,
    movementController,
    cameraController,
    collisionSystem,
    lobbyGroup,
    exteriorGroup,
    onStateChange,
    onFloorMounted,
  }) {
    this.scene = scene;
    this.matCtx = matCtx;
    this.quality = quality;
    this.assembly = assembly;
    this.visitor = visitor;
    this.movementController = movementController;
    this.cameraController = cameraController;
    this.collisionSystem = collisionSystem;
    this.lobbyGroup = lobbyGroup;
    this.exteriorGroup = exteriorGroup;
    this.onStateChange = onStateChange;
    this.onFloorMounted = onFloorMounted;

    this.fsm = new ElevatorStateMachine();
    this.doors = new ElevatorDoorController({
      leftDoor: assembly.leftDoor,
      rightDoor: assembly.rightDoor,
      collisionSystem,
    });

    this.currentFloor = 1;
    this.targetFloor = 1;
    this.displayFloor = 1;
    this.travelDuration = 1.5;
    this.travelStartFloor = 1;
    this.floorSwappedMidFlight = false;
    this.statusNote = "";
    this.floorSelectOpen = false;
    this.queuedDestination = null;
    this.activeFloorInstance = null;
    this.isMountingFloor = false;
    this.mountRequestId = 0;
    this.disposed = false;
    this.baseLightIntensity = assembly.cabinLight.intensity;
    this.justArrivedInCabin = false;
    this.wasInsideCabinIdle = false;
  }

  getFloorViewMode(floorNumber) {
    if (floorNumber === 1) return "lobby";
    if (floorNumber === 5) return "upper_landing";
    return "upper_floor";
  }

  disposeActiveUpperFloor() {
    if (this.activeFloorInstance) {
      this.activeFloorInstance.dispose?.();
      this.activeFloorInstance = null;
    }
    this.collisionSystem?.clearLayer("upperFloor");
  }

  getSnapshot() {
    const currentInfo =
      ELEVATOR_FLOORS.find((f) => f.floor === this.currentFloor) || ELEVATOR_FLOORS[0];
    const targetInfo =
      ELEVATOR_FLOORS.find((f) => f.floor === this.targetFloor) || ELEVATOR_FLOORS[0];

    return {
      state: this.fsm.state,
      isBusy: this.fsm.isBusy(),
      doorsOpen: this.doors.openAmount > 0.75,
      currentFloor: this.currentFloor,
      displayFloor: this.displayFloor,
      targetFloor: this.targetFloor,
      currentFloorTitle: currentInfo.title,
      targetFloorTitle: targetInfo.title,
      panelOpen: this.floorSelectOpen || this.fsm.state === ELEVATOR_STATES.SELECTING,
      statusNote: this.statusNote,
    };
  }

  isVisitorNearOutsidePortal() {
    const vp = this.visitor.root.position;
    if (this.currentFloor === 1) {
      const f1 = getElevatorPose(1);
      return (
        vp.x >= f1.portalX - 0.1 &&
        vp.x <= f1.portalX + 3.45 &&
        Math.abs(vp.z - f1.portalZ) < 2.65
      );
    }
    return (
      Math.abs(vp.x) < 2.1 &&
      vp.z >= ELEVATOR_CONFIG.portalZ + 0.15 &&
      vp.z <= -4.45
    );
  }

  isVisitorInsideCabin() {
    const vp = this.visitor.root.position;
    const b = getElevatorPose(this.currentFloor).cabinBounds;
    return (
      vp.x >= b.minX &&
      vp.x <= b.maxX &&
      vp.z >= b.minZ &&
      vp.z <= b.maxZ
    );
  }

  isVisitorInDoorway() {
    const vp = this.visitor.root.position;
    if (this.currentFloor === 1) {
      const f1 = getElevatorPose(1);
      return (
        vp.x >= f1.portalX - 0.55 &&
        vp.x <= f1.portalX + 0.9 &&
        Math.abs(vp.z - f1.portalZ) < 1.35
      );
    }
    return (
      Math.abs(vp.x) < 1.4 &&
      vp.z >= ELEVATOR_CONFIG.portalZ - 0.55 &&
      vp.z <= ELEVATOR_CONFIG.portalZ + 0.9
    );
  }

  restoreFloorState(floorNumber) {
    const target = Math.max(1, Math.min(10, Math.round(floorNumber || 1)));
    this.currentFloor = target;
    this.displayFloor = target;
    this.targetFloor = target;
    this.fsm.forceSafeReset?.();
    this.floorSelectOpen = false;
    this.justArrivedInCabin = false;
    this.wasInsideCabinIdle = this.isVisitorInsideCabin();
    this.doors.snapClosed();
    this.swapStageToFloor(target);
    this.assembly.updateFloorDisplay(
      target,
      "",
      ELEVATOR_FLOORS[target - 1]?.statusLabel || "",
      null,
      false,
    );
    this.statusNote = "";
    this.onStateChange?.();
  }

  /**
   * Called when visitor clicks elevator portal / call button or presses E near Alcove.
   */
  requestBoardElevator() {
    if (this.fsm.isBusy()) {
      return false;
    }

    if (this.fsm.state === ELEVATOR_STATES.SELECTING) {
      return false;
    }

    if (this.isVisitorInsideCabin()) {
      this.justArrivedInCabin = false;
      this.wasInsideCabinIdle = true;
      this.fsm.state = ELEVATOR_STATES.SELECTING;
      this.floorSelectOpen = true;
      this.doors.setTargetOpen(true);
      this.cameraController.setViewMode("elevator");
      this.statusNote = `Inside Elevator · Floor ${this.currentFloor}`;
      this.assembly.updateFloorDisplay(this.currentFloor, "", "Select Floor 1–10", null, false);
      this.onStateChange?.();
      if (this.queuedDestination && this.queuedDestination !== this.currentFloor) {
        const dest = this.queuedDestination;
        this.queuedDestination = null;
        return this.selectFloor(dest);
      }
      this.queuedDestination = null;
      return true;
    }

    if (!this.fsm.transition(ELEVATOR_STATES.OPENING, "board")) {
      return false;
    }

    this.floorSwappedMidFlight = false;
    this.statusNote = `Doors opening on Floor ${this.currentFloor}`;
    this.doors.setTargetOpen(true);
    this.assembly.updateFloorDisplay(this.currentFloor, "", "Opening Doors");
    this.onStateChange?.();
    return true;
  }

  /**
   * Called when visitor selects Floor 1–10 on the control panel.
   */
  selectFloor(floorNumber) {
    const target = Math.max(1, Math.min(10, Math.round(floorNumber)));

    // Block double clicks and floor changes while doors/elevator are in motion
    if (this.fsm.isBusy()) {
      return false;
    }

    if (this.fsm.state === ELEVATOR_STATES.IDLE) {
      // Allow direct board-and-go only when standing near/inside portal; otherwise ignore safely
      if (!this.isVisitorNearOutsidePortal() && !this.isVisitorInsideCabin()) {
        return false;
      }
      this.queuedDestination = target;
      return this.requestBoardElevator();
    }

    if (this.fsm.state !== ELEVATOR_STATES.SELECTING) {
      return false;
    }

    if (target === this.currentFloor) {
      this.statusNote = `Already on Floor ${this.currentFloor} — select another floor or exit`;
      this.onStateChange?.();
      return false;
    }

    if (!this.fsm.transition(ELEVATOR_STATES.CLOSING)) {
      return false;
    }

    this.targetFloor = target;
    this.travelStartFloor = this.currentFloor;
    this.displayFloor = this.currentFloor;
    this.floorSwappedMidFlight = false;

    const deltaFloors = Math.abs(target - this.currentFloor);
    this.travelDuration = Math.max(
      ELEVATOR_CONFIG.minTravelSeconds,
      Math.min(
        ELEVATOR_CONFIG.maxTravelSeconds,
        deltaFloors * ELEVATOR_CONFIG.perFloorTravelSeconds,
      ),
    );

    this.floorSwappedMidFlight = false;
    this.floorSelectOpen = true;
    this.movementController.clearAutoWalk?.();
    this.doors.setTargetOpen(false);

    const dir = target > this.currentFloor ? "up" : "down";
    this.statusNote = `Closing doors · Destination Floor ${target}`;
    this.assembly.updateFloorDisplay(
      this.currentFloor,
      dir,
      `Target: FL ${String(target).padStart(2, "0")}`,
      target,
      true,
    );
    this.onStateChange?.();
    return true;
  }

  /**
   * Returns visitor safely back to Floor 1 Grand Reception from any upper floor.
   */
  returnToFloor1() {
    if (this.fsm.isBusy()) return false;
    if (this.currentFloor === 1 && this.fsm.state === ELEVATOR_STATES.IDLE) {
      const f1 = getElevatorPose(1).outsideBoardPos;
      this.movementController.walkToPoint(f1.x, f1.z);
      return true;
    }
    if (this.fsm.state === ELEVATOR_STATES.SELECTING) {
      return this.selectFloor(1);
    }
    this.queuedDestination = 1;
    return this.requestBoardElevator();
  }

  /**
   * Safely opens doors and walks visitor out (e.g. Escape / Cancel inside cabin).
   */
  exitCabinSafely() {
    if (this.fsm.isMovingSequence()) {
      return false;
    }
    this.queuedDestination = null;
    this.floorSelectOpen = false;
    this.doors.setTargetOpen(true);

    if (this.fsm.state === ELEVATOR_STATES.SELECTING || this.fsm.state === ELEVATOR_STATES.BOARDING) {
      this.cameraController.setViewMode(this.getFloorViewMode(this.currentFloor));
      if (this.doors.openAmount > 0.78 || this.doors.isFullyOpen()) {
        const pose = getElevatorPose(this.currentFloor);
        this.fsm.transition(ELEVATOR_STATES.EXITING);
        if (this.currentFloor === 5) {
          this.movementController.walkPath([
            { x: pose.outsideBoardPos.x, z: pose.outsideBoardPos.z },
            { x: -1.05, z: -2.95 },
          ]);
        } else {
          this.movementController.walkToPoint(
            pose.outsideBoardPos.x,
            pose.outsideBoardPos.z,
          );
        }
      } else {
        this.fsm.transition(ELEVATOR_STATES.OPENING, "exit");
      }
      this.statusNote = `Exiting to Floor ${this.currentFloor}`;
      this.onStateChange?.();
      return true;
    }

    if (this.fsm.state === ELEVATOR_STATES.OPENING && this.fsm.openingMode === "board") {
      this.fsm.openingMode = "exit";
      this.onStateChange?.();
      return true;
    }

    return false;
  }

  applyCabinPoseForFloor(floorNumber) {
    const pose = getElevatorPose(floorNumber);
    const prevOriginX = this.assembly.cabinGroup.position.x;
    const prevOriginZ = this.assembly.cabinGroup.position.z;
    const prevRotY = this.assembly.cabinGroup.rotation.y;

    this.assembly.cabinGroup.position.set(
      pose.origin.x,
      pose.origin.y,
      pose.origin.z,
    );
    this.assembly.cabinGroup.rotation.y = pose.rotY;
    if (this.assembly.upperPortalWingsGroup) {
      this.assembly.upperPortalWingsGroup.visible = floorNumber > 1;
    }

    if (
      Math.abs(prevRotY - pose.rotY) > 0.01 ||
      Math.abs(prevOriginX - pose.origin.x) > 0.01 ||
      Math.abs(prevOriginZ - pose.origin.z) > 0.01
    ) {
      if (this.isVisitorInsideCabin() || this.fsm.isMovingSequence()) {
        this.visitor.root.position.set(
          pose.cabinCenter.x,
          0.08,
          pose.cabinCenter.z,
        );
        this.visitor.root.rotation.y = pose.facingRotY;
      }
    }
  }

  swapStageToFloor(floorNumber) {
    this.mountRequestId += 1;
    const reqId = this.mountRequestId;

    this.disposeActiveUpperFloor();
    this.collisionSystem?.setActiveFloor(floorNumber);
    this.applyCabinPoseForFloor(floorNumber);
    if (this.cameraController?.viewMode === "elevator") {
      this.cameraController.setViewMode("elevator", { snap: true });
    }

    if (floorNumber === 1) {
      this.isMountingFloor = false;
      if (this.lobbyGroup) {
        this.lobbyGroup.visible = true;
      }
      if (this.exteriorGroup) {
        this.exteriorGroup.visible = true;
      }
      this.assembly.landingGroup.visible = false;
      this.onFloorMounted?.(1, null);
      return;
    }

    if (floorNumber === 5) {
      if (this.lobbyGroup) {
        this.lobbyGroup.visible = false;
      }
      if (this.exteriorGroup) {
        this.exteriorGroup.visible = false;
      }
      this.assembly.landingGroup.visible = true;
      this.assembly.updateLandingPlacard(5);
      this.isMountingFloor = true;

      loadAndBuildFloor(
        5,
        this.scene,
        this.matCtx,
        this.quality,
        this.collisionSystem,
      )
        .then((instance) => {
          if (this.disposed || reqId !== this.mountRequestId) {
            instance?.dispose?.();
            return;
          }
          this.activeFloorInstance = instance;
          this.isMountingFloor = false;
          this.onFloorMounted?.(5, instance);
        })
        .catch((err) => {
          console.error("[ElevatorController] Failed mounting Floor 05 office:", err);
          if (this.disposed || reqId !== this.mountRequestId) {
            return;
          }
          this.isMountingFloor = false;
          this.onFloorMounted?.(5, null);
        });
      return;
    }

    if (this.lobbyGroup) {
      this.lobbyGroup.visible = false;
    }
    if (this.exteriorGroup) {
      this.exteriorGroup.visible = false;
    }
    this.assembly.landingGroup.visible = false;
    this.isMountingFloor = true;

    loadAndBuildFloor(
      floorNumber,
      this.scene,
      this.matCtx,
      this.quality,
      this.collisionSystem,
    )
      .then((instance) => {
        if (this.disposed || reqId !== this.mountRequestId) {
          instance?.dispose?.();
          return;
        }
        this.activeFloorInstance = instance;
        this.isMountingFloor = false;
        this.onFloorMounted?.(floorNumber, instance);
      })
      .catch((err) => {
        console.error(`[ElevatorController] Failed mounting Floor ${floorNumber}:`, err);
        if (this.disposed || reqId !== this.mountRequestId) {
          return;
        }
        // Safe fallback to landing platform if an async chunk fails
        this.isMountingFloor = false;
        this.assembly.landingGroup.visible = true;
        this.assembly.updateLandingPlacard(floorNumber);
        this.onFloorMounted?.(floorNumber, null);
      });
  }

  update(dt, elapsed, reducedMotion) {
    this.fsm.tick(dt);
    this.doors.update(dt, reducedMotion);

    // Failsafe watchdog prevents ever getting trapped in an interrupted transition
    if (this.fsm.isBusy() && this.fsm.stateElapsed > ELEVATOR_CONFIG.failsafeTimeoutSeconds) {
      const pose = getElevatorPose(this.currentFloor);
      this.doors.setTargetOpen(true);
      this.swapStageToFloor(this.currentFloor);
      this.visitor.root.position.set(
        pose.outsideBoardPos.x,
        0.08,
        pose.outsideBoardPos.z,
      );
      this.fsm.forceSafeReset();
      this.floorSelectOpen = false;
      this.queuedDestination = null;
      this.assembly.cabinLight.intensity = this.baseLightIntensity;
      this.cameraController.setViewMode(this.getFloorViewMode(this.currentFloor));
      this.statusNote = "";
      this.onStateChange?.();
      return;
    }

    switch (this.fsm.state) {
      case ELEVATOR_STATES.IDLE: {
        this.assembly.cabinLight.intensity = this.baseLightIntensity;
        this.assembly.cabinGroup.position.y = 0;

        const insideCabinNow = this.isVisitorInsideCabin();
        const inDoorwayNow = this.isVisitorInDoorway();
        if (!insideCabinNow) {
          this.justArrivedInCabin = false;
        }
        if (inDoorwayNow && this.doors.openAmount > 0.16) {
          this.doors.setTargetOpen(true);
        }

        // Entering the open elevator cabin manually via WASD immediately activates Floor 1-10 selection
        if (
          insideCabinNow &&
          !this.justArrivedInCabin &&
          !this.wasInsideCabinIdle &&
          this.doors.openAmount > 0.55
        ) {
          this.wasInsideCabinIdle = true;
          this.requestBoardElevator();
          break;
        }
        this.wasInsideCabinIdle = insideCabinNow;
        break;
      }

      case ELEVATOR_STATES.OPENING: {
        const pose = getElevatorPose(this.currentFloor);
        if (this.fsm.openingMode === "exit") {
          this.visitor.root.rotation.y = pose.facingRotY;
        }
        const canStep =
          this.fsm.openingMode === "board"
            ? this.doors.isFullyOpen()
            : this.doors.isNearlyOpen();
        if (canStep) {
          if (this.fsm.openingMode === "board") {
            this.fsm.transition(ELEVATOR_STATES.BOARDING);
            this.movementController.walkToPoint(
              pose.cabinCenter.x,
              pose.cabinCenter.z,
            );
            this.cameraController.setViewMode("elevator");
            this.statusNote = "Entering elevator cabin...";
            this.onStateChange?.();
          } else if (this.currentFloor === 5) {
            // Keep Floor 05 visitor stationary inside the open elevator until they walk out or press E
            this.floorSelectOpen = false;
            this.justArrivedInCabin = true;
            this.wasInsideCabinIdle = true;
            this.movementController.clearAutoWalk?.();
            this.visitor.root.rotation.y = pose.facingRotY;
            this.doors.setTargetOpen(true);
            this.fsm.transition(ELEVATOR_STATES.IDLE);
            this.assembly.updateFloorDisplay(
              5,
              "",
              ELEVATOR_FLOORS[4]?.statusLabel || "",
              null,
              false,
            );
            this.statusNote = "";
            this.onStateChange?.();
          } else {
            this.floorSelectOpen = false;
            this.visitor.root.rotation.y = pose.facingRotY;
            this.fsm.transition(ELEVATOR_STATES.EXITING);
            this.movementController.walkToPoint(
              pose.outsideBoardPos.x,
              pose.outsideBoardPos.z,
            );
            this.statusNote = `Arrived at Floor ${this.currentFloor}`;
            this.onStateChange?.();
          }
        }
        break;
      }

      case ELEVATOR_STATES.BOARDING: {
        const pose = getElevatorPose(this.currentFloor);
        const vp = this.visitor.root.position;
        const distToCabin = Math.hypot(
          vp.x - pose.cabinCenter.x,
          vp.z - pose.cabinCenter.z,
        );
        if (distToCabin < 0.35 || this.fsm.stateElapsed > 2.4) {
          this.visitor.root.rotation.y = pose.facingRotY; // Face doors & control console
          this.justArrivedInCabin = false;
          this.wasInsideCabinIdle = true;
          this.fsm.transition(ELEVATOR_STATES.SELECTING);
          this.floorSelectOpen = true;
          this.assembly.updateFloorDisplay(this.currentFloor, "", "Select Floor 1–10", null, false);
          this.statusNote = `Inside Elevator · Floor ${this.currentFloor}`;
          this.onStateChange?.();

          if (this.queuedDestination && this.queuedDestination !== this.currentFloor) {
            const dest = this.queuedDestination;
            this.queuedDestination = null;
            this.selectFloor(dest);
          } else {
            this.queuedDestination = null;
          }
        }
        break;
      }

      case ELEVATOR_STATES.SELECTING: {
        // Keep visitor cleanly oriented & inside cabin while doors remain open
        break;
      }

      case ELEVATOR_STATES.CLOSING: {
        // Pin visitor cleanly inside cabin (strictly clear of closing door panels)
        const b = getElevatorPose(this.currentFloor).cabinBounds;
        const vp = this.visitor.root.position;
        if (this.currentFloor === 1) {
          vp.x = Math.max(b.minX + 0.08, Math.min(b.maxX - 0.18, vp.x));
          vp.z = Math.max(b.minZ + 0.08, Math.min(b.maxZ - 0.08, vp.z));
        } else {
          vp.x = Math.max(b.minX + 0.08, Math.min(b.maxX - 0.08, vp.x));
          vp.z = Math.max(b.minZ + 0.08, Math.min(b.maxZ - 0.18, vp.z));
        }
        if (this.doors.isFullyClosed()) {
          this.fsm.transition(ELEVATOR_STATES.MOVING);
          this.statusNote = `Traveling from Floor ${this.travelStartFloor} to Floor ${this.targetFloor}...`;
          this.onStateChange?.();
        }
        break;
      }

      case ELEVATOR_STATES.MOVING: {
        const rawProgress = Math.min(1, this.fsm.stateElapsed / this.travelDuration);
        const eased = rawProgress < 0.5
          ? 2 * rawProgress * rawProgress
          : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2;

        // Swap floor scenery strictly behind sealed doors at midpoint
        if (!this.floorSwappedMidFlight && rawProgress >= 0.45) {
          this.floorSwappedMidFlight = true;
          this.swapStageToFloor(this.targetFloor);
        }

        const nextDisplay = Math.round(
          this.travelStartFloor + (this.targetFloor - this.travelStartFloor) * eased,
        );
        const dir = this.targetFloor > this.travelStartFloor ? "up" : "down";

        if (nextDisplay !== this.displayFloor) {
          this.displayFloor = nextDisplay;
          const statusMsg =
            nextDisplay === this.targetFloor
              ? `Approaching Floor ${this.targetFloor}...`
              : `Passing Floor ${nextDisplay}...`;
          this.assembly.updateFloorDisplay(
            nextDisplay,
            dir,
            `En Route · Floor ${this.targetFloor}`,
            this.targetFloor,
            true,
          );
          this.statusNote = statusMsg;
          this.onStateChange?.();
        } else {
          this.assembly.updateFloorDisplay(
            this.displayFloor,
            dir,
            `En Route · Floor ${this.targetFloor}`,
            this.targetFloor,
            true,
          );
        }

        // Subtle cabin travel light modulation & vibration (respects reducedMotion)
        if (!reducedMotion) {
          this.assembly.cabinLight.intensity =
            this.baseLightIntensity * (0.86 + Math.sin(elapsed * 8.5) * 0.14);
          this.assembly.cabinGroup.position.y = Math.sin(elapsed * 18) * 0.005;
        }

        if (rawProgress >= 1 && this.floorSwappedMidFlight && !this.isMountingFloor) {
          this.currentFloor = this.targetFloor;
          this.displayFloor = this.targetFloor;
          this.assembly.cabinGroup.position.y = 0;
          this.assembly.cabinLight.intensity = this.baseLightIntensity;
          this.fsm.transition(ELEVATOR_STATES.ARRIVING);
          this.assembly.updateFloorDisplay(this.currentFloor, "", "Arrived", null, false);
          this.statusNote = `Arrived at Floor ${this.currentFloor}`;
          this.onStateChange?.();
        }
        break;
      }

      case ELEVATOR_STATES.ARRIVING: {
        const pose = getElevatorPose(this.currentFloor);
        this.visitor.root.rotation.y = pose.facingRotY;
        if (this.fsm.stateElapsed >= ELEVATOR_CONFIG.arrivalPauseSeconds) {
          this.floorSelectOpen = false;
          this.visitor.root.rotation.y = pose.facingRotY;
          this.fsm.transition(ELEVATOR_STATES.OPENING, "exit");
          this.doors.setTargetOpen(true);
          if (this.currentFloor === 5) {
            // Framed cabin-interior view looking past visitor through opening doors into Floor 05 Lobby
            this.cameraController.blendToPreset(
              { x: -1.16, y: 1.9, z: -8.82 },
              { x: 0.22, y: 1.48, z: -3.6 },
            );
          } else if (this.currentFloor === 1) {
            // Framed Floor 01 cabin-interior view looking past visitor through opening doors into Grand Reception
            this.cameraController.blendToPreset(
              { x: -11.1, y: 1.9, z: -0.92 },
              { x: -6.8, y: 1.48, z: -1.88 },
            );
          } else {
            this.cameraController.setViewMode(this.getFloorViewMode(this.currentFloor), {
              preserveAngle: false,
            });
          }
          this.assembly.updateFloorDisplay(this.currentFloor, "", "Doors Opening");
          this.statusNote = `Floor ${this.currentFloor} — Doors Opening`;
          this.onStateChange?.();
        }
        break;
      }

      case ELEVATOR_STATES.EXITING: {
        const vp = this.visitor.root.position;
        const exitedPortal =
          this.currentFloor === 1
            ? vp.x > getElevatorPose(1).portalX + 1.45
            : vp.z > ELEVATOR_CONFIG.portalZ + 1.45;
        if (exitedPortal || this.fsm.stateElapsed > 2.8) {
          this.floorSelectOpen = false;
          this.doors.setTargetOpen(false);
          this.fsm.transition(ELEVATOR_STATES.IDLE);
          this.justArrivedInCabin = false;
          this.wasInsideCabinIdle = false;
          this.assembly.updateFloorDisplay(
            this.currentFloor,
            "",
            ELEVATOR_FLOORS[this.currentFloor - 1]?.statusLabel || "",
            null,
            false,
          );
          this.statusNote = "";
          this.onStateChange?.();
        }
        break;
      }
    }
  }

  dispose() {
    this.disposed = true;
    this.mountRequestId += 1;
    this.disposeActiveUpperFloor();
  }
}
