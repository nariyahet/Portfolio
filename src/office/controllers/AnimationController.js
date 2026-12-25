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
      return new THREE.Vector3(-4.6, 0.16, 6.5);
    case 3:
      return new THREE.Vector3(-1.05, 0.16, 0.5);
    case 4:
      return new THREE.Vector3(1.05, 0.16, -1.2);
    case 5:
      return new THREE.Vector3(1.05, 0.16, -7.5);
    case 6:
      return new THREE.Vector3(0.85, 0.16, -10.6);
    default:
      return new THREE.Vector3(1.05, 0.16, -1.2);
  }
}

const RECEPTION_SEAT_POS = new THREE.Vector3(0.35, 0.16, 4.24);
const RECEPTION_LOBBY_POS = new THREE.Vector3(1.25, 0.16, 6.75);

const DESTINATION_ARRIVAL_LABELS = {
  2: "Arrived at About Me Showcase — view developer profile",
  3: "Arrived at Skills Workstations — inspect full-stack technologies",
  4: "Arrived at Projects Wing — click any kiosk to inspect",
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
  constructor(characters, quality) {
    this.characters = characters;
    this.quality = quality;

    // Visitor pathing state
    this.visitorTargetGoal = new THREE.Vector3().copy(characters.visitor.root.position);
    this.visitorWaypoints = [];
    this.visitorFacingTarget = null;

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

  /**
   * Builds obstacle-safe waypoints between lobby/exterior and interior corridor
   * so neither Visitor nor Receptionist walks through the reception desk or glass.
   */
  buildSafePath(fromPos, toPos, preferRightCorridor = true) {
    const waypoints = [];
    const bypassX = preferRightCorridor ? 2.85 : -2.85;
    const fromLobbySide = fromPos.z > 6.2;
    const toCorridorSide = toPos.z < 4.75;
    const fromCorridorSide = fromPos.z < 4.75;
    const toLobbySide = toPos.z > 6.2;

    if (fromLobbySide && toCorridorSide) {
      waypoints.push(new THREE.Vector3(bypassX, 0.16, 6.75));
      waypoints.push(new THREE.Vector3(bypassX, 0.16, 4.18));
    } else if (fromCorridorSide && toLobbySide) {
      waypoints.push(new THREE.Vector3(bypassX, 0.16, 4.18));
      waypoints.push(new THREE.Vector3(bypassX, 0.16, 6.75));
    } else if (
      (fromLobbySide && toPos.z >= 4.75 && toPos.z <= 6.2 && Math.abs(toPos.x) < 2.5) ||
      (toCorridorSide && !fromLobbySide && fromPos.z >= 4.75 && Math.abs(fromPos.x) < 2.5)
    ) {
      waypoints.push(new THREE.Vector3(bypassX, 0.16, fromPos.z > 5.5 ? 6.75 : 4.18));
    }

    // Center alignment through executive doorway (z = -10.2, opening x in [-2, 2])
    if (
      (fromPos.z > -10.0 && toPos.z <= -10.4 && Math.abs(fromPos.x) > 1.35) ||
      (fromPos.z <= -10.4 && toPos.z > -10.0 && Math.abs(toPos.x) > 1.35)
    ) {
      waypoints.push(new THREE.Vector3(0.75, 0.16, -9.85));
    }

    waypoints.push(toPos.clone());
    return waypoints;
  }

  setVisitorTarget(targetVec3, forceReset = false) {
    const goalChanged = this.visitorTargetGoal.distanceToSquared(targetVec3) > 0.09;
    if (!goalChanged && !forceReset) return;

    this.visitorTargetGoal.copy(targetVec3);
    const vPos = this.characters.visitor.root.position;
    this.visitorWaypoints = this.buildSafePath(vPos, targetVec3, true);
  }

  /**
   * Starts the Receptionist's guided walk to a specific office zone.
   */
  startReceptionGuidance(zoneIndex) {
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

    if (dist < 0.14) {
      waypoints.shift();
      if (waypoints.length === 0) {
        pos.y = nextPt.y;
        char.speed = damp(char.speed, 0, 8, dt);
        char.walkWeight = damp(char.walkWeight, 0, 8, dt);
        return false;
      }
      return this.moveCharacterAlongWaypoints(char, waypoints, maxSpeed, dt, reducedMotion);
    }

    const isFinalStop = waypoints.length === 1;
    const desiredSpeed = isFinalStop
      ? Math.min(maxSpeed, Math.max(0.45, dist * 2.8))
      : maxSpeed;

    char.speed = reducedMotion
      ? desiredSpeed * 0.9
      : damp(char.speed, desiredSpeed, 6.5, dt);

    const step = Math.min(dist, char.speed * dt);
    pos.x += (dx / dist) * step;
    pos.z += (dz / dist) * step;
    pos.y = damp(pos.y, nextPt.y, 8, dt);

    const targetYaw = Math.atan2(dx, dz);
    char.root.rotation.y = reducedMotion
      ? lerpAngle(char.root.rotation.y, targetYaw, Math.min(1, dt * 12))
      : lerpAngle(char.root.rotation.y, targetYaw, Math.min(1, dt * 9));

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

    // Legs: walking swing vs seated bend + articulated knee flex
    const legSwing = Math.sin(char.walkPhase) * 0.56 * walk;
    const seatedLegAngle = -1.28 * sit;
    char.leftLegPivot.rotation.x = seatedLegAngle + legSwing;
    char.rightLegPivot.rotation.x = seatedLegAngle - legSwing;

    if (char.leftKneePivot && char.rightKneePivot) {
      const leftWalkKnee = Math.max(0, -Math.sin(char.walkPhase)) * 0.48 * walk;
      const rightWalkKnee = Math.max(0, Math.sin(char.walkPhase)) * 0.48 * walk;
      const seatedKneeAngle = 1.26 * sit;
      char.leftKneePivot.rotation.x = seatedKneeAngle + leftWalkKnee;
      char.rightKneePivot.rotation.x = seatedKneeAngle + rightWalkKnee;
    }

    // Left Arm: walk swing vs seated typing vs idle
    let leftArmX = -legSwing * 0.78;
    let leftArmZ = 0.05;
    if (sit > 0.1) {
      if (executiveDesk) {
        const execMotion = typing && !reducedMotion ? Math.sin(t * 7.8 + typingSeed) * 0.06 : 0;
        leftArmX = THREE.MathUtils.lerp(leftArmX, -1.24 + execMotion, sit);
        leftArmZ = THREE.MathUtils.lerp(leftArmZ, 0.08, sit);
      } else if (typing && !reducedMotion) {
        leftArmX = THREE.MathUtils.lerp(
          leftArmX,
          -0.62 + Math.sin(t * 8.4 + typingSeed) * 0.11,
          sit,
        );
        leftArmZ = THREE.MathUtils.lerp(
          leftArmZ,
          0.08 + Math.cos(t * 5.2 + typingSeed) * 0.03,
          sit,
        );
      } else {
        leftArmX = THREE.MathUtils.lerp(leftArmX, -0.34, sit);
      }
    }

    // Right Arm: walk swing / seated typing / friendly wave or welcoming gesture
    let rightArmX = legSwing * 0.78;
    let rightArmZ = -0.05;
    if (sit > 0.1) {
      if (executiveDesk) {
        const execMotion = typing && !reducedMotion ? Math.sin(t * 8.5 + typingSeed + 1.2) * 0.06 : 0;
        rightArmX = THREE.MathUtils.lerp(rightArmX, -1.24 + execMotion, sit);
        rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.08, sit);
      } else if (typing && !reducedMotion) {
        rightArmX = THREE.MathUtils.lerp(
          rightArmX,
          -0.62 + Math.sin(t * 9.3 + typingSeed + 1.4) * 0.11,
          sit,
        );
        rightArmZ = THREE.MathUtils.lerp(
          rightArmZ,
          -0.08 - Math.cos(t * 5.6 + typingSeed) * 0.03,
          sit,
        );
      } else {
        rightArmX = THREE.MathUtils.lerp(rightArmX, -0.34, sit);
      }
    }

    if (wave > 0.01) {
      const waveSwing = reducedMotion ? 0 : Math.sin(t * 5.8) * 0.24;
      rightArmX = THREE.MathUtils.lerp(rightArmX, -2.05 + waveSwing * 0.5, wave);
      rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.32 - waveSwing * 0.55, wave);
    } else if (greet > 0.01) {
      const gestureBob = reducedMotion ? 0 : Math.sin(t * 4.2) * 0.1;
      rightArmX = THREE.MathUtils.lerp(rightArmX, -1.15 + gestureBob, greet);
      rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.28, greet);
    }

    char.leftArmPivot.rotation.x = damp(char.leftArmPivot.rotation.x, leftArmX, 12, dt);
    char.leftArmPivot.rotation.z = damp(char.leftArmPivot.rotation.z, leftArmZ, 12, dt);
    char.rightArmPivot.rotation.x = damp(char.rightArmPivot.rotation.x, rightArmX, 12, dt);
    char.rightArmPivot.rotation.z = damp(char.rightArmPivot.rotation.z, rightArmZ, 12, dt);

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

  updateVisitor(dt, t, reducedMotion, visitorTargetPos, activeZoneIndex) {
    const visitor = this.characters.visitor;
    this.setVisitorTarget(visitorTargetPos);
    const isMoving = this.moveCharacterAlongWaypoints(
      visitor,
      this.visitorWaypoints,
      3.35,
      dt,
      reducedMotion,
    );

    // When stopped at Reception or Gate, gently orient toward Receptionist/interior
    if (!isMoving && visitor.speed < 0.12) {
      if (activeZoneIndex === 1) {
        const rPos = this.characters.receptionist.root.position;
        const faceYaw = Math.atan2(
          rPos.x - visitor.root.position.x,
          rPos.z - visitor.root.position.z,
        );
        visitor.root.rotation.y = lerpAngle(
          visitor.root.rotation.y,
          faceYaw,
          Math.min(1, dt * 4),
        );
      }
    }

    this.applyArticulatedPose(visitor, t, dt, reducedMotion);
  }

  updateGuard(dt, t, reducedMotion, gateOpenAmount) {
    const guard = this.characters.guard;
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
    gateOpenAmount,
    nearReception,
    receptionOpen,
    activeZoneIndex,
  }) {
    const dt = deltaSeconds;
    const t = elapsedSeconds;
    const reducedMotion = Boolean(this.quality?.prefersReducedMotion);

    this.updateVisitor(dt, t, reducedMotion, visitorTargetPos, activeZoneIndex);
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
