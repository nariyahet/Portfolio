import * as THREE from "three";
import { createHumanRigFactory } from "../../shared/characters/createRealisticHuman";

const PATROL_WAYPOINTS = [
  { x: 4.2, y: 0.16, z: 8.2 },
  { x: 4.2, y: 0.16, z: -12.8 },
  { x: -4.35, y: 0.16, z: -12.8 },
  { x: -4.35, y: 0.16, z: 8.2 },
];

const DEV_PROFILES = [
  { gender: "male", scale: 0.99, tone: 0xd09e7c, hair: 0x1d1917, eye: 0x2f221b, style: "texturedCurls", beard: "none", glasses: false, rolled: true, shirt: 0x6c90ad, pants: 0x2c3645 },
  { gender: "female", scale: 0.95, tone: 0xf0d2be, hair: 0x291c16, eye: 0x456052, style: "sleekPonytail", glasses: "dark", shirt: 0xeef1f4, pants: 0x404854 },
  { gender: "male", scale: 1.01, tone: 0x9b6b4f, hair: 0x171618, eye: 0x241b16, style: "croppedFade", beard: "stubble", shirt: 0x4b5563, pants: 0x222730 },
  { gender: "female", scale: 0.96, tone: 0xe6be9e, hair: 0x633c29, eye: 0x526b5c, style: "shoulderWaves", blazer: true, shirt: 0x8f9aa5, pants: 0x2b313a },
  { gender: "male", scale: 1.0, tone: 0xebd0ba, hair: 0x4f3528, eye: 0x4b6376, style: "sidePart", glasses: "gold", shirt: 0x3b424c, pants: 0x5c6672 },
  { gender: "female", scale: 0.94, tone: 0xc99674, hair: 0x1e1a18, eye: 0x33261d, style: "classicBun", rolled: true, shirt: 0xd7ccc0, pants: 0x282d35 },
  { gender: "male", scale: 1.02, tone: 0xe2b492, hair: 0x2e211b, eye: 0x3c4d5b, style: "pompadourWave", rolled: true, shirt: 0x566b50, pants: 0x242932 },
  { gender: "female", scale: 0.97, tone: 0xf3d8c6, hair: 0x3b2419, eye: 0x3e5669, style: "sleekPonytail", blazer: true, shirt: 0x4d5d6e, pants: 0x20252d },
  { gender: "male", scale: 0.98, tone: 0x936247, hair: 0x161618, eye: 0x211814, style: "croppedFade", glasses: "dark", shirt: 0xc6b097, pants: 0x262b33 },
  { gender: "female", scale: 0.96, tone: 0xe8c3a8, hair: 0x241a16, eye: 0x49352c, style: "shoulderWaves", rolled: true, shirt: 0x627c93, pants: 0x2d333d },
  { gender: "male", scale: 1.01, tone: 0xd8a886, hair: 0x35251c, eye: 0x38281d, style: "sidePart", beard: "stubble", shirt: 0x49352c, pants: 0x353b44 },
  { gender: "female", scale: 0.95, tone: 0xb78464, hair: 0x181515, eye: 0x2b2019, style: "classicBun", glasses: "gold", shirt: 0xeae4db, pants: 0x282d35 },
  { gender: "male", scale: 1.0, tone: 0xedd1bc, hair: 0x5a3b28, eye: 0x4a6572, style: "texturedCurls", rolled: true, shirt: 0x555d68, pants: 0x22262e },
  { gender: "female", scale: 0.97, tone: 0xdeb08e, hair: 0x291d17, eye: 0x3e4e41, style: "sleekPonytail", rolled: true, shirt: 0x7c8f78, pants: 0x2b3038 },
  { gender: "male", scale: 0.99, tone: 0xa47154, hair: 0x19181b, eye: 0x271d16, style: "pompadourWave", glasses: "dark", shirt: 0xd5c4b0, pants: 0x252a33 },
  { gender: "female", scale: 0.95, tone: 0xf1d5c2, hair: 0x4c2f21, eye: 0x52697a, style: "shoulderWaves", blazer: true, shirt: 0x3c4652, pants: 0x1f242c },
];

export function buildCharacters(scene, ctx, quality) {
  const { track, mats } = ctx;
  const factory = createHumanRigFactory(quality, track);

  const buildCharacter = (opts) => {
    const char = factory.createHuman(opts);
    scene.add(char.root);
    return char;
  };

  // ========================
  // 1. VISITOR CHARACTER (Starts indoors inside Entrance Atrium facing Reception & Hall)
  // ========================
  const visitor = buildCharacter({
    x: 0,
    y: 0.16,
    z: 10.6,
    rotY: Math.PI,
    gender: "male",
    heightScale: 1.0,
    faceTone: 0xe8bc9b,
    hairColor: 0x241c17,
    eyeColor: 0x35251a,
    hairStyle: "sidePart",
    facialHair: "none",
    casualCrew: true,
    shortSleeves: true,
    sneakerSole: true,
    shirtMat: factory.makeMat(0x4779ab, { roughness: 0.78, cloth: true }),
    pantsMat: factory.makeMat(0x1f2d45, { roughness: 0.8, cloth: true }),
    shoeMat: factory.makeMat(0x9a5030, { roughness: 0.56 }),
    beltTone: "cognac",
    seated: false,
    idlePhase: 0.3,
    role: "visitor",
  });

  const guard = null;
  const receptionist = null;

  // ========================
  // 2. ALL 16 CENTRAL DEVELOPER WORKSTATIONS (CLUSTER 1 & CLUSTER 2 — ZERO EMPTY DESKS)
  // ========================
  const wsCoords = [];
  [-0.5, -7.9].forEach((iz) => {
    [-1.68, -0.56, 0.56, 1.68].forEach((dz) => {
      wsCoords.push({ x: -1.22, z: iz + dz, rotY: Math.PI / 2 });
      wsCoords.push({ x: 1.02, z: iz + dz, rotY: -Math.PI / 2 });
    });
  });

  const employees = wsCoords.map((spot, idx) => {
    const p = DEV_PROFILES[idx % DEV_PROFILES.length];
    return buildCharacter({
      x: spot.x,
      y: 0.16,
      z: spot.z,
      rotY: spot.rotY,
      gender: p.gender,
      heightScale: p.scale,
      jawWidth: p.gender === "female" ? 0.93 : 1.0,
      faceTone: p.tone,
      lipColor: p.gender === "female" ? 0xbe7367 : 0xc08272,
      hairColor: p.hair,
      eyeColor: p.eye,
      hairStyle: p.style,
      facialHair: p.beard || "none",
      hasGlasses: Boolean(p.glasses),
      glassesStyle: typeof p.glasses === "string" ? p.glasses : "dark",
      hasBlazer: Boolean(p.blazer),
      rolledSleeves: Boolean(p.rolled),
      shirtMat: factory.makeMat(p.shirt, { roughness: 0.65, cloth: true }),
      pantsMat: factory.makeMat(p.pants, { roughness: 0.72, cloth: true }),
      seated: true,
      seatedY: 0.535,
      idlePhase: (idx * 0.67) % 6.28,
      role: "typing",
    });
  });

  // ========================
  // 3. ALL 4 PRIVATE OFFICE DESKS (L1, L3, L4, R1 — EVERY EXECUTIVE DESK OCCUPIED)
  // ========================
  // L1 Front-Left Private Office Principal Architect ([-9.81, +6.85])
  employees.push(
    buildCharacter({
      x: -9.81,
      y: 0.16,
      z: 6.85,
      rotY: Math.PI / 2,
      gender: "male",
      heightScale: 1.0,
      faceTone: 0xc99674,
      hairColor: 0x1a1715,
      eyeColor: 0x2f241c,
      hairStyle: "sidePart",
      hasGlasses: true,
      glassesStyle: "dark",
      hasTie: true,
      tieMat: mats.titanium,
      shirtMat: factory.makeMat(0xdbe2ea, { roughness: 0.64, cloth: true }),
      pantsMat: factory.makeMat(0x232730, { roughness: 0.7, cloth: true }),
      seated: true,
      seatedY: 0.535,
      idlePhase: 2.1,
      role: "typing",
    }),
  );

  // L3 Mid-Rear Left Private Office Engineering Manager ([-9.81, -7.00])
  employees.push(
    buildCharacter({
      x: -9.81,
      y: 0.16,
      z: -7.0,
      rotY: Math.PI / 2,
      gender: "female",
      heightScale: 0.96,
      jawWidth: 0.93,
      faceTone: 0xedd0bc,
      lipColor: 0xc2776b,
      hairColor: 0x422a1e,
      eyeColor: 0x465e53,
      hairStyle: "classicBun",
      hasBlazer: true,
      shirtMat: factory.makeMat(0x6b7c65, { roughness: 0.62, cloth: true }),
      pantsMat: factory.makeMat(0x252a32, { roughness: 0.7, cloth: true }),
      seated: true,
      seatedY: 0.535,
      idlePhase: 3.4,
      role: "typing",
    }),
  );

  // L4 Rear-Left Private Office Cloud Lead ([-9.81, -14.00])
  employees.push(
    buildCharacter({
      x: -9.81,
      y: 0.16,
      z: -14.0,
      rotY: Math.PI / 2,
      gender: "male",
      heightScale: 1.01,
      faceTone: 0xd9a784,
      hairColor: 0x221b18,
      eyeColor: 0x3b2d22,
      hairStyle: "croppedFade",
      facialHair: "stubble",
      rolledSleeves: true,
      shirtMat: factory.makeMat(0x4b5c6e, { roughness: 0.64, cloth: true }),
      pantsMat: factory.makeMat(0x292f38, { roughness: 0.72, cloth: true }),
      seated: true,
      seatedY: 0.535,
      idlePhase: 1.2,
      role: "typing",
    }),
  );

  // R1 Lower-Right Private Office Product Director ([+9.66, +6.85])
  employees.push(
    buildCharacter({
      x: 9.66,
      y: 0.16,
      z: 6.85,
      rotY: -Math.PI / 2,
      gender: "female",
      heightScale: 0.96,
      jawWidth: 0.93,
      faceTone: 0xe6be9e,
      lipColor: 0xbf6c60,
      hairColor: 0x3b261c,
      eyeColor: 0x455a4b,
      hairStyle: "shoulderWaves",
      hasBlazer: true,
      shirtMat: factory.makeMat(0x52616e, { roughness: 0.62, cloth: true }),
      pantsMat: factory.makeMat(0x262b33, { roughness: 0.7, cloth: true }),
      seated: true,
      seatedY: 0.535,
      idlePhase: 4.9,
      role: "typing",
    }),
  );

  // ========================
  // 4. DISTINGUISHED MALE CEO INSIDE GRAND CEO OFFICE R3 ([+10.28, -11.35])
  // ========================
  const ceoChar = buildCharacter({
    x: 10.28,
    y: 0.19,
    z: -11.35,
    rotY: -Math.PI / 2,
    gender: "male",
    heightScale: 1.04,
    jawWidth: 1.02,
    faceTone: 0xe8c3a8,
    lipColor: 0xc27e70,
    hairColor: 0x5c3c29,
    eyeColor: 0x453022,
    hairStyle: "pompadourWave",
    facialHair: "trimmedBeard",
    shirtMat: factory.makeMat(0xf4f1ec, { roughness: 0.6, cloth: true }),
    pantsMat: factory.makeMat(0x1b1e24, { roughness: 0.68, cloth: true }),
    beltTone: "dark",
    seated: true,
    seatedY: 0.535,
    idlePhase: 1.5,
    interactionType: "panel",
    panelId: "contact",
    role: "ceo",
  });
  employees.push(ceoChar);

  // ========================
  // 5. AMBIENT LOUNGE & CORRIDOR STAFF (ALIGNED TO 6,960 SQ FT SOFAS)
  // ========================
  // Male Associate seated in Rear Panoramic Soft Lounge Sofa ([+0.58, -16.08], seatedY 0.562)
  employees.push(
    buildCharacter({
      x: 0.58,
      y: 0.16,
      z: -16.08,
      rotY: 0,
      gender: "male",
      heightScale: 1.01,
      jawWidth: 1.02,
      faceTone: 0x8f6045,
      lipColor: 0x7b4e3c,
      hairColor: 0x18181b,
      eyeColor: 0x241b16,
      hairStyle: "croppedFade",
      facialHair: "stubble",
      shirtMat: factory.makeMat(0x7d8792, { roughness: 0.66, cloth: true }),
      pantsMat: factory.makeMat(0x272c34, { roughness: 0.72, cloth: true }),
      seated: true,
      seatedY: 0.562,
      idlePhase: 3.8,
      role: "lounge",
    }),
  );

  // Female Guest seated in Entrance Visitor Waiting Sofa ([-2.25, +5.85], seatedY 0.562)
  employees.push(
    buildCharacter({
      x: -2.25,
      y: 0.16,
      z: 5.85,
      rotY: Math.PI / 2,
      gender: "female",
      heightScale: 0.97,
      jawWidth: 0.93,
      faceTone: 0xe6be9e,
      lipColor: 0xbe6d61,
      hairColor: 0x6c4330,
      eyeColor: 0x566c4f,
      hairStyle: "shoulderWaves",
      hasBlazer: true,
      shirtMat: factory.makeMat(0xc9b09a, { roughness: 0.64, cloth: true }),
      pantsMat: factory.makeMat(0x2c3645, { roughness: 0.72, cloth: true }),
      beltTone: "cognac",
      seated: true,
      seatedY: 0.562,
      idlePhase: 3.1,
      role: "lounge",
    }),
  );

  // Standing Visitor & Corridor Patrol Staff
  employees.push(
    buildCharacter({
      x: -2.45,
      y: 0.16,
      z: 9.05,
      rotY: 0.45,
      gender: "male",
      heightScale: 1.01,
      faceTone: 0xdab090,
      hairColor: 0x3b2a22,
      eyeColor: 0x3b2b20,
      hairStyle: "sidePart",
      facialHair: "stubble",
      rolledSleeves: true,
      shirtMat: factory.makeMat(0x9b8b7c, { roughness: 0.68, cloth: true }),
      pantsMat: factory.makeMat(0x283240, { roughness: 0.72, cloth: true }),
      beltTone: "cognac",
      seated: false,
      idlePhase: 5.0,
      role: "waiting",
    }),
    buildCharacter({
      x: -2.4,
      y: 0.16,
      z: -4.0,
      rotY: Math.PI * 0.85,
      gender: "female",
      heightScale: 0.96,
      jawWidth: 0.94,
      faceTone: 0x9f6e52,
      lipColor: 0x854e41,
      hairColor: 0x1d1a1a,
      eyeColor: 0x2c2019,
      hairStyle: "classicBun",
      rolledSleeves: true,
      shirtMat: factory.makeMat(0x6e95b2, { roughness: 0.66, cloth: true }),
      pantsMat: factory.makeMat(0x2b3038, { roughness: 0.72, cloth: true }),
      seated: false,
      idlePhase: 1.9,
      role: "conversing",
      lookAtPos: new THREE.Vector3(-1.15, 0.16, -6.22),
    }),
    buildCharacter({
      x: PATROL_WAYPOINTS[0].x,
      y: 0.16,
      z: PATROL_WAYPOINTS[0].z,
      rotY: Math.PI,
      gender: "male",
      heightScale: 1.0,
      faceTone: 0xe3baa0,
      hairColor: 0x222022,
      eyeColor: 0x354352,
      hairStyle: "croppedFade",
      hasTie: true,
      tieMat: mats.titanium,
      shirtMat: factory.makeMat(0xeff2f6, { roughness: 0.65, cloth: true }),
      pantsMat: factory.makeMat(0x2a2f36, { roughness: 0.72, cloth: true }),
      seated: false,
      idlePhase: 0.5,
      role: "patrol",
    }),
  );

  // Immediately initialize seated posture & typing hand placement so frame 0 looks crisp everywhere
  employees.forEach((emp) => {
    if (!emp.seated) return;
    emp.leftLegPivot.rotation.x = -1.48;
    emp.rightLegPivot.rotation.x = -1.48;
    emp.leftKneePivot.rotation.x = 1.46;
    emp.rightKneePivot.rotation.x = 1.46;
    emp.bodyPivot.position.y = emp.seatedY;

    if (emp.role === "typing" || emp.role === "ceo") {
      emp.leftArmPivot.rotation.x = -0.56;
      emp.rightArmPivot.rotation.x = -0.56;
      emp.leftArmPivot.rotation.z = 0.07;
      emp.rightArmPivot.rotation.z = -0.07;
      emp.leftForearmPivot.rotation.x = -1.04;
      emp.rightForearmPivot.rotation.x = -1.04;
    } else {
      emp.leftArmPivot.rotation.x = -0.34;
      emp.rightArmPivot.rotation.x = -0.34;
      emp.leftForearmPivot.rotation.x = -0.72;
      emp.rightForearmPivot.rotation.x = -0.72;
    }
  });

  const interactiveMeshes = [];
  if (ceoChar?.interactiveParts) {
    ceoChar.interactiveParts.forEach((mesh) => {
      mesh.userData = { interactionType: "panel", panelId: "contact" };
      interactiveMeshes.push(mesh);
    });
  }

  return {
    visitor,
    guard,
    receptionist,
    ceo: ceoChar,
    employees,
    interactiveMeshes,
    patrolWaypoints: PATROL_WAYPOINTS,
  };
}
