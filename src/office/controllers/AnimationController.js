import * as THREE from "three";

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function damp(current, target, speed, dt) {
  return current + (target - current) * Math.min(1, dt * speed);
}

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, alpha) {
  const diff = normalizeAngle(target - current);
  return current + diff * clamp01(alpha);
}

function getGuideDestination(zoneIndex) {
  switch (zoneIndex) {
    case 2:
      return new THREE.Vector3(-6.55, 0.16, 6.85);
    case 3:
      return new THREE.Vector3(-2.35, 0.16, -0.5);
    case 4:
      return new THREE.Vector3(5.55, 0.16, -0.9);
    case 5:
      return new THREE.Vector3(-0.1, 0.16, -12.35);
    case 6:
      return new THREE.Vector3(6.25, 0.16, -10.5);
    default:
      return new THREE.Vector3(0.25, 0.16, 8.2);
  }
}

// Connected obstacle-free portal graph down Dual Corridors (West x = -4.10, East x = +3.85)
const PORTAL_NODES = [
  { id: 0, x: 0.0, y: 0.16, z: 11.2 }, // 0: ATRIUM_PORTAL
  { id: 1, x: 0.0, y: 0.16, z: 9.8 }, // 1: ATRIUM_THRESHOLD
  { id: 2, x: 0.25, y: 0.16, z: 8.4 }, // 2: FOYER_OPEN_SPINE (north of Reception Desk)
  { id: 3, x: -4.1, y: 0.16, z: 6.85 }, // 3: WEST_CORRIDOR_L1_DOOR
  { id: 4, x: -6.55, y: 0.16, z: 6.85 }, // 4: PRIVATE_OFFICE_L1
  { id: 5, x: -4.1, y: 0.16, z: 0.35 }, // 5: WEST_CORRIDOR_L2_DOOR
  { id: 6, x: -6.3, y: 0.16, z: 0.35 }, // 6: LEFT_MEETING_L2
  { id: 7, x: -2.35, y: 0.16, z: -0.5 }, // 7: CENTRAL_WORKSTATIONS_WEST
  { id: 8, x: -4.1, y: 0.16, z: -6.35 }, // 8: WEST_CORRIDOR_L3_DOOR
  { id: 9, x: -4.1, y: 0.16, z: -12.35 }, // 9: WEST_CORRIDOR_L4_DOOR
  { id: 10, x: -0.1, y: 0.16, z: -12.35 }, // 10: REAR_LOUNGE_PAVILION
  { id: 11, x: 3.85, y: 0.16, z: 8.5 }, // 11: EAST_CORRIDOR_FRONT
  { id: 12, x: 3.85, y: 0.16, z: 2.0 }, // 12: EAST_CORRIDOR_CONF_DOOR
  { id: 13, x: 5.55, y: 0.16, z: 2.0 }, // 13: CONF_ROOM_ENTRY
  { id: 14, x: 5.55, y: 0.16, z: -0.9 }, // 14: CONF_ROOM_R2_CENTER
  { id: 15, x: 3.85, y: 0.16, z: -8.4 }, // 15: EAST_CORRIDOR_CEO_DOOR
  { id: 16, x: 6.25, y: 0.16, z: -8.4 }, // 16: CEO_SUITE_ENTRY
  { id: 17, x: 6.25, y: 0.16, z: -10.5 }, // 17: CEO_SUITE_R3_CENTER
  { id: 18, x: 3.85, y: 0.16, z: -12.35 }, // 18: EAST_CORRIDOR_REAR
];

const PORTAL_ADJ = [
  [1], // 0 -> 1
  [0, 2], // 1 -> 0, 2
  [1, 3, 11], // 2 -> 1, 3, 11
  [2, 4, 5], // 3 -> 2, 4, 5
  [3], // 4 -> 3
  [3, 6, 7, 8], // 5 -> 3, 6, 7, 8
  [5], // 6 -> 5
  [5], // 7 -> 5
  [5, 9], // 8 -> 5, 9
  [8, 10], // 9 -> 8, 10
  [9, 18], // 10 -> 9, 18
  [2, 12], // 11 -> 2, 12
  [11, 13, 15], // 12 -> 11, 13, 15
  [12, 14], // 13 -> 12, 14
  [13], // 14 -> 13
  [12, 16, 18], // 15 -> 12, 16, 18
  [15, 17], // 16 -> 15, 17
  [16], // 17 -> 16
  [10, 15], // 18 -> 10, 15
];

function getRegionPortalId(pos) {
  const x = pos.x;
  const z = pos.z;
  if (z >= 10.6) return 0;
  if (z >= 9.3) return 1;

  if (x >= 5.0) {
    if (z <= -5.6) return z >= -9.6 ? 16 : 17; // CEO Suite R3
    if (z <= 3.8) return z >= 0.7 ? 13 : 14; // Main Conference R2
    return 11; // R1 Lower-Right Office wing
  }

  if (x <= -5.3) {
    if (z >= 3.8) return 4; // L1 Private Office
    if (z >= -3.1) return 6; // L2 Meeting Room
    if (z <= -9.6) return 9; // L4 Private Office
    return 8; // L3 Private Office
  }

  if (z <= -11.2) {
    if (x >= 2.2) return 18;
    if (x <= -2.6) return 9;
    return 10;
  }

  if (x <= -2.7) {
    if (z >= 3.8) return 3;
    if (z >= -3.1) return 5;
    return 8;
  }

  if (x >= 2.7) {
    if (z >= 4.2) return 11;
    if (z >= -3.5) return 12;
    return 15;
  }

  if (z >= 4.0) return 2;
  return 7;
}

function findPortalChain(startId, endId) {
  if (startId === endId) return [startId];
  const visited = new Uint8Array(PORTAL_NODES.length);
  const parent = new Int8Array(PORTAL_NODES.length).fill(-1);
  const queue = [startId];
  visited[startId] = 1;

  while (queue.length > 0) {
    const cur = queue.shift();
    const neighbors = PORTAL_ADJ[cur] || [];
    for (let i = 0; i < neighbors.length; i += 1) {
      const nxt = neighbors[i];
      if (visited[nxt]) continue;
      visited[nxt] = 1;
      parent[nxt] = cur;
      if (nxt === endId) {
        const path = [];
        let p = endId;
        while (p !== -1) {
          path.push(p);
          p = parent[p];
        }
        path.reverse();
        return path;
      }
      queue.push(nxt);
    }
  }
  return [startId, endId];
}

const RECEPTION_SEAT_POS = new THREE.Vector3(0.35, 0.16, 4.24);
const RECEPTION_LOBBY_POS = new THREE.Vector3(1.25, 0.16, 6.75);

const DESTINATION_ARRIVAL_LABELS = {
  2: "Arrived at About Me Showcase — view developer profile",
  3: "Arrived at Skills Workstations — inspect full-stack technologies",
  4: "Arrived at Executive Boardroom — view 4K presentation or inspect case study",
  5: "Arrived at Services & Lounge — view services & experience",
  6: "Arrived at Executive Office — connect or open Contact form",
};

const RECEPTION_STATUS_LABELS = {
  seated: "",
  greeting: "Receptionist is greeting you",
  standing: "Receptionist is stepping out to assist",
  approaching: "Receptionist is walking out to welcome you",
  waiting_visitor: "Receptionist is ready to guide you",
  guiding: "Receptionist is guiding you to your destination",
  arrived: "Receptionist arrived at destination",
  returning: "Receptionist is returning to reception desk",
};

/**
 * Coordinates delta-time-based procedural animations for the Visitor,
 * Security Guard, 8-step Receptionist sequence, and Office Employees.
 */
export class AnimationController {
  constructor(characters, quality, collisionSystem = null) {
    this.characters = characters;
    this.quality = quality;
    this.collisionSystem = collisionSystem;

    // Visitor pathing & manual control state
    this.visitorTargetGoal = new THREE.Vector3().copy(characters.visitor.root.position);
    this.visitorWaypoints = [];
    this.visitorFacingTarget = null;
    this.visitorManualMove = { active: false, dirX: 0, dirZ: 0, speedScale: 1 };
    this._visitorMoving = false;
    this.visitorSeatState = {
      phase: "NONE", // "NONE" | "WALK_TO_APPROACH" | "TURNING" | "SITTING" | "SEATED" | "STANDING"
      seat: null,
      blend: 0,
      timer: 0,
      startX: 0,
      startZ: 0,
      defaultSeatedY: characters.visitor.seatedY,
    };

    // Receptionist state machine
    // "seated" -> "greeting" -> "standing" -> "approaching" -> "waiting_visitor"
    //   -> "guiding" -> "arrived" -> "returning" -> "sitting" -> "seated"
    this.receptionState = "seated";
    this.receptionTimer = 0;
    this.receptionCooldown = 0;
    this.wasNearReception = false;
    this.receptionWaypoints = [];
    this.guideTargetZone = 3;
  }

  getReceptionStatus() {
    const label =
      this.receptionState === "arrived"
        ? DESTINATION_ARRIVAL_LABELS[this.guideTargetZone] ||
          RECEPTION_STATUS_LABELS.arrived
        : RECEPTION_STATUS_LABELS[this.receptionState] || "";
    return {
      state: this.receptionState,
      targetZone: this.guideTargetZone,
      label,
    };
  }

  setCollisionSystem(collisionSystem) {
    this.collisionSystem = collisionSystem;
  }

  /**
   * Builds obstacle-safe waypoints using the architectural room/portal graph
   * so neither Visitor nor Receptionist walks through glass partitions or desks.
   */
  buildSafePath(fromPos, toPos) {
    const waypoints = [];
    const startPortal = getRegionPortalId(fromPos);
    const endPortal = getRegionPortalId(toPos);

    if (startPortal !== endPortal) {
      const chain = findPortalChain(startPortal, endPortal);
      for (let i = 0; i < chain.length; i += 1) {
        const node = PORTAL_NODES[chain[i]];
        const distFromPrev =
          waypoints.length > 0
            ? Math.hypot(node.x - waypoints[waypoints.length - 1].x, node.z - waypoints[waypoints.length - 1].z)
            : Math.hypot(node.x - fromPos.x, node.z - fromPos.z);
        if (distFromPrev > 0.35) {
          waypoints.push(new THREE.Vector3(node.x, node.y, node.z));
        }
      }
    }

    waypoints.push(toPos.clone());
    return waypoints;
  }

  setManualMove(dirX, dirZ, speedScale = 1) {
    this.visitorFacingTarget = null;
    const len = Math.hypot(dirX, dirZ);
    if (len < 1e-4) {
      this.visitorManualMove.active = false;
      this.visitorManualMove.dirX = 0;
      this.visitorManualMove.dirZ = 0;
      return;
    }
    const sitPhase = this.visitorSeatState.phase;
    if (sitPhase === "SEATED" || sitPhase === "SITTING" || sitPhase === "TURNING") {
      this.standUpVisitor();
      return;
    }
    if (sitPhase === "STANDING") {
      return;
    }
    if (sitPhase === "WALK_TO_APPROACH") {
      this.visitorSeatState.phase = "NONE";
      this.visitorSeatState.seat = null;
    }
    this.visitorManualMove.active = true;
    this.visitorManualMove.dirX = dirX / len;
    this.visitorManualMove.dirZ = dirZ / len;
    this.visitorManualMove.speedScale = speedScale;
    this.visitorWaypoints.length = 0;
  }

  clearManualMove() {
    this.visitorManualMove.active = false;
  }

  isVisitorMoving() {
    return (
      this._visitorMoving ||
      this.visitorWaypoints.length > 0 ||
      this.visitorManualMove.active ||
      this.visitorSeatState.phase === "WALK_TO_APPROACH"
    );
  }

  isVisitorSeatedOrSitting() {
    const p = this.visitorSeatState.phase;
    return p === "TURNING" || p === "SITTING" || p === "SEATED";
  }

  getActiveVisitorSeat() {
    return this.visitorSeatState.seat;
  }

  startVisitorSeat(seat) {
    if (!seat) return false;
    this.visitorManualMove.active = false;
    this.visitorFacingTarget = null;
    this.visitorSeatState.seat = seat;
    this.visitorSeatState.timer = 0;
    const vPos = this.characters.visitor.root.position;
    const approachVec = new THREE.Vector3(
      seat.approachPos.x,
      seat.seatPos.y ?? 0.16,
      seat.approachPos.z,
    );
    const dist = Math.hypot(vPos.x - approachVec.x, vPos.z - approachVec.z);
    if (dist <= 0.25) {
      this.visitorWaypoints.length = 0;
      this.visitorSeatState.phase = "TURNING";
    } else {
      this.visitorWaypoints = this.buildSafePath(vPos, approachVec);
      this.visitorSeatState.phase = "WALK_TO_APPROACH";
    }
    return true;
  }

  standUpVisitor() {
    const s = this.visitorSeatState;
    if (s.phase === "NONE" || s.phase === "STANDING") return false;
    if (s.phase === "WALK_TO_APPROACH") {
      s.phase = "NONE";
      s.seat = null;
      this.visitorWaypoints.length = 0;
      return true;
    }
    const vPos = this.characters.visitor.root.position;
    s.startX = vPos.x;
    s.startZ = vPos.z;
    s.timer = 0;
    s.phase = "STANDING";
    return true;
  }

  setVisitorTarget(targetVec3, forceReset = false, facingTarget = null) {
    if (this.visitorSeatState.phase !== "NONE") {
      const seat = this.visitorSeatState.seat;
      if (seat && this.visitorSeatState.phase !== "WALK_TO_APPROACH") {
        this.characters.visitor.root.position.set(
          seat.approachPos.x,
          seat.seatPos.y ?? 0.16,
          seat.approachPos.z,
        );
      }
      this.visitorSeatState.phase = "NONE";
      this.visitorSeatState.seat = null;
      this.visitorSeatState.blend = 0;
      this.characters.visitor.sitBlend = 0;
      this.characters.visitor.seatedY = this.visitorSeatState.defaultSeatedY;
    }
    if (facingTarget) {
      this.visitorFacingTarget = facingTarget;
    }
    const goalChanged = this.visitorTargetGoal.distanceToSquared(targetVec3) > 0.04;
    if (!goalChanged && !forceReset) return;

    this.visitorManualMove.active = false;
    this.visitorTargetGoal.copy(targetVec3);
    const vPos = this.characters.visitor.root.position;
    this.visitorWaypoints = this.buildSafePath(vPos, targetVec3);
  }

  /**
   * Starts the Receptionist's guided walk to a specific office zone.
   */
  startReceptionGuidance(zoneIndex) {
    if (!this.characters.receptionist) return;
    const targetZone = zoneIndex >= 2 && zoneIndex <= 6 ? zoneIndex : 4;
    this.guideTargetZone = targetZone;
    const dest = getGuideDestination(targetZone);
    const rPos = this.characters.receptionist.root.position;

    if (this.receptionState === "seated" || this.receptionState === "sitting") {
      // Smoothly stand up first, then start guiding once upright
      this.receptionState = "standing";
      this.receptionTimer = 0;
      this.receptionWaypoints = this.buildSafePath(RECEPTION_SEAT_POS, dest, true);
      this.pendingGuideAfterStand = true;
      return;
    }

    this.pendingGuideAfterStand = false;
    this.receptionState = "guiding";
    this.receptionTimer = 0;
    this.receptionWaypoints = this.buildSafePath(rPos, dest, true);
  }

  cancelReceptionGuidance() {
    if (!this.characters.receptionist) return;
    if (
      this.receptionState === "seated" ||
      this.receptionState === "sitting" ||
      this.receptionState === "returning"
    ) {
      return;
    }
    this.pendingGuideAfterStand = false;
    this.receptionState = "returning";
    this.receptionTimer = 0;
    const rPos = this.characters.receptionist.root.position;
    this.receptionWaypoints = this.buildSafePath(rPos, RECEPTION_SEAT_POS, true);
  }

  /**
   * Moves an articulated humanoid along waypoints with acceleration/deceleration
   * and yaw alignment. Returns true when movement is currently active.
   */
  moveCharacterAlongWaypoints(char, waypoints, maxSpeed, dt, reducedMotion) {
    if (!waypoints || waypoints.length === 0) {
      char.speed = damp(char.speed, 0, 8, dt);
      char.walkWeight = damp(char.walkWeight, 0, 8, dt);
      return false;
    }

    const pos = char.root.position;
    const nextPt = waypoints[0];
    const dx = nextPt.x - pos.x;
    const dz = nextPt.z - pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.16) {
      waypoints.shift();
      if (waypoints.length === 0) {
        pos.x = nextPt.x;
        pos.z = nextPt.z;
        pos.y = nextPt.y;
        char.speed = damp(char.speed, 0, 8, dt);
        char.walkWeight = damp(char.walkWeight, 0, 8, dt);
        return false;
      }
      return this.moveCharacterAlongWaypoints(char, waypoints, maxSpeed, dt, reducedMotion);
    }

    const isFinalStop = waypoints.length === 1;
    const desiredSpeed = isFinalStop
      ? Math.min(maxSpeed, Math.max(0.55, dist * 3.0))
      : maxSpeed;

    char.speed = reducedMotion
      ? desiredSpeed * 0.9
      : damp(char.speed, desiredSpeed, 7.5, dt);

    const prevX = pos.x;
    const prevZ = pos.z;
    const step = Math.min(dist, char.speed * dt);
    pos.x += (dx / dist) * step;
    pos.z += (dz / dist) * step;
    pos.y = damp(pos.y, 0.16, 10, dt);

    if (char === this.characters.visitor && this.collisionSystem) {
      this.collisionSystem.resolveWalk(pos);
    }

    const moveDx = pos.x - prevX;
    const moveDz = pos.z - prevZ;
    const moveLen = Math.hypot(moveDx, moveDz);
    const yawDx = moveLen > 0.002 ? moveDx : dx;
    const yawDz = moveLen > 0.002 ? moveDz : dz;
    const targetYaw = Math.atan2(yawDx, yawDz);
    char.root.rotation.y = reducedMotion
      ? lerpAngle(char.root.rotation.y, targetYaw, Math.min(1, dt * 13))
      : lerpAngle(char.root.rotation.y, targetYaw, Math.min(1, dt * 10));

    char.walkWeight = damp(char.walkWeight, reducedMotion ? 0.25 : 1, 8, dt);
    char.walkPhase += dt * (2.6 + char.speed * 2.35);

    return true;
  }

  applyArticulatedPose(char, t, dt, reducedMotion, options = {}) {
    const {
      typing = false,
      executiveDesk = false,
      loungeIdle = false,
      typingSeed = 0,
      lookTargetPos = null,
    } = options;

    const sit = char.sitBlend;
    const walk = char.walkWeight * (1 - sit);
    const greet = char.greetWeight;
    const wave = char.waveWeight;

    // Height interpolation between seated and standing + walk bob / idle breath
    const baseHeight = THREE.MathUtils.lerp(char.standingY, char.seatedY, sit);
    const walkBob = reducedMotion ? 0 : Math.abs(Math.sin(char.walkPhase)) * 0.024 * walk;
    const idleBreath = reducedMotion
      ? 0
      : Math.sin(t * 2.0 + char.idlePhase) * 0.007 * (1 - walk);
    char.bodyPivot.position.y = baseHeight + walkBob + idleBreath;

    // Slight typing forward lean when seated at desk
    const targetLean = typing && sit > 0.7 ? 0.05 : 0;
    char.bodyPivot.rotation.x = damp(char.bodyPivot.rotation.x, targetLean, 7, dt);

    // Legs: horizontal thighs atop cushion edge & 90-degree vertical calves clear of seat front
    const legSwing = Math.sin(char.walkPhase) * 0.56 * walk;
    const seatedLegAngle = -1.48 * sit;
    char.leftLegPivot.rotation.x = seatedLegAngle + legSwing;
    char.rightLegPivot.rotation.x = seatedLegAngle - legSwing;

    if (char.leftKneePivot && char.rightKneePivot) {
      const leftWalkKnee = Math.max(0, -Math.sin(char.walkPhase)) * 0.48 * walk;
      const rightWalkKnee = Math.max(0, Math.sin(char.walkPhase)) * 0.48 * walk;
      const seatedKneeAngle = 1.46 * sit;
      char.leftKneePivot.rotation.x = seatedKneeAngle + leftWalkKnee;
      char.rightKneePivot.rotation.x = seatedKneeAngle + rightWalkKnee;
    }

    // Left Arm & Forearm: walk swing vs seated typing vs relaxed lap/armrest rest
    let leftArmX = -legSwing * 0.9;
    let leftArmZ = 0.04;
    let leftForearmX = -0.18 - Math.max(0, legSwing) * 0.42 * walk;
    if (sit > 0.1) {
      if (executiveDesk) {
        const execMotion = typing && !reducedMotion ? Math.sin(t * 7.8 + typingSeed) * 0.05 : 0;
        leftArmX = THREE.MathUtils.lerp(leftArmX, -0.58 + execMotion, sit);
        leftArmZ = THREE.MathUtils.lerp(leftArmZ, 0.08, sit);
        leftForearmX = THREE.MathUtils.lerp(leftForearmX, -0.78 + execMotion * 0.6, sit);
      } else if (typing && !reducedMotion) {
        leftArmX = THREE.MathUtils.lerp(
          leftArmX,
          -0.48 + Math.sin(t * 8.4 + typingSeed) * 0.09,
          sit,
        );
        leftArmZ = THREE.MathUtils.lerp(
          leftArmZ,
          0.08 + Math.cos(t * 5.2 + typingSeed) * 0.03,
          sit,
        );
        leftForearmX = THREE.MathUtils.lerp(leftForearmX, -0.76, sit);
      } else {
        leftArmX = THREE.MathUtils.lerp(leftArmX, -0.34, sit);
        leftArmZ = THREE.MathUtils.lerp(leftArmZ, 0.09, sit);
        leftForearmX = THREE.MathUtils.lerp(leftForearmX, -0.72, sit);
      }
    }

    // Right Arm & Forearm: walk swing / seated typing / friendly wave or relaxed armrest rest
    let rightArmX = legSwing * 0.9;
    let rightArmZ = -0.04;
    let rightForearmX = -0.18 - Math.max(0, -legSwing) * 0.42 * walk;
    if (sit > 0.1) {
      if (executiveDesk) {
        const execMotion = typing && !reducedMotion ? Math.sin(t * 8.5 + typingSeed + 1.2) * 0.05 : 0;
        rightArmX = THREE.MathUtils.lerp(rightArmX, -0.58 + execMotion, sit);
        rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.08, sit);
        rightForearmX = THREE.MathUtils.lerp(rightForearmX, -0.78 + execMotion * 0.6, sit);
      } else if (typing && !reducedMotion) {
        rightArmX = THREE.MathUtils.lerp(
          rightArmX,
          -0.48 + Math.sin(t * 9.3 + typingSeed + 1.4) * 0.09,
          sit,
        );
        rightArmZ = THREE.MathUtils.lerp(
          rightArmZ,
          -0.08 - Math.cos(t * 5.6 + typingSeed) * 0.03,
          sit,
        );
        rightForearmX = THREE.MathUtils.lerp(rightForearmX, -0.76, sit);
      } else {
        rightArmX = THREE.MathUtils.lerp(rightArmX, -0.34, sit);
        rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.09, sit);
        rightForearmX = THREE.MathUtils.lerp(rightForearmX, -0.72, sit);
      }
    }

    if (wave > 0.01) {
      const waveSwing = reducedMotion ? 0 : Math.sin(t * 5.4) * 0.22;
      rightArmX = THREE.MathUtils.lerp(rightArmX, -1.68 + waveSwing * 0.4, wave);
      rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.3 - waveSwing * 0.45, wave);
      rightForearmX = THREE.MathUtils.lerp(rightForearmX, -0.74 + waveSwing * 0.25, wave);
    } else if (greet > 0.01) {
      const gestureBob = reducedMotion ? 0 : Math.sin(t * 4.0) * 0.09;
      rightArmX = THREE.MathUtils.lerp(rightArmX, -0.92 + gestureBob, greet);
      rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.24, greet);
      rightForearmX = THREE.MathUtils.lerp(rightForearmX, -0.62 + gestureBob * 0.4, greet);
    }

    char.leftArmPivot.rotation.x = damp(char.leftArmPivot.rotation.x, leftArmX, 12, dt);
    char.leftArmPivot.rotation.z = damp(char.leftArmPivot.rotation.z, leftArmZ, 12, dt);
    char.rightArmPivot.rotation.x = damp(char.rightArmPivot.rotation.x, rightArmX, 12, dt);
    char.rightArmPivot.rotation.z = damp(char.rightArmPivot.rotation.z, rightArmZ, 12, dt);
    if (char.leftForearmPivot && char.rightForearmPivot) {
      char.leftForearmPivot.rotation.x = damp(char.leftForearmPivot.rotation.x, leftForearmX, 12, dt);
      char.rightForearmPivot.rotation.x = damp(char.rightForearmPivot.rotation.x, rightForearmX, 12, dt);
    }

    // Head look / scan
    let headY = 0;
    let headX = 0;
    if (lookTargetPos) {
      const dx = lookTargetPos.x - char.root.position.x;
      const dz = lookTargetPos.z - char.root.position.z;
      const worldAngle = Math.atan2(dx, dz);
      const localYaw = normalizeAngle(worldAngle - char.root.rotation.y);
      headY = THREE.MathUtils.clamp(localYaw, -0.65, 0.65);
    } else if (!reducedMotion) {
      if (typing) {
        headY = Math.sin(t * 0.65 + typingSeed) * 0.16;
        headX = 0.12 + Math.sin(t * 1.4 + typingSeed) * 0.04;
      } else if (loungeIdle) {
        headY = Math.sin(t * 0.42 + char.idlePhase) * 0.2;
        headX = Math.sin(t * 0.9 + char.idlePhase) * 0.05;
      } else {
        headY = Math.sin(t * 0.8 + char.idlePhase) * 0.14 * (1 - walk * 0.7);
      }
    }

    char.headPivot.rotation.y = damp(char.headPivot.rotation.y, headY, 7, dt);
    char.headPivot.rotation.x = damp(char.headPivot.rotation.x, headX, 7, dt);
  }

  updateVisitor(dt, t, reducedMotion, visitorTargetPos, activeZoneIndex, visitorFaceLookAt = null) {
    const visitor = this.characters.visitor;
    const seatState = this.visitorSeatState;
    let isMoving = false;

    if (seatState.phase === "WALK_TO_APPROACH" && seatState.seat) {
      visitor.seatedY = seatState.seat.seatedY;
      seatState.timer += dt;
      const walking = this.moveCharacterAlongWaypoints(
        visitor,
        this.visitorWaypoints,
        3.6,
        dt,
        reducedMotion,
      );
      isMoving = walking;
      if (!walking || seatState.timer > 1.35) {
        this.visitorWaypoints.length = 0;
        visitor.speed = 0;
        seatState.phase = "TURNING";
        seatState.timer = 0;
      }
      visitor.sitBlend = damp(visitor.sitBlend, 0, 10, dt);
    } else if (seatState.phase === "TURNING" && seatState.seat) {
      visitor.speed = 0;
      visitor.walkWeight = damp(visitor.walkWeight, 0, 10, dt);
      visitor.root.rotation.y = lerpAngle(
        visitor.root.rotation.y,
        seatState.seat.facingRotY,
        Math.min(1, dt * 11),
      );
      seatState.timer += dt;
      if (
        Math.abs(normalizeAngle(seatState.seat.facingRotY - visitor.root.rotation.y)) < 0.14 ||
        seatState.timer > 0.35
      ) {
        seatState.startX = visitor.root.position.x;
        seatState.startZ = visitor.root.position.z;
        seatState.timer = 0;
        seatState.phase = "SITTING";
      }
    } else if (seatState.phase === "SITTING" && seatState.seat) {
      visitor.speed = 0;
      visitor.walkWeight = damp(visitor.walkWeight, 0, 10, dt);
      visitor.seatedY = seatState.seat.seatedY;
      seatState.timer += dt;
      const alpha = reducedMotion ? 1 : clamp01(seatState.timer / 0.44);
      const ease = alpha * alpha * (3 - 2 * alpha);
      visitor.root.position.x = THREE.MathUtils.lerp(seatState.startX, seatState.seat.seatPos.x, ease);
      visitor.root.position.z = THREE.MathUtils.lerp(seatState.startZ, seatState.seat.seatPos.z, ease);
      visitor.root.position.y = seatState.seat.seatPos.y ?? 0.16;
      visitor.root.rotation.y = lerpAngle(
        visitor.root.rotation.y,
        seatState.seat.facingRotY,
        Math.min(1, dt * 12),
      );
      visitor.sitBlend = ease;
      if (alpha >= 1) {
        visitor.sitBlend = 1;
        seatState.phase = "SEATED";
      }
    } else if (seatState.phase === "SEATED" && seatState.seat) {
      visitor.speed = 0;
      visitor.walkWeight = 0;
      visitor.sitBlend = 1;
      visitor.seatedY = seatState.seat.seatedY;
      visitor.root.position.set(
        seatState.seat.seatPos.x,
        seatState.seat.seatPos.y ?? 0.16,
        seatState.seat.seatPos.z,
      );
      visitor.root.rotation.y = lerpAngle(
        visitor.root.rotation.y,
        seatState.seat.facingRotY,
        Math.min(1, dt * 10),
      );
    } else if (seatState.phase === "STANDING" && seatState.seat) {
      visitor.speed = 0;
      visitor.walkWeight = damp(visitor.walkWeight, 0, 10, dt);
      seatState.timer += dt;
      const alpha = reducedMotion ? 1 : clamp01(seatState.timer / 0.38);
      const ease = alpha * alpha * (3 - 2 * alpha);
      visitor.root.position.x = THREE.MathUtils.lerp(
        seatState.startX,
        seatState.seat.approachPos.x,
        ease,
      );
      visitor.root.position.z = THREE.MathUtils.lerp(
        seatState.startZ,
        seatState.seat.approachPos.z,
        ease,
      );
      visitor.root.position.y = seatState.seat.seatPos.y ?? 0.16;
      visitor.sitBlend = 1 - ease;
      if (alpha >= 1) {
        visitor.sitBlend = 0;
        visitor.seatedY = seatState.defaultSeatedY;
        seatState.phase = "NONE";
        seatState.seat = null;
      }
    } else if (this.visitorManualMove.active) {
      visitor.sitBlend = damp(visitor.sitBlend, 0, 10, dt);
      const targetSpeed = 4.2 * this.visitorManualMove.speedScale;
      visitor.speed = reducedMotion ? targetSpeed : damp(visitor.speed, targetSpeed, 10, dt);
      const pos = visitor.root.position;
      const prevX = pos.x;
      const prevZ = pos.z;
      pos.x += this.visitorManualMove.dirX * visitor.speed * dt;
      pos.z += this.visitorManualMove.dirZ * visitor.speed * dt;
      pos.y = damp(pos.y, 0.16, 10, dt);

      if (this.collisionSystem) {
        this.collisionSystem.resolveWalk(pos);
      }

      const movedX = pos.x - prevX;
      const movedZ = pos.z - prevZ;
      const movedLen = Math.hypot(movedX, movedZ);
      const yawDx = movedLen > 0.002 ? movedX : this.visitorManualMove.dirX;
      const yawDz = movedLen > 0.002 ? movedZ : this.visitorManualMove.dirZ;
      const targetYaw = Math.atan2(yawDx, yawDz);
      visitor.root.rotation.y = lerpAngle(
        visitor.root.rotation.y,
        targetYaw,
        Math.min(1, dt * (reducedMotion ? 14 : 11)),
      );
      visitor.walkWeight = damp(visitor.walkWeight, reducedMotion ? 0.25 : 1, 9, dt);
      visitor.walkPhase += dt * (2.6 + Math.max(1.2, movedLen / Math.max(0.001, dt)) * 2.2);
      this.visitorTargetGoal.copy(pos);
      isMoving = true;
    } else if (visitorTargetPos) {
      this.setVisitorTarget(visitorTargetPos, false, visitorFaceLookAt);
      isMoving = this.moveCharacterAlongWaypoints(
        visitor,
        this.visitorWaypoints,
        4.1,
        dt,
        reducedMotion,
      );
    } else {
      visitor.speed = damp(visitor.speed, 0, 10, dt);
      visitor.walkWeight = damp(visitor.walkWeight, 0, 10, dt);
    }

    this._visitorMoving = isMoving;

    // When stopped at a destination station in Zone/Tour mode, smoothly face the station or Receptionist
    const faceTarget = visitorTargetPos ? visitorFaceLookAt || this.visitorFacingTarget : null;
    if (visitorTargetPos && !isMoving && !this.visitorManualMove.active && visitor.speed < 0.15) {
      if (faceTarget) {
        const fx = Array.isArray(faceTarget) ? faceTarget[0] : faceTarget.x;
        const fz = Array.isArray(faceTarget) ? faceTarget[2] : faceTarget.z;
        const faceYaw = Math.atan2(
          fx - visitor.root.position.x,
          fz - visitor.root.position.z,
        );
        visitor.root.rotation.y = lerpAngle(
          visitor.root.rotation.y,
          faceYaw,
          Math.min(1, dt * 6),
        );
      } else if (activeZoneIndex === 1 && this.characters.receptionist) {
        const rPos = this.characters.receptionist.root.position;
        const faceYaw = Math.atan2(
          rPos.x - visitor.root.position.x,
          rPos.z - visitor.root.position.z,
        );
        visitor.root.rotation.y = lerpAngle(
          visitor.root.rotation.y,
          faceYaw,
          Math.min(1, dt * 6),
        );
      }
    }

    this.applyArticulatedPose(visitor, t, dt, reducedMotion, {
      loungeIdle: seatState.phase === "SEATED",
    });
  }

  updateGuard(dt, t, reducedMotion, gateOpenAmount) {
    const guard = this.characters.guard;
    if (!guard) return;
    const vPos = this.characters.visitor.root.position;
    const gPos = guard.root.position;
    const distToVisitor = Math.hypot(vPos.x - gPos.x, vPos.z - gPos.z);

    const shouldReact = distToVisitor < 6.8 || gateOpenAmount > 0.25;
    guard.waveWeight = damp(guard.waveWeight, shouldReact ? 1 : 0, 5.5, dt);

    const targetYaw = shouldReact
      ? Math.atan2(vPos.x - gPos.x, vPos.z - gPos.z)
      : guard.baseRotY;
    guard.root.rotation.y = lerpAngle(
      guard.root.rotation.y,
      targetYaw,
      Math.min(1, dt * 4.5),
    );

    this.applyArticulatedPose(guard, t, dt, reducedMotion, {
      lookTargetPos: shouldReact ? vPos : null,
    });
  }

  updateReceptionist(dt, t, reducedMotion, nearReception, receptionOpen, activeZoneIndex) {
    const rec = this.characters.receptionist;
    if (!rec) {
      this.receptionState = "seated";
      return;
    }
    const vPos = this.characters.visitor.root.position;
    const distToDesk = Math.hypot(vPos.x - RECEPTION_SEAT_POS.x, vPos.z - RECEPTION_SEAT_POS.z);

    if (this.receptionCooldown > 0) {
      this.receptionCooldown = Math.max(0, this.receptionCooldown - dt);
    }

    const activeTrigger = nearReception || receptionOpen;
    const reEntered = !this.wasNearReception && activeTrigger;
    this.wasNearReception = activeTrigger;

    // 8-Step Receptionist Sequence State Machine
    switch (this.receptionState) {
      case "seated": {
        rec.sitBlend = damp(rec.sitBlend, 1, 7, dt);
        rec.greetWeight = damp(rec.greetWeight, 0, 6, dt);
        rec.waveWeight = damp(rec.waveWeight, 0, 6, dt);
        rec.root.rotation.y = lerpAngle(rec.root.rotation.y, rec.baseRotY, Math.min(1, dt * 5));

        if ((receptionOpen || (nearReception && this.receptionCooldown <= 0)) || reEntered) {
          this.receptionState = "greeting";
          this.receptionTimer = 0;
          this.pendingGuideAfterStand = false;
        }
        break;
      }

      case "greeting": {
        // Notice visitor, wave hello while still behind desk, then smoothly stand up
        this.receptionTimer += dt;
        rec.sitBlend = damp(rec.sitBlend, 1, 6, dt);
        rec.waveWeight = damp(rec.waveWeight, 1, 7, dt);
        const faceYaw = Math.atan2(vPos.x - rec.root.position.x, vPos.z - rec.root.position.z);
        rec.root.rotation.y = lerpAngle(rec.root.rotation.y, faceYaw, Math.min(1, dt * 5));

        if (!activeTrigger && this.receptionTimer > 0.6) {
          this.receptionState = "seated";
          break;
        }

        if (this.receptionTimer >= 0.75) {
          this.receptionState = "standing";
          this.receptionTimer = 0;
        }
        break;
      }

      case "standing": {
        // Smooth sit-to-stand transition (sitBlend: 1 -> 0) without teleportation
        this.receptionTimer += dt;
        rec.waveWeight = damp(rec.waveWeight, 0.35, 6, dt);
        rec.sitBlend = damp(rec.sitBlend, 0, 4.8, dt);

        if (rec.sitBlend < 0.08 || this.receptionTimer > 0.85) {
          rec.sitBlend = 0;
          if (this.pendingGuideAfterStand) {
            this.pendingGuideAfterStand = false;
            this.receptionState = "guiding";
          } else {
            this.receptionState = "approaching";
            this.receptionWaypoints = this.buildSafePath(
              rec.root.position,
              RECEPTION_LOBBY_POS,
              true,
            );
          }
          this.receptionTimer = 0;
        }
        break;
      }

      case "approaching": {
        // Walk smoothly around the right side of the reception desk to greet the visitor
        rec.sitBlend = damp(rec.sitBlend, 0, 8, dt);
        rec.waveWeight = damp(rec.waveWeight, 0, 7, dt);
        rec.greetWeight = damp(rec.greetWeight, 0.35, 5, dt);

        const walking = this.moveCharacterAlongWaypoints(
          rec,
          this.receptionWaypoints,
          2.65,
          dt,
          reducedMotion,
        );

        if (!walking) {
          this.receptionState = "waiting_visitor";
          this.receptionTimer = 0;
        } else if (activeZoneIndex === 0 && !receptionOpen) {
          // Visitor walked back out the entrance before arrival
          this.cancelReceptionGuidance();
        }
        break;
      }

      case "waiting_visitor": {
        // Stand cleanly in lobby facing visitor; escort them if they proceed into interior
        this.receptionTimer += dt;
        rec.walkWeight = damp(rec.walkWeight, 0, 8, dt);
        rec.greetWeight = damp(rec.greetWeight, receptionOpen ? 0.85 : 0.45, 5, dt);

        const faceYaw = Math.atan2(vPos.x - rec.root.position.x, vPos.z - rec.root.position.z);
        rec.root.rotation.y = lerpAngle(rec.root.rotation.y, faceYaw, Math.min(1, dt * 5));

        if (!receptionOpen) {
          if (activeZoneIndex >= 2 && activeZoneIndex <= 6 && distToDesk > 4.2) {
            this.startReceptionGuidance(activeZoneIndex);
            break;
          }
          if ((activeZoneIndex === 0 && !nearReception) || this.receptionTimer > 14) {
            this.cancelReceptionGuidance();
          }
        }
        break;
      }

      case "guiding": {
        // Guide visitor down the central corridor toward the selected office wing
        rec.sitBlend = damp(rec.sitBlend, 0, 8, dt);
        rec.waveWeight = damp(rec.waveWeight, 0, 8, dt);
        rec.greetWeight = damp(rec.greetWeight, 0, 7, dt);

        const walking = this.moveCharacterAlongWaypoints(
          rec,
          this.receptionWaypoints,
          2.9,
          dt,
          reducedMotion,
        );

        if (!walking) {
          this.receptionState = "arrived";
          this.receptionTimer = 0;
        } else if (activeZoneIndex === 0) {
          this.cancelReceptionGuidance();
        }
        break;
      }

      case "arrived": {
        // Stop at destination, face visitor, welcome them, then return to reception desk
        this.receptionTimer += dt;
        rec.walkWeight = damp(rec.walkWeight, 0, 8, dt);
        rec.greetWeight = damp(rec.greetWeight, 0.9, 5, dt);

        const faceYaw = Math.atan2(vPos.x - rec.root.position.x, vPos.z - rec.root.position.z);
        rec.root.rotation.y = lerpAngle(rec.root.rotation.y, faceYaw, Math.min(1, dt * 5));

        if (this.receptionTimer >= 2.8) {
          this.cancelReceptionGuidance();
        }
        break;
      }

      case "returning": {
        // Walk back around desk to reception chair without teleporting
        rec.sitBlend = damp(rec.sitBlend, 0, 8, dt);
        rec.greetWeight = damp(rec.greetWeight, 0, 7, dt);
        rec.waveWeight = damp(rec.waveWeight, 0, 7, dt);

        const walking = this.moveCharacterAlongWaypoints(
          rec,
          this.receptionWaypoints,
          2.7,
          dt,
          reducedMotion,
        );

        if (!walking) {
          this.receptionState = "sitting";
          this.receptionTimer = 0;
        }
        break;
      }

      case "sitting": {
        // Align back toward lobby (+Z) and smoothly sit down onto the desk chair
        this.receptionTimer += dt;
        rec.walkWeight = damp(rec.walkWeight, 0, 8, dt);
        rec.root.rotation.y = lerpAngle(rec.root.rotation.y, rec.baseRotY, Math.min(1, dt * 6));
        rec.sitBlend = damp(rec.sitBlend, 1, 4.8, dt);

        if (rec.sitBlend > 0.94 || this.receptionTimer > 0.9) {
          rec.sitBlend = 1;
          rec.root.position.copy(RECEPTION_SEAT_POS);
          this.receptionState = "seated";
          this.receptionCooldown = 6.0;
          this.receptionTimer = 0;
        }
        break;
      }
    }

    const isSeatedAtDesk =
      this.receptionState === "seated" || this.receptionState === "greeting";
    const lookTarget =
      this.receptionState === "greeting" ||
      this.receptionState === "waiting_visitor" ||
      this.receptionState === "arrived"
        ? vPos
        : null;

    this.applyArticulatedPose(rec, t, dt, reducedMotion, {
      typing: isSeatedAtDesk && !activeTrigger,
      typingSeed: 0.7,
      lookTargetPos: lookTarget,
    });
  }

  updateEmployees(dt, t, reducedMotion, activeZoneIndex) {
    const vPos = this.characters.visitor.root.position;
    const patrolPts = this.characters.patrolWaypoints;

    this.characters.employees.forEach((emp, idx) => {
      if (emp.role === "patrol" && patrolPts && patrolPts.length > 0 && !reducedMotion) {
        emp.sitBlend = damp(emp.sitBlend, 0, 8, dt);
        if (!emp._patrolQueue || emp._patrolQueue.length === 0) {
          const nextIdx = ((emp._patrolIdx ?? 0) + 1) % patrolPts.length;
          emp._patrolIdx = nextIdx;
          const pt = patrolPts[nextIdx];
          emp._patrolQueue = [{ x: pt.x, y: pt.y, z: pt.z }];
        }
        this.moveCharacterAlongWaypoints(emp, emp._patrolQueue, 1.38, dt, reducedMotion);
        this.applyArticulatedPose(emp, t, dt, reducedMotion, {
          typing: false,
          loungeIdle: false,
        });
        return;
      }

      if (emp.role === "conversing" || emp.role === "waiting") {
        emp.sitBlend = damp(emp.sitBlend, 0, 8, dt);
        emp.greetWeight =
          emp.role === "conversing" && !reducedMotion
            ? 0.35 + Math.sin(t * 2.1 + emp.idlePhase) * 0.28
            : 0;
        this.applyArticulatedPose(emp, t, dt, reducedMotion, {
          typing: false,
          loungeIdle: true,
          lookTargetPos: emp.lookAtPos || null,
        });
        return;
      }

      emp.sitBlend = damp(emp.sitBlend, 1, 8, dt);
      const isLounge = emp.role === "lounge";
      const isExec = emp.role === "executive";
      const isExecVisitorNear = isExec && activeZoneIndex === 6;
      if (isExec) {
        emp.greetWeight = damp(emp.greetWeight, isExecVisitorNear ? 0.72 : 0, 5, dt);
      }

      this.applyArticulatedPose(emp, t, dt, reducedMotion, {
        typing: !isLounge && !isExecVisitorNear,
        executiveDesk: isExec,
        loungeIdle: isLounge || isExecVisitorNear,
        typingSeed: idx * 2.1,
        lookTargetPos: isExecVisitorNear ? vPos : null,
      });
    });
  }

  update({
    deltaSeconds,
    elapsedSeconds,
    visitorTargetPos,
    visitorFaceLookAt = null,
    gateOpenAmount,
    nearReception,
    receptionOpen,
    activeZoneIndex,
  }) {
    const dt = deltaSeconds;
    const t = elapsedSeconds;
    const reducedMotion = Boolean(this.quality?.prefersReducedMotion);

    this.updateVisitor(
      dt,
      t,
      reducedMotion,
      visitorTargetPos,
      activeZoneIndex,
      visitorFaceLookAt,
    );
    this.updateGuard(dt, t, reducedMotion, gateOpenAmount);
    this.updateReceptionist(
      dt,
      t,
      reducedMotion,
      nearReception,
      receptionOpen,
      activeZoneIndex,
    );
    this.updateEmployees(dt, t, reducedMotion, activeZoneIndex);
  }
}
