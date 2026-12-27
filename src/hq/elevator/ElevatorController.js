import { ELEVATOR_CONFIG, ELEVATOR_FLOORS } from "./elevatorConfig";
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
    return (
      Math.abs(vp.x) < 2.9 &&
      vp.z >= ELEVATOR_CONFIG.portalZ + 0.15 &&
      vp.z <= -3.4
    );
  }

  isVisitorInsideCabin() {
    const vp = this.visitor.root.position;
    const b = ELEVATOR_CONFIG.cabinBounds;
    return (
      vp.x >= b.minX &&
      vp.x <= b.maxX &&
      vp.z >= b.minZ &&
      vp.z <= b.maxZ
    );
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
      this.fsm.state = ELEVATOR_STATES.SELECTING;
      this.floorSelectOpen = true;
      this.cameraController.setViewMode("elevator");
      this.statusNote = `Inside Cabin · Floor ${this.currentFloor}`;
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
    this.assembly.updateFloorDisplay(this.currentFloor, dir, `Target: FL 0${target}`.replace("010", "10"));
    this.onStateChange?.();
    return true;
  }

  /**
   * Returns visitor safely back to Floor 1 Grand Reception from any upper floor.
   */
  returnToFloor1() {
    if (this.fsm.isBusy()) return false;
    if (this.currentFloor === 1 && this.fsm.state === ELEVATOR_STATES.IDLE) {
      this.movementController.walkToPoint(0, -4.6);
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
        this.fsm.transition(ELEVATOR_STATES.EXITING);
        this.movementController.walkToPoint(
          ELEVATOR_CONFIG.outsideBoardPos.x,
          ELEVATOR_CONFIG.outsideBoardPos.z,
        );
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

  swapStageToFloor(floorNumber) {
    this.mountRequestId += 1;
    const reqId = this.mountRequestId;

    this.disposeActiveUpperFloor();

    if (floorNumber === 1) {
      this.isMountingFloor = false;
      if (this.lobbyGroup) {
        this.lobbyGroup.visible = true;
      }
      if (this.exteriorGroup) {
        this.exteriorGroup.visible = true;
      }
      this.assembly.landingGroup.visible = false;
      this.collisionSystem?.setActiveFloor(1);
      this.onFloorMounted?.(1, null);
      return;
    }

    if (floorNumber === 5) {
      this.isMountingFloor = false;
      if (this.lobbyGroup) {
        this.lobbyGroup.visible = false;
      }
      if (this.exteriorGroup) {
        this.exteriorGroup.visible = false;
      }
      this.assembly.landingGroup.visible = true;
      this.assembly.updateLandingPlacard(5);
      this.collisionSystem?.setActiveFloor(5);
      this.onFloorMounted?.(5, null);
      return;
    }

    if (this.lobbyGroup) {
      this.lobbyGroup.visible = false;
    }
    if (this.exteriorGroup) {
      this.exteriorGroup.visible = false;
    }
    this.assembly.landingGroup.visible = false;
    this.collisionSystem?.setActiveFloor(floorNumber);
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
      .catch(() => {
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
      this.doors.setTargetOpen(true);
      this.swapStageToFloor(this.currentFloor);
      this.visitor.root.position.set(
        ELEVATOR_CONFIG.outsideBoardPos.x,
        0.08,
        ELEVATOR_CONFIG.outsideBoardPos.z,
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
        break;
      }

      case ELEVATOR_STATES.OPENING: {
        if (this.doors.isFullyOpen()) {
          if (this.fsm.openingMode === "board") {
            this.fsm.transition(ELEVATOR_STATES.BOARDING);
            this.movementController.walkToPoint(
              ELEVATOR_CONFIG.cabinCenter.x,
              ELEVATOR_CONFIG.cabinCenter.z,
            );
            this.cameraController.setViewMode("elevator");
            this.statusNote = "Entering elevator cabin...";
            this.onStateChange?.();
          } else {
            this.fsm.transition(ELEVATOR_STATES.EXITING);
            this.movementController.walkToPoint(
              ELEVATOR_CONFIG.outsideBoardPos.x,
              ELEVATOR_CONFIG.outsideBoardPos.z,
            );
            this.cameraController.setViewMode(this.getFloorViewMode(this.currentFloor));
            this.statusNote = `Arrived at Floor ${this.currentFloor}`;
            this.onStateChange?.();
          }
        }
        break;
      }

      case ELEVATOR_STATES.BOARDING: {
        const vp = this.visitor.root.position;
        const distToCabin = Math.hypot(
          vp.x - ELEVATOR_CONFIG.cabinCenter.x,
          vp.z - ELEVATOR_CONFIG.cabinCenter.z,
        );
        if (distToCabin < 0.35 || this.fsm.stateElapsed > 2.4) {
          this.visitor.root.rotation.y = 0; // Face doors & control console
          this.fsm.transition(ELEVATOR_STATES.SELECTING);
          this.floorSelectOpen = true;
          this.assembly.updateFloorDisplay(this.currentFloor, "", "Select Floor 1–10");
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
        // Pin visitor safely inside cabin while closing doors
        const vp = this.visitor.root.position;
        vp.x = Math.max(ELEVATOR_CONFIG.cabinBounds.minX, Math.min(ELEVATOR_CONFIG.cabinBounds.maxX, vp.x));
        vp.z = Math.max(ELEVATOR_CONFIG.cabinBounds.minZ, Math.min(ELEVATOR_CONFIG.cabinBounds.maxZ, vp.z));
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
          this.assembly.updateFloorDisplay(
            nextDisplay,
            dir,
            `En Route · Floor ${this.targetFloor}`,
          );
          this.statusNote = `Passing Floor ${nextDisplay}...`;
          this.onStateChange?.();
        } else {
          this.assembly.updateFloorDisplay(
            this.displayFloor,
            dir,
            `En Route · Floor ${this.targetFloor}`,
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
          this.assembly.updateFloorDisplay(this.currentFloor, "", "Arrived");
          this.statusNote = `Arrived at Floor ${this.currentFloor}`;
          this.onStateChange?.();
        }
        break;
      }

      case ELEVATOR_STATES.ARRIVING: {
        if (this.fsm.stateElapsed >= ELEVATOR_CONFIG.arrivalPauseSeconds) {
          this.fsm.transition(ELEVATOR_STATES.OPENING, "exit");
          this.doors.setTargetOpen(true);
          this.assembly.updateFloorDisplay(this.currentFloor, "", "Doors Opening");
          this.statusNote = `Floor ${this.currentFloor} — Doors Opening`;
          this.onStateChange?.();
        }
        break;
      }

      case ELEVATOR_STATES.EXITING: {
        const vp = this.visitor.root.position;
        if (vp.z > ELEVATOR_CONFIG.portalZ + 0.85 || this.fsm.stateElapsed > 2.2) {
          this.floorSelectOpen = false;
          this.doors.setTargetOpen(false);
          this.fsm.transition(ELEVATOR_STATES.IDLE);
          this.assembly.updateFloorDisplay(this.currentFloor, "", ELEVATOR_FLOORS[this.currentFloor - 1]?.statusLabel || "");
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
