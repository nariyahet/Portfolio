import * as THREE from "three";
import { applyCharacterArticulatedPose } from "../../office/scene/animateOfficeStaff.js";
import { getSeatById, HQ_FLOOR5_ALL_SEATS } from "../../shared/furniture/seatingSystem.js";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const damp = (cur, target, lambda, dt) => THREE.MathUtils.lerp(cur, target, 1 - Math.exp(-lambda * dt));
const lerpAngle = (a, b, t) => {
  const diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  const wrapped = diff < -Math.PI ? diff + Math.PI * 2 : diff;
  return a + wrapped * t;
};

const FLOOR_Y = 0.1;
const RECEPTION_SEAT_POS = { x: -4.94, z: -3.35 };
const RECEPTION_STAND_CLEAR = { x: -4.76, z: -3.12 };
const RECEPTION_CHAIR_APPROACH = { x: -4.74, z: -2.58 };
const RECEPTION_FACING = Math.PI / 2;
const RECEPTION_CLEAR_DESK = { x: -4.74, z: -1.3 };
const LOBBY_SPAWN = { x: 0.0, y: FLOOR_Y, z: -5.45, rotY: 0 };
const RECEPTION_STOP = { x: -2.25, z: -3.35 };
const CEO_DOOR_OUTSIDE = { x: -4.85, z: 18.53 };
const CEO_DOOR_STEP_ASIDE = { x: -4.72, z: 20.1 };
const CEO_CHAIR_ID = "off-ceo-vchair-2";

const ARRIVAL_PATH_TO_DESK = [
  { x: -1.35, z: -4.15 },
  { x: RECEPTION_STOP.x, z: RECEPTION_STOP.z },
];

const RECEPTION_STAND_TO_DOOR = [
  { x: RECEPTION_CHAIR_APPROACH.x, z: RECEPTION_CHAIR_APPROACH.z },
  { x: RECEPTION_CLEAR_DESK.x, z: RECEPTION_CLEAR_DESK.z },
  { x: -2.35, z: -1.3 },
  { x: 0.0, z: -1.3 },
  { x: 0.0, z: -0.15 },
  { x: 0.0, z: 1.45 },
  { x: -4.2, z: 1.45 },
  { x: -4.2, z: 18.53 },
  { x: CEO_DOOR_OUTSIDE.x, z: CEO_DOOR_OUTSIDE.z },
];

const VISITOR_TO_CEO_DOOR = [
  { x: 0.0, z: -1.3 },
  { x: 0.0, z: 1.45 },
  { x: -4.2, z: 1.45 },
  { x: -4.2, z: 17.65 },
];

const RECEPTION_RETURN_PATH = [
  { x: -4.2, z: 18.53 },
  { x: -4.2, z: 1.45 },
  { x: 0.0, z: 1.45 },
  { x: 0.0, z: -0.15 },
  { x: 0.0, z: -1.3 },
  { x: RECEPTION_CLEAR_DESK.x, z: RECEPTION_CLEAR_DESK.z },
  { x: RECEPTION_CHAIR_APPROACH.x, z: RECEPTION_CHAIR_APPROACH.z },
  { x: RECEPTION_STAND_CLEAR.x, z: RECEPTION_STAND_CLEAR.z },
];

const ZONE_GUIDE_WALK = [
  { x: RECEPTION_CHAIR_APPROACH.x, z: RECEPTION_CHAIR_APPROACH.z },
  { x: RECEPTION_CLEAR_DESK.x, z: RECEPTION_CLEAR_DESK.z },
  { x: -2.35, z: -1.3 },
  { x: 0.0, z: -1.3 },
  { x: 0.0, z: 1.2 },
];

export class Floor5ArrivalController {
  constructor({
    movementController,
    cameraController,
    visitor,
    onWalkFloor5Zone,
    onStateChange,
  }) {
    this.movementController = movementController;
    this.cameraController = cameraController;
    this.visitor = visitor;
    this.onWalkFloor5Zone = onWalkFloor5Zone;
    this.onStateChange = onStateChange;

    this.receptionist = null;
    this.phase = "IDLE"; // IDLE | WALKING_TO_RECEPTION | AT_RECEPTION | ESCORT_STANDING | ESCORT_GUIDING | ESCORT_KNOCKING | ENTERING_BOSS | AT_BOSS
    this.recPhase = "AT_DESK"; // AT_DESK | OUT_STANDING | WALKING_TO_BOSS | KNOCKING | STEP_ASIDE | GESTURING_ZONE | RETURNING | TURNING_TO_SIT | SITTING
    this.recQueue = [];
    this.recWalkSpeed = 1.95;
    this.recCurrentSpeed = 0;
    this.recStateTimer = 0;

    this.popup = null; // null | "reception" | "boss"
    this.bossMeetingView = "menu"; // menu | company | services | projects | enquiry | complete
    this.bossEnquiryMode = "project"; // idea | project
    this.bossProjectIndex = 0;
    this.pendingExitWalk = false;
    this.phaseTimer = 0;
    this.escortTargetLabel = "";
    this.hasTriggeredBossInCurrentVisit = false;
    this.wasOutsideBoss = true;
    this.bossFeedbackSent = false;
    this.bossLastMessage = "";

    this.tempVec = new THREE.Vector3();
    this.ceoSeat = getSeatById(HQ_FLOOR5_ALL_SEATS, CEO_CHAIR_ID) || null;
  }

  setReceptionist(humanRig) {
    this.receptionist = humanRig || null;
    if (this.receptionist) {
      if (this.receptionist.sitBlend === undefined) this.receptionist.sitBlend = 1;
      if (this.receptionist.walkWeight === undefined) this.receptionist.walkWeight = 0;
      if (this.receptionist.walkPhase === undefined) this.receptionist.walkPhase = 0;
      if (this.receptionist.greetWeight === undefined) this.receptionist.greetWeight = 0;
      if (this.receptionist.waveWeight === undefined) this.receptionist.waveWeight = 0;
      if (this.receptionist.idlePhase === undefined) this.receptionist.idlePhase = 0.4;
    }
  }

  reset({ restoreInBoss = false } = {}) {
    this.phase = "IDLE";
    this.popup = null;
    this.bossMeetingView = "menu";
    this.bossEnquiryMode = "project";
    this.bossProjectIndex = 0;
    this.pendingExitWalk = false;
    this.phaseTimer = 0;
    this.escortTargetLabel = "";
    this.bossFeedbackSent = false;
    this.bossLastMessage = "";
    this.hasTriggeredBossInCurrentVisit = Boolean(restoreInBoss);
    this.wasOutsideBoss = !restoreInBoss;
    this.cameraController?.clearCinematicGoal?.();
    this.resetReceptionistImmediate();
    this.emit();
  }

  resetReceptionistImmediate() {
    this.recPhase = "AT_DESK";
    this.recQueue = [];
    this.recCurrentSpeed = 0;
    this.recStateTimer = 0;
    const rec = this.receptionist;
    if (!rec?.root) return;
    const floorY = rec.floorY ?? FLOOR_Y;
    rec.root.position.set(RECEPTION_SEAT_POS.x, floorY, RECEPTION_SEAT_POS.z);
    rec.root.rotation.y = RECEPTION_FACING;
    rec.sitBlend = 1;
    rec.walkWeight = 0;
    rec.greetWeight = 0;
    rec.waveWeight = 0;
    if (rec.bodyPivot) {
      rec.bodyPivot.position.y = rec.seatedY ?? 0.545;
    }
  }

  isVisitorGreeting() {
    if (this.phase === "AT_RECEPTION") return true;
    if (this.phase === "WALKING_TO_RECEPTION" && this.phaseTimer > 0.25 && !this.movementController.autoWalkTarget) {
      return true;
    }
    if (this.phase === "AT_BOSS" && this.popup === "boss" && this.bossMeetingView === "menu") return true;
    return false;
  }

  isReceptionistExternallyControlled() {
    return (
      this.recPhase !== "AT_DESK" ||
      this.phase !== "IDLE" ||
      this.popup === "reception"
    );
  }

  getReceptionistDoorActor() {
    const rec = this.receptionist;
    if (!rec?.root) return null;
    if (this.recPhase === "AT_DESK" || this.recPhase === "SITTING") return null;
    return {
      x: rec.root.position.x,
      z: rec.root.position.z,
      autoOpen: true,
      world: true,
    };
  }

  isReceptionistNearLobbyPortal() {
    const rec = this.receptionist;
    if (!rec?.root || this.recPhase === "AT_DESK" || this.recPhase === "SITTING") return false;
    const p = rec.root.position;
    return Math.abs(p.x) < 2.35 && p.z > -2.55 && p.z < 2.25;
  }

  startFreshArrival({ repositionVisitor = false } = {}) {
    this.pendingExitWalk = false;
    if (repositionVisitor && this.visitor) {
      if (this.movementController.cancelSitIfNeeded) {
        this.movementController.cancelSitIfNeeded();
      } else if (this.movementController.isSeatedOrSitting()) {
        this.movementController.standUp();
      }
      this.movementController.clearAutoWalk();
      this.visitor.position.set(LOBBY_SPAWN.x, LOBBY_SPAWN.y, LOBBY_SPAWN.z);
      this.visitor.rotation.y = LOBBY_SPAWN.rotY;
      this.cameraController?.restoreCameraAngles?.({
        viewMode: "upper_landing",
        theta: 0.34,
        phi: 1.25,
        radius: 5.2,
      });
    }

    this.resetReceptionistImmediate();
    this.phase = "WALKING_TO_RECEPTION";
    this.popup = null;
    this.phaseTimer = 0;
    this.escortTargetLabel = "Reception Desk";
    this.hasTriggeredBossInCurrentVisit = false;
    this.wasOutsideBoss = true;

    this.movementController.walkPath(ARRIVAL_PATH_TO_DESK, {
      speed: 1.9,
      faceTarget: { x: RECEPTION_SEAT_POS.x, z: RECEPTION_SEAT_POS.z },
    });
    this.emit();
  }

  applyReceptionCameraFraming() {
    this.cameraController?.setCinematicGoal?.({
      theta: 1.46,
      phi: 1.24,
      radius: 4.55,
      targetOffset: { x: -0.58, y: 0.06, z: 0 },
      rate: 2.6,
    });
  }

  applyBossMeetingCameraFraming() {
    this.cameraController?.setCinematicGoal?.({
      theta: 2.08,
      phi: 1.18,
      radius: 3.25,
      targetOffset: { x: -0.45, y: 0.04, z: 0.35 },
      rate: 2.4,
    });
  }

  openReceptionPopup() {
    if (this.movementController.isSeatedOrSitting()) {
      this.movementController.standUp();
    }
    this.movementController.clearAutoWalk();
    if (this.recPhase === "RETURNING" || this.recPhase === "SITTING") {
      this.resetReceptionistImmediate();
    }
    this.phase = "AT_RECEPTION";
    this.popup = "reception";
    this.phaseTimer = 0;
    this.escortTargetLabel = "";
    this.applyReceptionCameraFraming();
    this.emit();
  }

  openBossMeetingPopup(initialView = "menu") {
    this.phase = "AT_BOSS";
    this.popup = "boss";
    this.bossMeetingView = initialView || "menu";
    this.hasTriggeredBossInCurrentVisit = true;
    this.wasOutsideBoss = false;
    this.pendingExitWalk = false;
    this.applyBossMeetingCameraFraming();
    this.emit();
  }

  setBossMeetingView(view, opts = {}) {
    if (opts?.enquiryMode) {
      this.bossEnquiryMode = opts.enquiryMode;
    }
    if (typeof opts?.projectIndex === "number" && Number.isFinite(opts.projectIndex)) {
      this.bossProjectIndex = opts.projectIndex;
    }
    this.bossMeetingView = view || "menu";
    this.popup = "boss";
    this.phase = "AT_BOSS";
    this.emit();
  }

  cycleBossProject(delta, total = 1) {
    const count = Math.max(1, total);
    this.bossProjectIndex = ((this.bossProjectIndex + delta) % count + count) % count;
    this.bossMeetingView = "projects";
    this.emit();
    return this.bossProjectIndex;
  }

  exitBossMeeting() {
    this.popup = null;
    this.bossMeetingView = "menu";
    this.phase = "IDLE";
    this.cameraController?.clearCinematicGoal?.();
    if (this.movementController.isSeatedOrSitting()) {
      this.movementController.standUp();
      this.pendingExitWalk = true;
    } else {
      this.pendingExitWalk = false;
      this.movementController.walkPath(
        [
          { x: -6.85, z: 18.53 },
          { x: -4.2, z: 18.53 },
          { x: -4.2, z: 16.8 },
        ],
        { speed: 2.2 },
      );
    }
    this.emit();
  }

  dismissPopup() {
    const prev = this.popup;
    this.popup = null;
    this.cameraController?.clearCinematicGoal?.();
    if (prev === "reception" && this.phase === "AT_RECEPTION") {
      this.phase = "IDLE";
    }
    this.emit();
  }

  cancelJourney({ clearPopup = true } = {}) {
    this.cameraController?.clearCinematicGoal?.();
    const wasAuto =
      this.phase === "WALKING_TO_RECEPTION" ||
      this.phase === "ESCORT_STANDING" ||
      this.phase === "ESCORT_GUIDING" ||
      this.phase === "ESCORT_KNOCKING" ||
      this.phase === "ENTERING_BOSS";

    if (wasAuto) {
      this.movementController.clearAutoWalk();
    }
    if (this.recPhase !== "AT_DESK" && this.recPhase !== "SITTING" && this.recPhase !== "RETURNING") {
      this.beginReceptionistReturn();
    }
    if (clearPopup && this.popup === "reception") {
      this.popup = null;
    }
    if (this.phase !== "AT_BOSS") {
      this.phase = "IDLE";
    }
    this.escortTargetLabel = "";
    this.emit();
  }

  beginReceptionistReturn() {
    const rec = this.receptionist;
    if (!rec?.root) {
      this.recPhase = "AT_DESK";
      return;
    }
    const p = rec.root.position;
    if (p.z > 10.0) {
      this.recQueue = RECEPTION_RETURN_PATH.map((pt) => ({ ...pt }));
    } else if (p.z > -0.15) {
      this.recQueue = [
        ...(p.x < -1.2 ? [{ x: -4.2, z: Math.max(1.45, p.z) }, { x: -4.2, z: 1.45 }] : []),
        { x: 0.0, z: 1.45 },
        { x: 0.0, z: -0.15 },
        { x: 0.0, z: -1.3 },
        { x: RECEPTION_CLEAR_DESK.x, z: RECEPTION_CLEAR_DESK.z },
        { x: RECEPTION_CHAIR_APPROACH.x, z: RECEPTION_CHAIR_APPROACH.z },
        { x: RECEPTION_STAND_CLEAR.x, z: RECEPTION_STAND_CLEAR.z },
      ];
    } else {
      this.recQueue = [
        ...(p.x > -3.1 ? [{ x: -2.35, z: -1.3 }] : []),
        { x: RECEPTION_CLEAR_DESK.x, z: RECEPTION_CLEAR_DESK.z },
        { x: RECEPTION_CHAIR_APPROACH.x, z: RECEPTION_CHAIR_APPROACH.z },
        { x: RECEPTION_STAND_CLEAR.x, z: RECEPTION_STAND_CLEAR.z },
      ];
    }
    this.recPhase = "RETURNING";
  }

  startEscortToBoss() {
    if (!this.visitor) return;
    this.cameraController?.clearCinematicGoal?.();
    if (this.movementController.isSeatedOrSitting()) {
      this.movementController.standUp();
    }
    this.popup = null;
    this.phase = "ESCORT_STANDING";
    this.phaseTimer = 0;
    this.escortTargetLabel = "Boss Office (R3)";
    this.hasTriggeredBossInCurrentVisit = false;
    this.bossFeedbackSent = false;

    const rec = this.receptionist;
    if (
      rec?.root &&
      (this.recPhase === "AT_DESK" ||
        this.recPhase === "SITTING" ||
        this.recPhase === "TURNING_TO_SIT")
    ) {
      this.recPhase = "OUT_STANDING";
      this.recStateTimer = 0;
      this.recCurrentSpeed = 0;
    } else if (rec?.root) {
      const p = rec.root.position;
      this.recPhase = "WALKING_TO_BOSS";
      if (p.z < -0.15) {
        // Still inside Lobby: always route cleanly around desk and dead-center through the glass doors
        this.recQueue = [
          ...(p.x < -3.2 && p.z < -1.5
            ? [
                { x: RECEPTION_CHAIR_APPROACH.x, z: RECEPTION_CHAIR_APPROACH.z },
                { x: RECEPTION_CLEAR_DESK.x, z: RECEPTION_CLEAR_DESK.z },
              ]
            : []),
          { x: 0.0, z: -1.3 },
          { x: 0.0, z: -0.15 },
          { x: 0.0, z: 1.45 },
          { x: -4.2, z: 1.45 },
          { x: -4.2, z: 18.53 },
          { x: CEO_DOOR_OUTSIDE.x, z: CEO_DOOR_OUTSIDE.z },
        ];
      } else {
        this.recQueue = [
          ...(p.x > -3.5 ? [{ x: -4.2, z: Math.max(1.45, p.z) }] : []),
          { x: -4.2, z: 18.53 },
          { x: CEO_DOOR_OUTSIDE.x, z: CEO_DOOR_OUTSIDE.z },
        ];
      }
    }

    this._queuedVisitorToBoss = true;
    this.emit();
  }

  startEscortToZone(zoneId, label) {
    this.popup = null;
    this.phase = "IDLE";
    this.escortTargetLabel = label || zoneId;
    if (this.receptionist?.root) {
      if (this.recPhase === "AT_DESK" || this.recPhase === "SITTING") {
        this.recPhase = "OUT_STANDING";
        this.recStateTimer = 0;
        this.recQueue = ZONE_GUIDE_WALK.map((pt) => ({ ...pt }));
        this._pendingZoneGuide = true;
      } else {
        this.recPhase = "GESTURING_ZONE";
        this.recStateTimer = 0;
      }
    }
    this.onWalkFloor5Zone?.(zoneId);
    this.emit();
  }

  markBossFeedbackSent(message) {
    this.bossFeedbackSent = true;
    this.bossLastMessage = String(message || "").trim();
    this.emit();
  }

  handleManualMovementInput() {
    this.pendingExitWalk = false;
    if (
      this.phase === "WALKING_TO_RECEPTION" ||
      this.phase === "ESCORT_STANDING" ||
      this.phase === "ESCORT_GUIDING" ||
      this.phase === "ESCORT_KNOCKING" ||
      this.phase === "ENTERING_BOSS"
    ) {
      this.cancelJourney({ clearPopup: true });
      return true;
    }
    if (this.popup === "reception") {
      const vp = this.visitor?.position;
      if (vp && Math.hypot(vp.x - RECEPTION_SEAT_POS.x, vp.z - RECEPTION_SEAT_POS.z) > 4.9) {
        this.popup = null;
        this.phase = "IDLE";
        this.emit();
      }
    }
    return false;
  }

  enterBossSeatSequence() {
    this.phase = "ENTERING_BOSS";
    this.phaseTimer = 0;
    const seat = this.ceoSeat;
    if (seat?.approachPos) {
      this.movementController.walkPath(
        [
          { x: -6.85, z: 18.53 },
          { x: seat.approachPos.x, z: seat.approachPos.z },
        ],
        { speed: 1.9, faceTarget: { x: -10.28, z: 21.13 } }
      );
    } else {
      this.movementController.walkPath(
        [
          { x: -6.85, z: 18.53 },
          { x: -7.66, z: 20.28 },
        ],
        { speed: 1.9, faceTarget: { x: -10.28, z: 21.13 } }
      );
    }
    this.emit();
  }

  update(elapsed, dt, reducedMotion = false) {
    const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
    const vp = this.visitor?.position;
    this.phaseTimer += safeDt;

    // 1. Visitor phase progression
    if (vp) {
      if (this.pendingExitWalk) {
        const sitState = this.movementController.getSitState?.();
        if (!sitState || sitState.phase === "NONE") {
          this.pendingExitWalk = false;
          this.movementController.walkPath(
            [
              { x: -6.85, z: 18.53 },
              { x: -4.2, z: 18.53 },
              { x: -4.2, z: 16.8 },
            ],
            { speed: 2.2 },
          );
        }
      }
      if (this.phase === "WALKING_TO_RECEPTION") {
        const distToStop = Math.hypot(vp.x - RECEPTION_STOP.x, vp.z - RECEPTION_STOP.z);
        if (!this.movementController.autoWalkTarget && distToStop < 0.55) {
          this.phase = "AT_RECEPTION";
          this.popup = "reception";
          this.phaseTimer = 0;
          this.escortTargetLabel = "";
          this.applyReceptionCameraFraming();
          this.emit();
        }
      } else if (this.phase === "ESCORT_STANDING") {
        // Hold visitor briefly while Receptionist stands smoothly from chair, clears desk & leads toward doorway
        const recPos = this.receptionist?.root?.position;
        const recClearedCounter =
          this.recPhase === "WALKING_TO_BOSS" && recPos && recPos.x > -1.35;
        if (recClearedCounter || this.phaseTimer > 2.35) {
          this.phase = "ESCORT_GUIDING";
          this.phaseTimer = 0;
          if (this._queuedVisitorToBoss) {
            this._queuedVisitorToBoss = false;
            if (vp.z < -0.15) {
              this.movementController.walkPath(VISITOR_TO_CEO_DOOR, {
                speed: 2.0,
                faceTarget: { x: -10.28, z: 21.13 },
              });
            } else {
              this.movementController.walkPath(
                [
                  { x: -4.2, z: Math.min(16.8, Math.max(1.45, vp.z)) },
                  { x: -4.2, z: 17.65 },
                ],
                { speed: 2.0, faceTarget: { x: -10.28, z: 21.13 } }
              );
            }
          }
          this.emit();
        }
      } else if (this.phase === "ESCORT_GUIDING") {
        // If visitor reaches corridor outside CEO door after Receptionist already started knocking/stepping aside
        if (this.recPhase === "STEP_ASIDE") {
          this.enterBossSeatSequence();
        }
      } else if (this.phase === "ESCORT_KNOCKING") {
        if (this.recPhase === "STEP_ASIDE" || this.phaseTimer > 0.88) {
          this.enterBossSeatSequence();
        }
      } else if (this.phase === "ENTERING_BOSS") {
        const sitState = this.movementController.getSitState?.();
        const approachPos = this.ceoSeat?.approachPos || { x: -7.66, z: 20.28 };
        const distToApproach = Math.hypot(vp.x - approachPos.x, vp.z - approachPos.z);
        const readyToSit =
          this.ceoSeat &&
          (distToApproach < 0.45 ||
            (this.phaseTimer > 1.6 && !this.movementController.autoWalkTarget && vp.x <= -6.2)) &&
          !this.movementController.isSeatedOrSitting();

        if (readyToSit) {
          this.movementController.startSit(this.ceoSeat);
        }
        if (sitState?.seated || (this.phaseTimer > 6.5 && vp.x <= -6.6 && vp.z >= 18.6)) {
          this.phase = "AT_BOSS";
          this.popup = "boss";
          this.bossMeetingView = "menu";
          this.hasTriggeredBossInCurrentVisit = true;
          this.wasOutsideBoss = false;
          this.escortTargetLabel = "";
          if (this.recPhase === "STEP_ASIDE") {
            this.beginReceptionistReturn();
          }
          this.applyBossMeetingCameraFraming();
          this.emit();
        }
      }

      // Auto-dismiss Reception popup if player walked far away manually
      if (this.popup === "reception") {
        const distRec = Math.hypot(vp.x - RECEPTION_SEAT_POS.x, vp.z - RECEPTION_SEAT_POS.z);
        if (distRec > 6.2) {
          this.popup = null;
          if (this.phase === "AT_RECEPTION") this.phase = "IDLE";
          this.emit();
        }
      }

      // Once-per-visit Boss Office greeting trigger when manually entering Boss R3 room
      const insideBossInteractionArea =
        vp.x <= -6.35 && vp.x >= -11.6 && vp.z >= 18.2 && vp.z <= 23.6;
      const outsideBossRoom = vp.x > -5.55 || vp.z < 16.9;

      if (outsideBossRoom) {
        this.wasOutsideBoss = true;
        this.hasTriggeredBossInCurrentVisit = false;
        if (this.popup === "boss") {
          this.popup = null;
          if (this.phase === "AT_BOSS") this.phase = "IDLE";
          this.emit();
        }
      } else if (
        insideBossInteractionArea &&
        !this.hasTriggeredBossInCurrentVisit &&
        this.wasOutsideBoss &&
        this.phase !== "ENTERING_BOSS" &&
        this.phase !== "ESCORT_GUIDING" &&
        this.phase !== "ESCORT_KNOCKING" &&
        this.phase !== "ESCORT_STANDING"
      ) {
        this.hasTriggeredBossInCurrentVisit = true;
        this.wasOutsideBoss = false;
        this.phase = "AT_BOSS";
        this.popup = "boss";
        this.bossMeetingView = "menu";
        this.emit();
      }
    }

    // 2. Receptionist AI & articulated animation
    this.updateReceptionist(elapsed, safeDt, reducedMotion);
  }

  updateReceptionist(elapsed, dt, reducedMotion) {
    const rec = this.receptionist;
    if (!rec?.root) return;

    const vp = this.visitor?.position;
    // Root Y ALWAYS sits on the true floor surface (0.10); bodyPivot.position.y handles standing vs seated height
    const floorY = rec.floorY ?? FLOOR_Y;

    if (this.recPhase === "AT_DESK") {
      this.recCurrentSpeed = 0;
      rec.sitBlend = damp(rec.sitBlend ?? 1, 1, 10, dt);
      rec.walkWeight = damp(rec.walkWeight ?? 0, 0, 12, dt);
      rec.waveWeight = damp(rec.waveWeight ?? 0, 0, 8, dt);
      rec.root.position.set(RECEPTION_SEAT_POS.x, floorY, RECEPTION_SEAT_POS.z);

      let greet = 0;
      if (vp) {
        const dist = Math.hypot(vp.x - RECEPTION_SEAT_POS.x, vp.z - RECEPTION_SEAT_POS.z);
        if (dist < 4.6 || this.phase === "AT_RECEPTION") {
          greet = 1;
        }
      }
      rec.root.rotation.y = lerpAngle(rec.root.rotation.y, RECEPTION_FACING, 1 - Math.exp(-8 * dt));
      rec.greetWeight = damp(rec.greetWeight ?? 0, greet, 7, dt);
      if (this.phase === "AT_RECEPTION" || greet > 0.25) {
        rec.waveWeight = damp(rec.waveWeight ?? 0, greet * 0.72, 6, dt);
      }
      applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion, {
        lookTargetPos: greet > 0.1 && vp ? vp : null,
      });
      return;
    }

    if (this.recPhase === "OUT_STANDING") {
      this.recStateTimer += dt;
      this.recCurrentSpeed = 0;
      rec.sitBlend = damp(rec.sitBlend ?? 1, 0, 8.5, dt);
      rec.walkWeight = damp(rec.walkWeight ?? 0, 0, 10, dt);
      rec.greetWeight = damp(rec.greetWeight ?? 0, 0, 8, dt);
      rec.waveWeight = damp(rec.waveWeight ?? 0, 0, 8, dt);
      const standProgress = 1 - clamp(rec.sitBlend, 0, 1);
      rec.root.position.x = THREE.MathUtils.lerp(RECEPTION_SEAT_POS.x, RECEPTION_STAND_CLEAR.x, standProgress);
      rec.root.position.y = floorY;
      rec.root.position.z = THREE.MathUtils.lerp(RECEPTION_SEAT_POS.z, RECEPTION_STAND_CLEAR.z, standProgress);
      rec.root.rotation.y = lerpAngle(rec.root.rotation.y, 0.35, 1 - Math.exp(-7 * dt));
      applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion);

      if (rec.sitBlend < 0.1 || this.recStateTimer > 0.56) {
        rec.sitBlend = 0;
        rec.root.position.set(RECEPTION_STAND_CLEAR.x, floorY, RECEPTION_STAND_CLEAR.z);
        if (this._pendingZoneGuide) {
          this._pendingZoneGuide = false;
          this.recPhase = "GESTURING_ZONE";
          this.recStateTimer = 0;
        } else {
          this.recPhase = "WALKING_TO_BOSS";
          this.recQueue = RECEPTION_STAND_TO_DOOR.map((pt) => ({ ...pt }));
        }
      }
      return;
    }

    if (this.recPhase === "WALKING_TO_BOSS" || this.recPhase === "RETURNING" || this.recPhase === "GESTURING_ZONE") {
      rec.sitBlend = damp(rec.sitBlend ?? 0, 0, 12, dt);
      rec.root.position.y = floorY;
      rec.greetWeight = damp(rec.greetWeight ?? 0, 0, 10, dt);
      rec.waveWeight = damp(rec.waveWeight ?? 0, 0, 10, dt);

      const target = this.recQueue[0];
      if (!target) {
        this.recCurrentSpeed = damp(this.recCurrentSpeed, 0, 12, dt);
        if (this.recPhase === "WALKING_TO_BOSS") {
          this.recPhase = "KNOCKING";
          this.recStateTimer = 0;
          this.phase = "ESCORT_KNOCKING";
          this.phaseTimer = 0;
        } else if (this.recPhase === "GESTURING_ZONE") {
          this.recStateTimer += dt;
          rec.walkWeight = damp(rec.walkWeight ?? 0, 0, 10, dt);
          rec.greetWeight = damp(rec.greetWeight ?? 0, 1, 7, dt);
          rec.waveWeight = damp(rec.waveWeight ?? 0, 0.8, 7, dt);
          if (vp) {
            const lookBack = Math.atan2(vp.x - rec.root.position.x, vp.z - rec.root.position.z);
            rec.root.rotation.y = lerpAngle(rec.root.rotation.y, lookBack, 1 - Math.exp(-7 * dt));
          }
          applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion, {
            lookTargetPos: vp || null,
          });
          if (this.recStateTimer > 1.7) {
            this.beginReceptionistReturn();
          }
          return;
        } else {
          this.recPhase = "TURNING_TO_SIT";
          this.recStateTimer = 0;
        }
        applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion);
        return;
      }

      const dx = target.x - rec.root.position.x;
      const dz = target.z - rec.root.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.14) {
        this.recQueue.shift();
        applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion);
        return;
      }

      // Pace Receptionist cleanly ~1.8-2.8m ahead of visitor with smooth acceleration & approach easing
      let desiredSpeed = this.recPhase === "RETURNING" ? 1.92 : 2.28;
      if (this.recPhase === "WALKING_TO_BOSS" && vp && rec.root.position.z > 0.2) {
        const distToClient = Math.hypot(vp.x - rec.root.position.x, vp.z - rec.root.position.z);
        if (distToClient < 1.55) {
          desiredSpeed = 2.65;
        } else if (distToClient > 5.0) {
          desiredSpeed = 0.85;
        } else if (distToClient > 3.5) {
          desiredSpeed = 1.45;
        }
      }
      const isFinalLeg = this.recQueue.length === 1;
      if (isFinalLeg && dist < 0.85) {
        desiredSpeed *= Math.max(0.35, dist / 0.85);
      }

      this.recCurrentSpeed = reducedMotion
        ? desiredSpeed
        : damp(this.recCurrentSpeed, desiredSpeed, 8.5, dt);
      const step = Math.min(dist, Math.max(0.35, this.recCurrentSpeed) * dt);
      rec.root.position.x += (dx / dist) * step;
      rec.root.position.z += (dz / dist) * step;
      const moveAngle = Math.atan2(dx, dz);
      rec.root.rotation.y = lerpAngle(rec.root.rotation.y, moveAngle, 1 - Math.exp(-11 * dt));

      const walkFactor = clamp(this.recCurrentSpeed / 1.75, 0.25, 1);
      rec.walkWeight = damp(rec.walkWeight ?? 0, walkFactor, 10, dt);
      rec.walkPhase = (rec.walkPhase || 0) + step * 4.25;
      applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion);
      return;
    }

    if (this.recPhase === "KNOCKING") {
      this.recStateTimer += dt;
      this.recCurrentSpeed = 0;
      rec.sitBlend = 0;
      rec.walkWeight = damp(rec.walkWeight ?? 0, 0, 12, dt);
      rec.root.position.x = damp(rec.root.position.x, CEO_DOOR_OUTSIDE.x, 10, dt);
      rec.root.position.y = floorY;
      rec.root.position.z = damp(rec.root.position.z, CEO_DOOR_OUTSIDE.z, 10, dt);
      // Face the glass door (-X) and raise right arm to knock twice
      rec.root.rotation.y = lerpAngle(rec.root.rotation.y, -Math.PI / 2, 1 - Math.exp(-12 * dt));
      rec.greetWeight = damp(rec.greetWeight ?? 0, 1, 12, dt);
      rec.waveWeight = 1;
      applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion);

      if (this.recStateTimer >= 0.78) {
        this.recPhase = "STEP_ASIDE";
        this.recStateTimer = 0;
        this.recQueue = [{ x: CEO_DOOR_STEP_ASIDE.x, z: CEO_DOOR_STEP_ASIDE.z }];
      }
      return;
    }

    if (this.recPhase === "STEP_ASIDE") {
      this.recStateTimer += dt;
      rec.root.position.y = floorY;
      const target = this.recQueue[0];
      if (target) {
        const dx = target.x - rec.root.position.x;
        const dz = target.z - rec.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.1) {
          this.recCurrentSpeed = damp(this.recCurrentSpeed, 1.85, 9, dt);
          const step = Math.min(dist, Math.max(0.35, this.recCurrentSpeed) * dt);
          rec.root.position.x += (dx / dist) * step;
          rec.root.position.z += (dz / dist) * step;
          rec.walkWeight = damp(rec.walkWeight ?? 0, 0.9, 10, dt);
          rec.walkPhase = (rec.walkPhase || 0) + step * 4.25;
          rec.root.rotation.y = lerpAngle(rec.root.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-10 * dt));
        } else {
          this.recQueue.shift();
          this.recCurrentSpeed = 0;
        }
      } else {
        this.recCurrentSpeed = 0;
        rec.walkWeight = damp(rec.walkWeight ?? 0, 0, 10, dt);
        rec.greetWeight = damp(rec.greetWeight ?? 0, 1, 8, dt);
        rec.waveWeight = damp(rec.waveWeight ?? 0, 0.45, 7, dt);
        if (vp) {
          const faceVisitor = Math.atan2(vp.x - rec.root.position.x, vp.z - rec.root.position.z);
          rec.root.rotation.y = lerpAngle(rec.root.rotation.y, faceVisitor, 1 - Math.exp(-8 * dt));
        }
      }
      applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion, {
        lookTargetPos: !target && vp ? vp : null,
      });

      if ((vp && vp.x <= -6.1) || this.recStateTimer > 5.0) {
        this.beginReceptionistReturn();
      }
      return;
    }

    if (this.recPhase === "TURNING_TO_SIT") {
      this.recStateTimer += dt;
      this.recCurrentSpeed = 0;
      rec.walkWeight = damp(rec.walkWeight ?? 0, 0, 12, dt);
      rec.greetWeight = damp(rec.greetWeight ?? 0, 0, 10, dt);
      rec.waveWeight = damp(rec.waveWeight ?? 0, 0, 10, dt);
      rec.sitBlend = damp(rec.sitBlend ?? 0, 0, 12, dt);
      rec.root.position.x = damp(rec.root.position.x, RECEPTION_STAND_CLEAR.x, 10, dt);
      rec.root.position.y = floorY;
      rec.root.position.z = damp(rec.root.position.z, RECEPTION_STAND_CLEAR.z, 10, dt);
      rec.root.rotation.y = lerpAngle(rec.root.rotation.y, RECEPTION_FACING, 1 - Math.exp(-10 * dt));
      applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion);

      let yawDiff = RECEPTION_FACING - rec.root.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      if (Math.abs(yawDiff) < 0.14 || this.recStateTimer > 0.42) {
        this.recPhase = "SITTING";
        this.recStateTimer = 0;
      }
      return;
    }

    if (this.recPhase === "SITTING") {
      this.recStateTimer += dt;
      this.recCurrentSpeed = 0;
      rec.walkWeight = damp(rec.walkWeight ?? 0, 0, 12, dt);
      rec.greetWeight = damp(rec.greetWeight ?? 0, 0, 10, dt);
      rec.waveWeight = damp(rec.waveWeight ?? 0, 0, 10, dt);
      rec.root.rotation.y = lerpAngle(rec.root.rotation.y, RECEPTION_FACING, 1 - Math.exp(-10 * dt));
      rec.sitBlend = damp(rec.sitBlend ?? 0, 1, 8.5, dt);
      const sitProgress = clamp(rec.sitBlend, 0, 1);
      rec.root.position.x = THREE.MathUtils.lerp(RECEPTION_STAND_CLEAR.x, RECEPTION_SEAT_POS.x, sitProgress);
      rec.root.position.y = floorY;
      rec.root.position.z = THREE.MathUtils.lerp(RECEPTION_STAND_CLEAR.z, RECEPTION_SEAT_POS.z, sitProgress);
      applyCharacterArticulatedPose(rec, elapsed, dt, reducedMotion);

      if (rec.sitBlend > 0.96 || this.recStateTimer > 0.72) {
        rec.sitBlend = 1;
        rec.root.position.set(RECEPTION_SEAT_POS.x, floorY, RECEPTION_SEAT_POS.z);
        rec.root.rotation.y = RECEPTION_FACING;
        this.recPhase = "AT_DESK";
      }
    }
  }

  computePopupAnchors(camera, width, height) {
    if (!camera || !width || !height || !this.receptionist?.root) {
      return { receptionAnchor: null };
    }
    if (this.popup !== "reception") {
      return { receptionAnchor: null };
    }
    const p = this.receptionist.root.position;
    // Project Receptionist's seated head/upper shoulder so desktop bubble docks beside her right shoulder cleanly below top HUD bar
    this.tempVec.set(p.x + 0.15, p.y + 1.32, p.z - 0.15);
    this.tempVec.project(camera);
    if (this.tempVec.z < -1 || this.tempVec.z > 1) {
      return { receptionAnchor: null };
    }
    const sx = (this.tempVec.x * 0.5 + 0.5) * width;
    const sy = (-this.tempVec.y * 0.5 + 0.5) * height;
    const clampedX = Math.round(clamp(sx + 255, 200, Math.max(200, width - 196)));
    const maxTop = Math.max(78, height - 370);
    const clampedTop = Math.round(clamp(sy - 110, 78, maxTop));
    const tailTop = Math.round(clamp(sy - clampedTop - 8, 28, 240));
    return {
      receptionAnchor: { x: clampedX, y: clampedTop, tailTop },
    };
  }

  getSnapshot() {
    return {
      phase: this.phase,
      recPhase: this.recPhase,
      popup: this.popup,
      bossMeetingView: this.bossMeetingView,
      bossEnquiryMode: this.bossEnquiryMode,
      bossProjectIndex: this.bossProjectIndex,
      escortTargetLabel: this.escortTargetLabel,
      bossFeedbackSent: this.bossFeedbackSent,
      bossLastMessage: this.bossLastMessage,
    };
  }

  emit() {
    this.onStateChange?.(this.getSnapshot());
  }
}
