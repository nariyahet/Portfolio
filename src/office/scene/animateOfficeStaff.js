import * as THREE from "three";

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
  return current + diff * Math.max(0, Math.min(1, alpha));
}

/**
 * Shared articulated pose applicator matching standing/walking, sitting,
 * natural keyboard/mouse typing, executive greeting, and soft-lounge relaxation.
 */
export function applyCharacterArticulatedPose(char, t, dt, reducedMotion, options = {}) {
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

  const baseHeight = THREE.MathUtils.lerp(char.standingY, char.seatedY, sit);
  const walkBob = reducedMotion ? 0 : Math.abs(Math.sin(char.walkPhase)) * 0.024 * walk;
  const idleBreath = reducedMotion
    ? 0
    : Math.sin(t * 2.0 + char.idlePhase) * 0.007 * (1 - walk);
  char.bodyPivot.position.y = baseHeight + walkBob + idleBreath;
  if (char.contactShadow) {
    char.contactShadow.visible = sit < 0.55;
  }

  const targetLean = typing && sit > 0.7 ? 0.045 : 0;
  char.bodyPivot.rotation.x = damp(char.bodyPivot.rotation.x, targetLean, 7, dt);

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

  let leftArmX = -legSwing * 0.9;
  let leftArmZ = 0.04;
  let leftForearmX = -0.18 - Math.max(0, legSwing) * 0.42 * walk;
  if (sit > 0.1) {
    if (executiveDesk) {
      const execMotion = typing && !reducedMotion ? Math.sin(t * 7.8 + typingSeed) * 0.05 : 0;
      leftArmX = THREE.MathUtils.lerp(leftArmX, -0.58 + execMotion, sit);
      leftArmZ = THREE.MathUtils.lerp(leftArmZ, 0.08, sit);
      leftForearmX = THREE.MathUtils.lerp(leftForearmX, -1.04 + execMotion * 0.5, sit);
    } else if (typing) {
      const oscL = reducedMotion ? 0 : Math.sin(t * 8.4 + typingSeed) * 0.07;
      const swayL = reducedMotion ? 0 : Math.cos(t * 5.2 + typingSeed) * 0.025;
      leftArmX = THREE.MathUtils.lerp(leftArmX, -0.56 + oscL, sit);
      leftArmZ = THREE.MathUtils.lerp(leftArmZ, 0.07 + swayL, sit);
      leftForearmX = THREE.MathUtils.lerp(leftForearmX, -1.04, sit);
    } else {
      leftArmX = THREE.MathUtils.lerp(leftArmX, -0.34, sit);
      leftArmZ = THREE.MathUtils.lerp(leftArmZ, 0.09, sit);
      leftForearmX = THREE.MathUtils.lerp(leftForearmX, -0.72, sit);
    }
  }

  let rightArmX = legSwing * 0.9;
  let rightArmZ = -0.04;
  let rightForearmX = -0.18 - Math.max(0, -legSwing) * 0.42 * walk;
  if (sit > 0.1) {
    if (executiveDesk) {
      const execMotion = typing && !reducedMotion ? Math.sin(t * 8.5 + typingSeed + 1.2) * 0.05 : 0;
      rightArmX = THREE.MathUtils.lerp(rightArmX, -0.58 + execMotion, sit);
      rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.08, sit);
      rightForearmX = THREE.MathUtils.lerp(rightForearmX, -1.04 + execMotion * 0.5, sit);
    } else if (typing) {
      const oscR = reducedMotion ? 0 : Math.sin(t * 9.3 + typingSeed + 1.4) * 0.07;
      const swayR = reducedMotion ? 0 : Math.cos(t * 5.6 + typingSeed) * 0.025;
      rightArmX = THREE.MathUtils.lerp(rightArmX, -0.56 + oscR, sit);
      rightArmZ = THREE.MathUtils.lerp(rightArmZ, -0.07 - swayR, sit);
      rightForearmX = THREE.MathUtils.lerp(rightForearmX, -1.04, sit);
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
      headY = Math.sin(t * 0.65 + typingSeed) * 0.14;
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

/**
 * Shared lightweight NPC update used identically by standalone /office and HQ Floor 05
 * so all 16 central workstation developers, 4 private office leads, CEO, lounge guests,
 * and corridor staff animate smoothly everywhere.
 */
export function animateOfficeStaff({
  employees = [],
  patrolWaypoints = [],
  elapsed,
  dt,
  reducedMotion = false,
  ceoGreeting = false,
  ceoLookTargetPos = null,
  visitorPos = null,
  resolveNpcWalk = null,
}) {
  for (let idx = 0; idx < employees.length; idx += 1) {
    const emp = employees[idx];
    if (!emp) continue;

    if (emp.role === "patrol" && patrolWaypoints.length > 0 && !reducedMotion) {
      emp.sitBlend = damp(emp.sitBlend, 0, 8, dt);
      if (!emp._patrolQueue || emp._patrolQueue.length === 0) {
        const nextIdx = ((emp._patrolIdx ?? 0) + 1) % patrolWaypoints.length;
        emp._patrolIdx = nextIdx;
        const pt = patrolWaypoints[nextIdx];
        emp._patrolQueue = [{ x: pt.x, y: pt.y, z: pt.z }];
      }
      const nextPt = emp._patrolQueue[0];
      const dx = nextPt.x - emp.root.position.x;
      const dz = nextPt.z - emp.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.22) {
        emp._patrolQueue.shift();
        emp.speed = damp(emp.speed, 0, 8, dt);
        emp.walkWeight = damp(emp.walkWeight, 0, 8, dt);
      } else {
        let dirX = dx / dist;
        let dirZ = dz / dist;
        let desiredSpeed = 1.38;

        // Avoid walking through the visitor character or pushing inside solid colliders
        if (visitorPos) {
          const vx = emp.root.position.x - visitorPos.x;
          const vz = emp.root.position.z - visitorPos.z;
          const vDist = Math.hypot(vx, vz);
          if (vDist < 1.35 && vDist > 0.001) {
            const awayX = vx / vDist;
            const awayZ = vz / vDist;
            const approachDot = -(dirX * awayX + dirZ * awayZ);
            if (vDist < 0.88) {
              // Yield and step gently aside rather than intersecting visitor
              desiredSpeed = approachDot > 0.2 ? 0.35 : 0.95;
              const sideX = -awayZ;
              const sideZ = awayX;
              const sideSign = dirX * sideX + dirZ * sideZ >= 0 ? 1 : -1;
              dirX = awayX * 0.72 + sideX * sideSign * 0.65;
              dirZ = awayZ * 0.72 + sideZ * sideSign * 0.65;
              const len = Math.hypot(dirX, dirZ) || 1;
              dirX /= len;
              dirZ /= len;
            } else {
              const sideX = -dirZ;
              const sideZ = dirX;
              const sideSign = awayX * sideX + awayZ * sideZ >= 0 ? 1 : -1;
              dirX += sideX * sideSign * 0.55;
              dirZ += sideZ * sideSign * 0.55;
              const len = Math.hypot(dirX, dirZ) || 1;
              dirX /= len;
              dirZ /= len;
            }
          }
        }

        emp.speed = damp(emp.speed, desiredSpeed, 7.5, dt);
        const step = Math.min(dist, emp.speed * dt);
        let nextX = emp.root.position.x + dirX * step;
        let nextZ = emp.root.position.z + dirZ * step;

        if (typeof resolveNpcWalk === "function") {
          const resolved = resolveNpcWalk(nextX, nextZ, emp.root.position.x, emp.root.position.z, 0.34);
          if (resolved) {
            nextX = resolved.x;
            nextZ = resolved.z;
          }
        }

        if (visitorPos) {
          const px = nextX - visitorPos.x;
          const pz = nextZ - visitorPos.z;
          const pDist = Math.hypot(px, pz);
          if (pDist < 0.85 && pDist > 0.001) {
            const push = 0.85 - pDist;
            nextX += (px / pDist) * push;
            nextZ += (pz / pDist) * push;
          }
        }

        const movedDist = Math.hypot(nextX - emp.root.position.x, nextZ - emp.root.position.z);
        emp.root.position.x = nextX;
        emp.root.position.z = nextZ;
        const targetYaw = Math.atan2(dirX, dirZ);
        emp.root.rotation.y = lerpAngle(emp.root.rotation.y, targetYaw, dt * 10);
        const movingFactor = Math.min(1, movedDist / Math.max(0.001, emp.speed * dt));
        emp.walkWeight = damp(emp.walkWeight, movingFactor, 8, dt);
        emp.walkPhase += dt * (2.6 + emp.speed * 2.35) * (0.3 + 0.7 * movingFactor);
      }
      applyCharacterArticulatedPose(emp, elapsed, dt, reducedMotion, {
        typing: false,
        loungeIdle: false,
      });
      continue;
    }

    if (emp.role === "conversing" || emp.role === "waiting") {
      emp.sitBlend = damp(emp.sitBlend, 0, 8, dt);
      emp.greetWeight =
        emp.role === "conversing" && !reducedMotion
          ? 0.35 + Math.sin(elapsed * 2.1 + emp.idlePhase) * 0.28
          : 0;
      applyCharacterArticulatedPose(emp, elapsed, dt, reducedMotion, {
        typing: false,
        loungeIdle: true,
        lookTargetPos: emp.lookAtPos || null,
      });
      continue;
    }

    emp.sitBlend = damp(emp.sitBlend, 1, 8, dt);
    const isLounge = emp.role === "lounge";
    const isExec = emp.role === "ceo" || emp.role === "executive";
    const isExecVisitorNear = isExec && ceoGreeting;
    if (isExec) {
      emp.greetWeight = damp(emp.greetWeight, isExecVisitorNear ? 0.65 : 0, 5, dt);
    }

    applyCharacterArticulatedPose(emp, elapsed, dt, reducedMotion, {
      typing: !isLounge && !isExecVisitorNear,
      executiveDesk: isExec,
      loungeIdle: isLounge || isExecVisitorNear,
      typingSeed: idx * 1.9,
      lookTargetPos: isExecVisitorNear ? ceoLookTargetPos : null,
    });
  }
}
