import * as THREE from "three";
import { createHumanRigFactory } from "../../shared/characters/createRealisticHuman";

/**
 * Creates a realistic stylized 3D Visitor avatar for the 10-Floor HQ
 * with anatomical proportions, sculpted facial features, articulated arms/elbows/legs/hands,
 * tailored clothing, and delta-time walk/idle animation.
 */
export function createVisitorAvatar(scene, ctx, quality, spawnPos) {
  const { track } = ctx;
  const factory = createHumanRigFactory(quality, track);

  // Reference-matched client attire: slate-blue crew/casual top, dark navy trousers, warm brown shoes
  const shirtMat = factory.makeMat(0x4e7496, { roughness: 0.64, metalness: 0.04, cloth: true });
  const pantsMat = factory.makeMat(0x1f2b3d, { roughness: 0.72, metalness: 0.04, cloth: true });

  const human = factory.createHuman({
    x: spawnPos.x,
    y: spawnPos.y,
    z: spawnPos.z,
    rotY: spawnPos.rotY,
    gender: "male",
    heightScale: 1.0,
    faceTone: 0xe3b695,
    hairColor: 0x221b18,
    eyeColor: 0x3b2b22,
    hairStyle: "sidePart",
    facialHair: "none",
    rolledSleeves: true,
    hasWatch: true,
    shirtMat,
    pantsMat,
    beltTone: "cognac",
    seated: false,
    standingY: 0.8,
    role: "visitor",
  });

  const {
    root,
    bodyPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftForearmPivot,
    rightForearmPivot,
    leftLegPivot,
    rightLegPivot,
    leftKneePivot,
    rightKneePivot,
    standingY,
  } = human;

  scene.add(root);

  let walkPhase = 0;
  let walkWeight = 0;
  let sitBlend = 0;
  let greetBlend = 0;

  const updatePose = (speed, elapsed, dt, reducedMotion, sitState = null, greetActive = false) => {
    const targetSit = sitState ? sitState.sitBlend : 0;
    sitBlend += (targetSit - sitBlend) * Math.min(1, dt * 12);
    const activeSeatedY = sitState?.seatedY ?? 0.59;

    const isMoving = speed > 0.15 && sitBlend < 0.25;
    walkWeight += ((isMoving ? (reducedMotion ? 0.35 : 1) : 0) - walkWeight) * Math.min(1, dt * 10);
    if (isMoving) {
      walkPhase += dt * (2.8 + speed * 1.9);
    }

    const targetGreet = greetActive && !isMoving ? 1 : 0;
    greetBlend += (targetGreet - greetBlend) * Math.min(1, dt * 7);

    const baseHeight = THREE.MathUtils.lerp(standingY, activeSeatedY, sitBlend);
    const walkBob = reducedMotion ? 0 : Math.abs(Math.sin(walkPhase)) * 0.024 * walkWeight * (1 - sitBlend);
    const idleBreath = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.007 * (1 - walkWeight * (1 - sitBlend));
    bodyPivot.position.y = baseHeight + walkBob + idleBreath;

    const legSwing = Math.sin(walkPhase) * 0.58 * walkWeight * (1 - sitBlend);
    leftLegPivot.rotation.x = -1.48 * sitBlend + legSwing;
    rightLegPivot.rotation.x = -1.48 * sitBlend - legSwing;
    leftKneePivot.rotation.x = 1.46 * sitBlend + Math.max(0, -Math.sin(walkPhase)) * 0.5 * walkWeight * (1 - sitBlend);
    rightKneePivot.rotation.x = 1.46 * sitBlend + Math.max(0, Math.sin(walkPhase)) * 0.5 * walkWeight * (1 - sitBlend);

    const walkArmL = -legSwing * 0.92;
    const walkArmR = legSwing * 0.92;
    leftArmPivot.rotation.x = THREE.MathUtils.lerp(walkArmL, -0.34, sitBlend);
    const rightRestX = THREE.MathUtils.lerp(walkArmR, -0.34, sitBlend);
    const greetWave = reducedMotion ? 0 : Math.sin(elapsed * 4.5) * 0.1;
    rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightRestX, -0.82 + greetWave, greetBlend);
    leftArmPivot.rotation.z = THREE.MathUtils.lerp(0.04, 0.09, sitBlend);
    rightArmPivot.rotation.z = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(-0.04, -0.09, sitBlend),
      -0.24,
      greetBlend,
    );

    // Natural elbow flexion during walk, standing idle, greeting, or relaxed seating
    const walkForeL = -0.18 - Math.max(0, legSwing) * 0.45 * walkWeight;
    const walkForeR = -0.18 - Math.max(0, -legSwing) * 0.45 * walkWeight;
    leftForearmPivot.rotation.x = THREE.MathUtils.lerp(walkForeL, -0.72, sitBlend);
    const rightForeRest = THREE.MathUtils.lerp(walkForeR, -0.72, sitBlend);
    rightForearmPivot.rotation.x = THREE.MathUtils.lerp(
      rightForeRest,
      -0.66 + greetWave * 0.35,
      greetBlend,
    );

    headPivot.rotation.y = reducedMotion
      ? 0
      : Math.sin(elapsed * 0.75) * (sitBlend > 0.5 ? 0.1 : 0.1 * (1 - walkWeight * 0.75)) * (1 - greetBlend * 0.6);
    headPivot.rotation.x = reducedMotion
      ? 0
      : sitBlend > 0.5
        ? Math.sin(elapsed * 1.45) * 0.045
        : 0;
  };

  return {
    root,
    updatePose,
  };
}
