import * as THREE from "three";

const PATROL_WAYPOINTS = [
  { x: -1.35, y: 0.16, z: 2.2 },
  { x: -1.35, y: 0.16, z: -7.6 },
  { x: 1.35, y: 0.16, z: -7.6 },
  { x: 1.35, y: 0.16, z: 2.2 },
];

export function buildCharacters(scene, ctx, quality) {
  const { track, mats } = ctx;

  // Shared human anatomy geometries (reused across all characters for low draw-call overhead)
  const pelvisGeo = track(new THREE.CylinderGeometry(0.165, 0.158, 0.14, 10));
  const beltGeo = track(new THREE.CylinderGeometry(0.172, 0.172, 0.036, 10));
  const torsoGeo = track(new THREE.CylinderGeometry(0.19, 0.155, 0.44, 10));
  const collarGeo = track(new THREE.CylinderGeometry(0.088, 0.108, 0.06, 10));
  const tieGeo = track(new THREE.BoxGeometry(0.048, 0.24, 0.025));
  const badgeGeo = track(new THREE.BoxGeometry(0.07, 0.08, 0.02));
  const neckGeo = track(new THREE.CylinderGeometry(0.052, 0.066, 0.1, 8));
  const headGeo = track(new THREE.SphereGeometry(0.146, 14, 12));
  const eyeGeo = track(new THREE.SphereGeometry(0.015, 6, 6));

  // Hair & headwear geometries
  const hairCrownGeo = track(new THREE.SphereGeometry(0.154, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6));
  const hairBackCapGeo = track(new THREE.SphereGeometry(0.15, 10, 8, Math.PI * 0.55, Math.PI * 0.9, 0, Math.PI * 0.65));
  const hairTopSweepGeo = track(new THREE.BoxGeometry(0.22, 0.08, 0.24));
  const hairSideBobGeo = track(new THREE.BoxGeometry(0.075, 0.24, 0.21));
  const hairBackBobGeo = track(new THREE.BoxGeometry(0.27, 0.25, 0.09));
  const hairBunGeo = track(new THREE.SphereGeometry(0.082, 10, 8));
  const capCrownGeo = track(new THREE.CylinderGeometry(0.145, 0.156, 0.09, 12));
  const capVisorGeo = track(new THREE.BoxGeometry(0.23, 0.026, 0.14));

  // Arm & Leg articulated geometries
  const shoulderGeo = track(new THREE.SphereGeometry(0.058, 8, 8));
  const upperArmGeo = track(new THREE.CylinderGeometry(0.05, 0.043, 0.23, 8));
  const forearmGeo = track(new THREE.CylinderGeometry(0.041, 0.034, 0.21, 8));
  const handGeo = track(new THREE.SphereGeometry(0.04, 8, 8));

  const thighGeo = track(new THREE.CylinderGeometry(0.07, 0.056, 0.35, 8));
  const kneeGeo = track(new THREE.SphereGeometry(0.054, 8, 8));
  const shinGeo = track(new THREE.CylinderGeometry(0.053, 0.041, 0.32, 8));
  const shoeGeo = track(new THREE.BoxGeometry(0.092, 0.07, 0.185));

  // Shared palette materials (Graphite / Titanium / Ice Silver + tasteful corporate apparel)
  const paletteMats = {
    skinFair: track(new THREE.MeshStandardMaterial({ color: 0xefd0ba, roughness: 0.72, metalness: 0.02 })),
    skinWarm: track(new THREE.MeshStandardMaterial({ color: 0xdfb292, roughness: 0.74, metalness: 0.02 })),
    skinDeep: track(new THREE.MeshStandardMaterial({ color: 0x9c6b4f, roughness: 0.76, metalness: 0.02 })),

    hairDark: track(new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.85, metalness: 0.05 })),
    hairEspresso: track(new THREE.MeshStandardMaterial({ color: 0x3b2c26, roughness: 0.84, metalness: 0.04 })),
    hairSlate: track(new THREE.MeshStandardMaterial({ color: 0x4d5560, roughness: 0.8, metalness: 0.08 })),

    eyeDark: track(new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.4 })),
    shoeDark: track(new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.52, metalness: 0.12 })),
    beltDark: track(new THREE.MeshStandardMaterial({ color: 0x262a31, roughness: 0.55, metalness: 0.18 })),

    shirtWhite: track(new THREE.MeshStandardMaterial({ color: 0xeaf0f5, roughness: 0.68, metalness: 0.04 })),
    shirtIce: track(new THREE.MeshStandardMaterial({ color: 0xdce1e5, roughness: 0.65, metalness: 0.06 })),
    shirtSky: track(new THREE.MeshStandardMaterial({ color: 0x7aa0bd, roughness: 0.68, metalness: 0.05 })),
    shirtSlate: track(new THREE.MeshStandardMaterial({ color: 0x677584, roughness: 0.66, metalness: 0.08 })),
    shirtSteel: track(new THREE.MeshStandardMaterial({ color: 0x89939d, roughness: 0.62, metalness: 0.1 })),
    blazerGraphite: track(new THREE.MeshStandardMaterial({ color: 0x30343b, roughness: 0.58, metalness: 0.14 })),
    blazerCharcoal: track(new THREE.MeshStandardMaterial({ color: 0x3d444e, roughness: 0.6, metalness: 0.12 })),

    pantsCharcoal: track(new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.72, metalness: 0.06 })),
    pantsSlate: track(new THREE.MeshStandardMaterial({ color: 0x424a54, roughness: 0.74, metalness: 0.05 })),
    pantsNavy: track(new THREE.MeshStandardMaterial({ color: 0x2c3645, roughness: 0.72, metalness: 0.06 })),
    pantsTitanium: track(new THREE.MeshStandardMaterial({ color: 0x6e7882, roughness: 0.7, metalness: 0.08 })),
  };

  const buildCharacter = ({
    x,
    y = 0.16,
    z,
    rotY = 0,
    build = "standard", // "standard" | "slim"
    shirtMat,
    sleeveMat,
    forearmMat,
    pantsMat,
    skinMat = paletteMats.skinWarm,
    hairMat = paletteMats.hairDark,
    hairStyle = "shortSidePart",
    hasTie = false,
    tieMat = mats.titanium,
    hasBadge = false,
    seated = false,
    standingY = 0.8,
    seatedY = 0.56,
    idlePhase = 0,
    interactionType = null,
    role = "typing",
    patrolOffset = 0,
    lookAtPos = null,
  }) => {
    const root = new THREE.Group();
    root.position.set(x, y, z);
    root.rotation.y = rotY;

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = seated ? seatedY : standingY;
    root.add(bodyPivot);

    const widthScale = build === "slim" ? 0.88 : 1.0;
    const armOffsetX = 0.242 * widthScale;
    const legOffsetX = 0.102 * widthScale;

    // Pelvis & Belt
    const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
    pelvis.scale.set(1.18 * widthScale, 1, 0.74);
    pelvis.position.y = -0.04;
    pelvis.castShadow = quality.shadows;

    const belt = new THREE.Mesh(beltGeo, paletteMats.beltDark);
    belt.scale.set(1.18 * widthScale, 1, 0.75);
    belt.position.y = 0.015;
    bodyPivot.add(pelvis, belt);

    // Sculpted Torso + Collar
    const torso = new THREE.Mesh(torsoGeo, shirtMat);
    torso.scale.set(1.2 * widthScale, 1, 0.74);
    torso.position.y = 0.22;
    torso.castShadow = quality.shadows;

    const collar = new THREE.Mesh(collarGeo, hasTie ? paletteMats.shirtWhite : shirtMat);
    collar.position.y = 0.45;
    bodyPivot.add(torso, collar);

    if (hasTie) {
      const tie = new THREE.Mesh(tieGeo, tieMat);
      tie.position.set(0, 0.29, 0.135);
      bodyPivot.add(tie);
    }

    if (hasBadge) {
      const badge = new THREE.Mesh(badgeGeo, mats.iceSilver);
      badge.position.set(-0.095, 0.31, 0.138);
      bodyPivot.add(badge);
    }

    // Head Pivot (neck + sculpted oval head + subtle eyes + hairstyle)
    const headPivot = new THREE.Group();
    headPivot.position.y = 0.48;
    bodyPivot.add(headPivot);

    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.y = 0.035;
    const head = new THREE.Mesh(headGeo, skinMat);
    head.scale.set(0.92, 1.07, 0.96);
    head.position.y = 0.18;
    head.castShadow = quality.shadows;
    headPivot.add(neck, head);

    const leftEye = new THREE.Mesh(eyeGeo, paletteMats.eyeDark);
    leftEye.position.set(0.052, 0.185, 0.128);
    const rightEye = new THREE.Mesh(eyeGeo, paletteMats.eyeDark);
    rightEye.position.set(-0.052, 0.185, 0.128);
    headPivot.add(leftEye, rightEye);

    // Stylized low-poly / isometric Hairstyles
    if (hairStyle === "guardCap") {
      const capHair = new THREE.Mesh(hairBackCapGeo, hairMat);
      capHair.position.set(0, 0.185, -0.01);
      const capCrown = new THREE.Mesh(capCrownGeo, paletteMats.blazerGraphite);
      capCrown.position.set(0, 0.285, 0);
      const capBand = new THREE.Mesh(beltGeo, mats.titanium);
      capBand.scale.set(0.86, 0.7, 0.88);
      capBand.position.set(0, 0.245, 0.005);
      const capVisor = new THREE.Mesh(capVisorGeo, paletteMats.shoeDark);
      capVisor.position.set(0, 0.242, 0.135);
      capVisor.rotation.x = 0.14;
      headPivot.add(capHair, capCrown, capBand, capVisor);
    } else {
      const crown = new THREE.Mesh(hairCrownGeo, hairMat);
      crown.scale.set(0.95, 1.06, 0.98);
      crown.position.set(0, 0.195, -0.005);
      const backCap = new THREE.Mesh(hairBackCapGeo, hairMat);
      backCap.position.set(0, 0.185, -0.012);
      headPivot.add(crown, backCap);

      if (hairStyle === "shortSidePart") {
        const sweep = new THREE.Mesh(hairTopSweepGeo, hairMat);
        sweep.position.set(0.015, 0.295, 0.015);
        sweep.rotation.z = -0.14;
        headPivot.add(sweep);
      } else if (hairStyle === "croppedFade") {
        const topCrop = new THREE.Mesh(hairTopSweepGeo, hairMat);
        topCrop.scale.set(0.9, 0.65, 0.88);
        topCrop.position.set(0, 0.29, 0.0);
        headPivot.add(topCrop);
      } else if (hairStyle === "shoulderBob") {
        const leftBob = new THREE.Mesh(hairSideBobGeo, hairMat);
        leftBob.position.set(0.125, 0.14, -0.015);
        const rightBob = new THREE.Mesh(hairSideBobGeo, hairMat);
        rightBob.position.set(-0.125, 0.14, -0.015);
        const backBob = new THREE.Mesh(hairBackBobGeo, hairMat);
        backBob.position.set(0, 0.135, -0.1);
        headPivot.add(leftBob, rightBob, backBob);
      } else if (hairStyle === "topBun") {
        const bun = new THREE.Mesh(hairBunGeo, hairMat);
        bun.position.set(0, 0.28, -0.14);
        headPivot.add(bun);
      }
    }

    // Arms helper (shoulder joint + upper arm + forearm + rounded hand)
    const buildArm = (sideSign) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(sideSign * armOffsetX, 0.39, 0);

      const shoulder = new THREE.Mesh(shoulderGeo, sleeveMat || shirtMat);
      const upperArm = new THREE.Mesh(upperArmGeo, sleeveMat || shirtMat);
      upperArm.position.y = -0.115;
      upperArm.castShadow = quality.shadows;

      const forearm = new THREE.Mesh(forearmGeo, forearmMat || sleeveMat || shirtMat);
      forearm.position.y = -0.32;
      forearm.castShadow = quality.shadows;

      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.y = -0.445;

      armPivot.add(shoulder, upperArm, forearm, hand);
      bodyPivot.add(armPivot);
      return armPivot;
    };

    const leftArmPivot = buildArm(1);
    const rightArmPivot = buildArm(-1);

    // Legs helper (hip pivot -> thigh -> knee pivot -> shin -> dress shoe)
    const buildLeg = (sideSign) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(sideSign * legOffsetX, -0.08, 0);

      const thigh = new THREE.Mesh(thighGeo, pantsMat);
      thigh.position.y = -0.175;
      thigh.castShadow = quality.shadows;
      legPivot.add(thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.y = -0.35;
      legPivot.add(kneePivot);

      const knee = new THREE.Mesh(kneeGeo, pantsMat);
      const shin = new THREE.Mesh(shinGeo, pantsMat);
      shin.position.y = -0.16;
      shin.castShadow = quality.shadows;

      const shoe = new THREE.Mesh(shoeGeo, paletteMats.shoeDark);
      shoe.position.set(0, -0.335, 0.036);
      shoe.castShadow = quality.shadows;

      kneePivot.add(knee, shin, shoe);
      bodyPivot.add(legPivot);
      return { legPivot, kneePivot };
    };

    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);

    const interactiveParts = [torso, pelvis, head];
    if (interactionType) {
      interactiveParts.forEach((mesh) => {
        mesh.userData = { interactionType };
      });
    }

    scene.add(root);

    return {
      root,
      bodyPivot,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot: leftLeg.legPivot,
      rightLegPivot: rightLeg.legPivot,
      leftKneePivot: leftLeg.kneePivot,
      rightKneePivot: rightLeg.kneePivot,
      interactiveParts,
      seated,
      standingY,
      seatedY,
      baseRotY: rotY,
      walkWeight: 0,
      walkPhase: 0,
      idlePhase,
      speed: 0,
      sitBlend: seated ? 1 : 0,
      greetWeight: 0,
      waveWeight: 0,
      role,
      patrolOffset,
      lookAtPos,
    };
  };

  // ========================
  // 1. VISITOR CHARACTER (Starts outside gate at Entrance walkway)
  // ========================
  const visitor = buildCharacter({
    x: 0,
    y: 0.12,
    z: 19.8,
    rotY: Math.PI,
    shirtMat: paletteMats.shirtSlate,
    sleeveMat: paletteMats.shirtSlate,
    forearmMat: paletteMats.shirtSlate,
    pantsMat: paletteMats.pantsCharcoal,
    skinMat: paletteMats.skinWarm,
    hairMat: paletteMats.hairDark,
    hairStyle: "shortSidePart",
    seated: false,
    idlePhase: 0.3,
    role: "visitor",
  });

  // ========================
  // 2. SECURITY GUARD (By Entrance Gate Booth [-3.9, 0.16, 13.3])
  // ========================
  const guard = buildCharacter({
    x: -3.9,
    y: 0.16,
    z: 13.3,
    rotY: 0.45,
    shirtMat: paletteMats.shirtIce,
    sleeveMat: paletteMats.shirtIce,
    forearmMat: paletteMats.skinFair,
    pantsMat: paletteMats.blazerGraphite,
    skinMat: paletteMats.skinFair,
    hairMat: paletteMats.hairDark,
    hairStyle: "guardCap",
    hasBadge: true,
    seated: false,
    idlePhase: 1.2,
    interactionType: "gate",
    role: "guard",
  });

  // ========================
  // 3. RECEPTIONIST (Seated behind luxury curved Reception Desk [0.35, 0.16, 4.24])
  // ========================
  const receptionist = buildCharacter({
    x: 0.35,
    y: 0.16,
    z: 4.24,
    rotY: 0,
    build: "slim",
    shirtMat: paletteMats.blazerGraphite,
    sleeveMat: paletteMats.blazerGraphite,
    forearmMat: paletteMats.blazerGraphite,
    pantsMat: paletteMats.pantsCharcoal,
    skinMat: paletteMats.skinFair,
    hairMat: paletteMats.hairEspresso,
    hairStyle: "shoulderBob",
    seated: true,
    seatedY: 0.56,
    idlePhase: 2.1,
    interactionType: "reception",
    role: "receptionist",
  });

  // ========================
  // 4. OFFICE EMPLOYEES & LOBBY VISITORS (Natural isometric interior cast)
  // ========================
  const employees = [
    // [0] Male Workstation Employee at Desk 1 ([-9.8, 2.2]) — light blue shirt
    buildCharacter({
      x: -9.8,
      y: 0.16,
      z: 3.0,
      rotY: Math.PI,
      shirtMat: paletteMats.shirtSky,
      sleeveMat: paletteMats.shirtSky,
      forearmMat: paletteMats.skinWarm,
      pantsMat: paletteMats.pantsNavy,
      skinMat: paletteMats.skinWarm,
      hairMat: paletteMats.hairDark,
      hairStyle: "croppedFade",
      seated: true,
      seatedY: 0.575,
      idlePhase: 0.8,
      role: "typing",
    }),
    // [1] Female Workstation Employee at Desk 4 ([-6.2, -2.5]) — crisp white blouse
    buildCharacter({
      x: -6.2,
      y: 0.16,
      z: -1.7,
      rotY: Math.PI,
      build: "slim",
      shirtMat: paletteMats.shirtWhite,
      sleeveMat: paletteMats.shirtWhite,
      forearmMat: paletteMats.skinFair,
      pantsMat: paletteMats.pantsSlate,
      skinMat: paletteMats.skinFair,
      hairMat: paletteMats.hairDark,
      hairStyle: "shoulderBob",
      seated: true,
      seatedY: 0.575,
      idlePhase: 2.6,
      role: "typing",
    }),
    // [2] Male Employee in Rear Waiting Lounge Sofa ([8.6, -8.66]) — muted Titanium knit
    buildCharacter({
      x: 8.6,
      y: 0.16,
      z: -8.52,
      rotY: 0,
      shirtMat: paletteMats.shirtSteel,
      sleeveMat: paletteMats.shirtSteel,
      forearmMat: paletteMats.shirtSteel,
      pantsMat: paletteMats.pantsCharcoal,
      skinMat: paletteMats.skinDeep,
      hairMat: paletteMats.hairDark,
      hairStyle: "shortSidePart",
      seated: true,
      seatedY: 0.55,
      idlePhase: 3.8,
      role: "lounge",
    }),
    // [3] Male Workstation Employee at Desk 5 ([-9.8, -6.5]) — Charcoal blazer
    buildCharacter({
      x: -9.8,
      y: 0.16,
      z: -5.7,
      rotY: Math.PI,
      shirtMat: paletteMats.blazerCharcoal,
      sleeveMat: paletteMats.blazerCharcoal,
      forearmMat: paletteMats.blazerCharcoal,
      pantsMat: paletteMats.pantsTitanium,
      skinMat: paletteMats.skinFair,
      hairMat: paletteMats.hairEspresso,
      hairStyle: "shortSidePart",
      seated: true,
      seatedY: 0.575,
      idlePhase: 4.4,
      role: "typing",
    }),
    // [4] Female Collaborator standing & conversing near Desk 5/6 ([-7.95, -5.55])
    buildCharacter({
      x: -7.95,
      y: 0.16,
      z: -5.55,
      rotY: -Math.PI * 0.55,
      build: "slim",
      shirtMat: paletteMats.shirtSky,
      sleeveMat: paletteMats.shirtSky,
      forearmMat: paletteMats.skinDeep,
      pantsMat: paletteMats.pantsCharcoal,
      skinMat: paletteMats.skinDeep,
      hairMat: paletteMats.hairDark,
      hairStyle: "topBun",
      seated: false,
      idlePhase: 1.9,
      role: "conversing",
      lookAtPos: new THREE.Vector3(-9.8, 0.16, -5.7),
    }),
    // [5] Female Visitor seated in Front Lobby Waiting Sofa ([7.7, 8.15])
    buildCharacter({
      x: 7.7,
      y: 0.16,
      z: 8.15,
      rotY: Math.PI,
      build: "slim",
      shirtMat: paletteMats.shirtIce,
      sleeveMat: paletteMats.shirtIce,
      forearmMat: paletteMats.shirtIce,
      pantsMat: paletteMats.pantsNavy,
      skinMat: paletteMats.skinWarm,
      hairMat: paletteMats.hairEspresso,
      hairStyle: "shoulderBob",
      seated: true,
      seatedY: 0.535,
      idlePhase: 3.1,
      role: "lounge",
    }),
    // [6] Standing Visitor near Reception Waiting Atrium ([-2.85, 7.65])
    buildCharacter({
      x: -2.85,
      y: 0.16,
      z: 7.65,
      rotY: 0.65,
      shirtMat: paletteMats.shirtSteel,
      sleeveMat: paletteMats.shirtSteel,
      forearmMat: paletteMats.shirtSteel,
      pantsMat: paletteMats.pantsNavy,
      skinMat: paletteMats.skinWarm,
      hairMat: paletteMats.hairEspresso,
      hairStyle: "shortSidePart",
      seated: false,
      idlePhase: 5.0,
      role: "waiting",
    }),
    // [7] Walking Employee patrolling scenic center atrium hallway
    buildCharacter({
      x: PATROL_WAYPOINTS[0].x,
      y: 0.16,
      z: PATROL_WAYPOINTS[0].z,
      rotY: Math.PI,
      shirtMat: paletteMats.shirtWhite,
      sleeveMat: paletteMats.shirtWhite,
      forearmMat: paletteMats.skinWarm,
      pantsMat: paletteMats.pantsCharcoal,
      skinMat: paletteMats.skinWarm,
      hairMat: paletteMats.hairDark,
      hairStyle: "shortSidePart",
      seated: false,
      idlePhase: 0.5,
      role: "patrol",
    }),
    // [8] Executive / Manager Character inside Private Executive Office ([-1.6, -14.34])
    buildCharacter({
      x: -1.6,
      y: 0.16,
      z: -14.34,
      rotY: 0,
      shirtMat: paletteMats.blazerGraphite,
      sleeveMat: paletteMats.blazerGraphite,
      forearmMat: paletteMats.blazerGraphite,
      pantsMat: paletteMats.pantsCharcoal,
      skinMat: paletteMats.skinWarm,
      hairMat: paletteMats.hairEspresso,
      hairStyle: "shortSidePart",
      hasTie: true,
      tieMat: mats.titanium,
      seated: true,
      seatedY: 0.51,
      idlePhase: 1.5,
      interactionType: "panel",
      role: "executive",
    }),
  ];

  // Executive torso also triggers contact/executive interaction if clicked directly
  employees[8].interactiveParts.forEach((mesh) => {
    mesh.userData = { interactionType: "panel", panelId: "contact" };
  });

  const interactiveMeshes = [
    ...guard.interactiveParts,
    ...receptionist.interactiveParts,
    ...employees[8].interactiveParts,
  ];

  return {
    visitor,
    guard,
    receptionist,
    employees,
    interactiveMeshes,
    patrolWaypoints: PATROL_WAYPOINTS,
  };
}
