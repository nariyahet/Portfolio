import * as THREE from "three";
import { createHumanRigFactory } from "../../shared/characters/createRealisticHuman";

/**
 * Realistic Stylized 3D Receptionist standing behind the luxury Ivory & Terracotta
 * Floor 1 reception counter with idle breath, natural gaze tracking, and greeting wave.
 */
export function createReceptionistAvatar(scene, ctx, quality, position) {
  const { track } = ctx;
  const factory = createHumanRigFactory(quality, track);

  const blazerMat = factory.makeMat(0x563f35, { roughness: 0.58, metalness: 0.08, cloth: true });
  const pantsMat = factory.makeMat(0x3a2b24, { roughness: 0.7, metalness: 0.04, cloth: true });

  const human = factory.createHuman({
    x: position.x,
    y: position.y,
    z: position.z,
    rotY: position.rotY ?? 0,
    gender: "female",
    heightScale: 0.98,
    jawWidth: 0.94,
    faceTone: 0xefd0ba,
    lipColor: 0xbf7464,
    hairColor: 0x3b2820,
    eyeColor: 0x3d2e22,
    hairStyle: "shoulderWaves",
    hasBlazer: true,
    hasBadge: true,
    hasWatch: true,
    shirtMat: blazerMat,
    pantsMat,
    beltTone: "cognac",
    seated: false,
    standingY: 0.8,
    interactionType: "receptionist",
    role: "receptionist",
  });

  const {
    root,
    bodyPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftForearmPivot,
    rightForearmPivot,
    interactiveParts,
    standingY,
  } = human;

  // Ensure counter-click compatibility on torso & head
  interactiveParts.forEach((m) => {
    m.userData = { interactionType: "receptionist" };
  });

  scene.add(root);

  let greetBlend = 0;

  const updatePose = (elapsed, dt, visitorPos, isGreeting, reducedMotion) => {
    greetBlend += ((isGreeting ? 1 : 0) - greetBlend) * Math.min(1, dt * 5.5);

    const idleBreath = reducedMotion ? 0 : Math.sin(elapsed * 2.0) * 0.008;
    bodyPivot.position.y = standingY + idleBreath;

    let targetHeadYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.14;
    if (isGreeting && visitorPos) {
      const dx = visitorPos.x - root.position.x;
      const dz = visitorPos.z - root.position.z;
      const yaw = Math.atan2(dx, dz) - root.rotation.y;
      targetHeadYaw = Math.max(-0.55, Math.min(0.55, yaw));
    }
    headPivot.rotation.y += (targetHeadYaw - headPivot.rotation.y) * Math.min(1, dt * 6);

    const idleLeftX = -0.22 + (reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.03);
    leftArmPivot.rotation.x += (idleLeftX - leftArmPivot.rotation.x) * Math.min(1, dt * 8);
    leftArmPivot.rotation.z = 0.06;
    leftForearmPivot.rotation.x += (-0.38 - leftForearmPivot.rotation.x) * Math.min(1, dt * 8);

    const waveOsc = reducedMotion ? 0 : Math.sin(elapsed * 5.2) * 0.22;
    const targetRightX = THREE.MathUtils.lerp(-0.22, -1.65 + waveOsc * 0.35, greetBlend);
    const targetRightZ = THREE.MathUtils.lerp(-0.06, -0.32 - waveOsc * 0.42, greetBlend);
    const targetForeX = THREE.MathUtils.lerp(-0.36, -0.78 + waveOsc * 0.25, greetBlend);
    rightArmPivot.rotation.x += (targetRightX - rightArmPivot.rotation.x) * Math.min(1, dt * 9);
    rightArmPivot.rotation.z += (targetRightZ - rightArmPivot.rotation.z) * Math.min(1, dt * 9);
    rightForearmPivot.rotation.x += (targetForeX - rightForearmPivot.rotation.x) * Math.min(1, dt * 9);
  };

  return {
    root,
    interactiveParts,
    updatePose,
  };
}
