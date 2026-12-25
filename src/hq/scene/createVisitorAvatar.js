import * as THREE from "three";

/**
 * Creates a stylized Titanium Graphite isometric human visitor rig
 * with articulated shoulders, hips, knees, and delta-time walk/idle animation.
 */
export function createVisitorAvatar(scene, ctx, quality, spawnPos) {
  const { track, mats } = ctx;

  const root = new THREE.Group();
  root.position.set(spawnPos.x, spawnPos.y, spawnPos.z);
  root.rotation.y = spawnPos.rotY;

  const bodyPivot = new THREE.Group();
  const standingY = 0.8;
  bodyPivot.position.y = standingY;
  root.add(bodyPivot);

  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdfb292, roughness: 0.74, metalness: 0.02 }),
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.85, metalness: 0.05 }),
  );
  const shirtMat = track(
    new THREE.MeshStandardMaterial({ color: 0x677584, roughness: 0.66, metalness: 0.08 }),
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.72, metalness: 0.06 }),
  );
  const shoeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.55, metalness: 0.12 }),
  );

  // Pelvis & Belt
  const pelvis = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.165, 0.158, 0.14, 10)),
    pantsMat,
  );
  pelvis.scale.set(1.18, 1, 0.74);
  pelvis.position.y = -0.04;
  pelvis.castShadow = quality.shadows;

  const belt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.172, 0.172, 0.036, 10)),
    shoeMat,
  );
  belt.scale.set(1.18, 1, 0.75);
  belt.position.y = 0.015;
  bodyPivot.add(pelvis, belt);

  // Torso & Collar
  const torso = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.19, 0.155, 0.44, 10)),
    shirtMat,
  );
  torso.scale.set(1.2, 1, 0.74);
  torso.position.y = 0.22;
  torso.castShadow = quality.shadows;

  const collar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.088, 0.108, 0.06, 10)),
    mats.iceSilver,
  );
  collar.position.y = 0.45;
  bodyPivot.add(torso, collar);

  // Head + Hair
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.48;
  bodyPivot.add(headPivot);

  const neck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.052, 0.066, 0.1, 8)),
    skinMat,
  );
  neck.position.y = 0.035;

  const head = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.146, 14, 12)),
    skinMat,
  );
  head.scale.set(0.92, 1.07, 0.96);
  head.position.y = 0.18;
  head.castShadow = quality.shadows;

  const crown = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.154, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)),
    hairMat,
  );
  crown.scale.set(0.95, 1.06, 0.98);
  crown.position.set(0, 0.195, -0.005);

  const sweep = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.08, 0.24)),
    hairMat,
  );
  sweep.position.set(0.015, 0.295, 0.015);
  sweep.rotation.z = -0.14;

  const eyeGeo = track(new THREE.SphereGeometry(0.015, 6, 6));
  const leftEye = new THREE.Mesh(eyeGeo, hairMat);
  leftEye.position.set(0.052, 0.185, 0.128);
  const rightEye = new THREE.Mesh(eyeGeo, hairMat);
  rightEye.position.set(-0.052, 0.185, 0.128);

  headPivot.add(neck, head, crown, sweep, leftEye, rightEye);

  // Arms
  const shoulderGeo = track(new THREE.SphereGeometry(0.058, 8, 8));
  const upperArmGeo = track(new THREE.CylinderGeometry(0.05, 0.043, 0.23, 8));
  const forearmGeo = track(new THREE.CylinderGeometry(0.041, 0.034, 0.21, 8));
  const handGeo = track(new THREE.SphereGeometry(0.04, 8, 8));

  const buildArm = (sign) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(sign * 0.242, 0.39, 0);
    const shoulder = new THREE.Mesh(shoulderGeo, shirtMat);
    const upper = new THREE.Mesh(upperArmGeo, shirtMat);
    upper.position.y = -0.115;
    upper.castShadow = quality.shadows;
    const fore = new THREE.Mesh(forearmGeo, shirtMat);
    fore.position.y = -0.32;
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.y = -0.445;
    armPivot.add(shoulder, upper, fore, hand);
    bodyPivot.add(armPivot);
    return armPivot;
  };

  const leftArmPivot = buildArm(1);
  const rightArmPivot = buildArm(-1);

  // Articulated Legs
  const thighGeo = track(new THREE.CylinderGeometry(0.07, 0.056, 0.35, 8));
  const kneeGeo = track(new THREE.SphereGeometry(0.054, 8, 8));
  const shinGeo = track(new THREE.CylinderGeometry(0.053, 0.041, 0.32, 8));
  const shoeGeo = track(new THREE.BoxGeometry(0.092, 0.07, 0.185));

  const buildLeg = (sign) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(sign * 0.102, -0.08, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -0.175;
    thigh.castShadow = quality.shadows;

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -0.35;
    const knee = new THREE.Mesh(kneeGeo, pantsMat);
    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.position.y = -0.16;
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.335, 0.036);
    shoe.castShadow = quality.shadows;

    kneePivot.add(knee, shin, shoe);
    legPivot.add(thigh, kneePivot);
    bodyPivot.add(legPivot);
    return { legPivot, kneePivot };
  };

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  scene.add(root);

  let walkPhase = 0;
  let walkWeight = 0;

  const updatePose = (speed, elapsed, dt, reducedMotion) => {
    const isMoving = speed > 0.15;
    walkWeight += ((isMoving ? (reducedMotion ? 0.35 : 1) : 0) - walkWeight) * Math.min(1, dt * 10);
    if (isMoving) {
      walkPhase += dt * (2.8 + speed * 1.9);
    }

    const walkBob = reducedMotion ? 0 : Math.abs(Math.sin(walkPhase)) * 0.025 * walkWeight;
    const idleBreath = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.007 * (1 - walkWeight);
    bodyPivot.position.y = standingY + walkBob + idleBreath;

    const legSwing = Math.sin(walkPhase) * 0.56 * walkWeight;
    leftLeg.legPivot.rotation.x = legSwing;
    rightLeg.legPivot.rotation.x = -legSwing;
    leftLeg.kneePivot.rotation.x = Math.max(0, -Math.sin(walkPhase)) * 0.45 * walkWeight;
    rightLeg.kneePivot.rotation.x = Math.max(0, Math.sin(walkPhase)) * 0.45 * walkWeight;

    leftArmPivot.rotation.x = -legSwing * 0.78;
    rightArmPivot.rotation.x = legSwing * 0.78;
    leftArmPivot.rotation.z = 0.06;
    rightArmPivot.rotation.z = -0.06;

    headPivot.rotation.y = reducedMotion
      ? 0
      : Math.sin(elapsed * 0.75) * 0.12 * (1 - walkWeight * 0.7);
  };

  return {
    root,
    updatePose,
  };
}
