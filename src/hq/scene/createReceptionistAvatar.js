import * as THREE from "three";

/**
 * Stylized Titanium Graphite 3D Receptionist standing behind the curved
 * Floor 1 reception counter with smooth idle breath, head turn, and greeting wave.
 */
export function createReceptionistAvatar(scene, ctx, quality, position) {
  const { track, mats } = ctx;

  const root = new THREE.Group();
  root.position.set(position.x, position.y, position.z);
  root.rotation.y = position.rotY ?? 0;

  const bodyPivot = new THREE.Group();
  const standingY = 0.8;
  bodyPivot.position.y = standingY;
  root.add(bodyPivot);

  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xefd0ba, roughness: 0.72, metalness: 0.02 }),
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b2c26, roughness: 0.84, metalness: 0.04 }),
  );
  const blazerMat = track(
    new THREE.MeshStandardMaterial({ color: 0x30343b, roughness: 0.56, metalness: 0.14 }),
  );
  const blouseMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeaf0f5, roughness: 0.65, metalness: 0.04 }),
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.72, metalness: 0.06 }),
  );
  const shoeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.52, metalness: 0.12 }),
  );

  // Tailored slim torso & pelvis
  const widthScale = 0.88;
  const pelvis = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.155, 0.14, 10)),
    pantsMat,
  );
  pelvis.scale.set(1.18 * widthScale, 1, 0.74);
  pelvis.position.y = -0.04;

  const torso = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.185, 0.152, 0.44, 10)),
    blazerMat,
  );
  torso.scale.set(1.18 * widthScale, 1, 0.74);
  torso.position.y = 0.22;
  torso.castShadow = quality.shadows;

  const collar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.086, 0.104, 0.07, 10)),
    blouseMat,
  );
  collar.position.y = 0.45;

  const lapel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.075, 0.22, 0.03)),
    blouseMat,
  );
  lapel.position.set(0, 0.3, 0.13);

  const badge = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.07, 0.08, 0.02)),
    mats.iceSilver,
  );
  badge.position.set(-0.085, 0.32, 0.135);

  bodyPivot.add(pelvis, torso, collar, lapel, badge);

  // Head + Shoulder Bob Hairstyle
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.48;
  bodyPivot.add(headPivot);

  const neck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.05, 0.062, 0.1, 8)),
    skinMat,
  );
  neck.position.y = 0.035;

  const head = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.142, 14, 12)),
    skinMat,
  );
  head.scale.set(0.92, 1.07, 0.96);
  head.position.y = 0.18;

  const crown = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.15, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)),
    hairMat,
  );
  crown.scale.set(0.95, 1.06, 0.98);
  crown.position.set(0, 0.195, -0.005);

  const leftBob = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.072, 0.23, 0.2)),
    hairMat,
  );
  leftBob.position.set(0.122, 0.14, -0.015);
  const rightBob = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.072, 0.23, 0.2)),
    hairMat,
  );
  rightBob.position.set(-0.122, 0.14, -0.015);
  const backBob = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 0.24, 0.09)),
    hairMat,
  );
  backBob.position.set(0, 0.135, -0.1);

  const eyeGeo = track(new THREE.SphereGeometry(0.015, 6, 6));
  const leftEye = new THREE.Mesh(eyeGeo, pantsMat);
  leftEye.position.set(0.05, 0.185, 0.124);
  const rightEye = new THREE.Mesh(eyeGeo, pantsMat);
  rightEye.position.set(-0.05, 0.185, 0.124);

  headPivot.add(neck, head, crown, leftBob, rightBob, backBob, leftEye, rightEye);

  // Arms
  const shoulderGeo = track(new THREE.SphereGeometry(0.055, 8, 8));
  const upperArmGeo = track(new THREE.CylinderGeometry(0.048, 0.041, 0.22, 8));
  const forearmGeo = track(new THREE.CylinderGeometry(0.039, 0.033, 0.2, 8));
  const handGeo = track(new THREE.SphereGeometry(0.038, 8, 8));

  const buildArm = (sign) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(sign * 0.215, 0.39, 0);
    const s = new THREE.Mesh(shoulderGeo, blazerMat);
    const u = new THREE.Mesh(upperArmGeo, blazerMat);
    u.position.y = -0.11;
    const f = new THREE.Mesh(forearmGeo, blazerMat);
    f.position.y = -0.31;
    const h = new THREE.Mesh(handGeo, skinMat);
    h.position.y = -0.43;
    armPivot.add(s, u, f, h);
    bodyPivot.add(armPivot);
    return armPivot;
  };

  const leftArmPivot = buildArm(1);
  const rightArmPivot = buildArm(-1);

  // Standing Legs (behind counter)
  const legGeo = track(new THREE.CylinderGeometry(0.064, 0.042, 0.68, 8));
  const shoeGeo = track(new THREE.BoxGeometry(0.088, 0.065, 0.175));
  [-1, 1].forEach((sign) => {
    const leg = new THREE.Mesh(legGeo, pantsMat);
    leg.position.set(sign * 0.09, -0.42, 0);
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(sign * 0.09, -0.765, 0.03);
    bodyPivot.add(leg, shoe);
  });

  // Assign clickable reception interaction payload on upper body
  [torso, head, collar].forEach((m) => {
    m.userData = { interactionType: "receptionist" };
  });

  scene.add(root);

  let greetBlend = 0;

  const updatePose = (elapsed, dt, visitorPos, isGreeting, reducedMotion) => {
    greetBlend += ((isGreeting ? 1 : 0) - greetBlend) * Math.min(1, dt * 5.5);

    const idleBreath = reducedMotion ? 0 : Math.sin(elapsed * 2.0) * 0.008;
    bodyPivot.position.y = standingY + idleBreath;

    // Gentle welcoming head turn toward visitor
    let targetHeadYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.14;
    if (isGreeting && visitorPos) {
      const dx = visitorPos.x - root.position.x;
      const dz = visitorPos.z - root.position.z;
      const yaw = Math.atan2(dx, dz) - root.rotation.y;
      targetHeadYaw = Math.max(-0.55, Math.min(0.55, yaw));
    }
    headPivot.rotation.y += (targetHeadYaw - headPivot.rotation.y) * Math.min(1, dt * 6);

    // Subtle idle counter posture vs friendly welcome wave
    const idleLeftX = -0.24 + (reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.03);
    leftArmPivot.rotation.x += (idleLeftX - leftArmPivot.rotation.x) * Math.min(1, dt * 8);
    leftArmPivot.rotation.z = 0.06;

    const waveOsc = reducedMotion ? 0 : Math.sin(elapsed * 5.2) * 0.22;
    const targetRightX = THREE.MathUtils.lerp(-0.24, -1.95 + waveOsc * 0.4, greetBlend);
    const targetRightZ = THREE.MathUtils.lerp(-0.06, -0.34 - waveOsc * 0.45, greetBlend);
    rightArmPivot.rotation.x += (targetRightX - rightArmPivot.rotation.x) * Math.min(1, dt * 9);
    rightArmPivot.rotation.z += (targetRightZ - rightArmPivot.rotation.z) * Math.min(1, dt * 9);
  };

  return {
    root,
    interactiveParts: [torso, head, collar],
    updatePose,
  };
}
