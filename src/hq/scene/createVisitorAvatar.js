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

  const shirtMat = factory.makeMat(0x526375, { roughness: 0.66, metalness: 0.06, cloth: true });
  const pantsMat = factory.makeMat(0x282d35, { roughness: 0.72, metalness: 0.04, cloth: true });

  const human = factory.createHuman({
    x: spawnPos.x,
    y: spawnPos.y,
    z: spawnPos.z,
    rotY: spawnPos.rotY,
    gender: "male",
    heightScale: 1.02,
    faceTone: 0xe3b695,
    hairColor: 0x261f1b,
    eyeColor: 0x3b2b22,
    hairStyle: "pompadourWave",
    facialHair: "none",
    hasWatch: true,
    shirtMat,
    pantsMat,
    beltTone: "dark",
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

  const updatePose = (speed, elapsed, dt, reducedMotion) => {
    const isMoving = speed > 0.15;
    walkWeight += ((isMoving ? (reducedMotion ? 0.35 : 1) : 0) - walkWeight) * Math.min(1, dt * 10);
    if (isMoving) {
      walkPhase += dt * (2.8 + speed * 1.9);
    }

    const walkBob = reducedMotion ? 0 : Math.abs(Math.sin(walkPhase)) * 0.024 * walkWeight;
    const idleBreath = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.007 * (1 - walkWeight);
    bodyPivot.position.y = standingY + walkBob + idleBreath;

    const legSwing = Math.sin(walkPhase) * 0.56 * walkWeight;
    leftLegPivot.rotation.x = legSwing;
    rightLegPivot.rotation.x = -legSwing;
    leftKneePivot.rotation.x = Math.max(0, -Math.sin(walkPhase)) * 0.46 * walkWeight;
    rightKneePivot.rotation.x = Math.max(0, Math.sin(walkPhase)) * 0.46 * walkWeight;

    leftArmPivot.rotation.x = -legSwing * 0.75;
    rightArmPivot.rotation.x = legSwing * 0.75;
    leftArmPivot.rotation.z = 0.05;
    rightArmPivot.rotation.z = -0.05;

    // Natural slight elbow flexion during walk & standing idle
    leftForearmPivot.rotation.x = -0.14 - Math.max(0, legSwing) * 0.38 * walkWeight;
    rightForearmPivot.rotation.x = -0.14 - Math.max(0, -legSwing) * 0.38 * walkWeight;

    headPivot.rotation.y = reducedMotion
      ? 0
      : Math.sin(elapsed * 0.75) * 0.1 * (1 - walkWeight * 0.75);
  };

  return {
    root,
    updatePose,
  };
}
