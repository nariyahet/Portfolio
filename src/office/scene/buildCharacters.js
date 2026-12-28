import * as THREE from "three";
import { createHumanRigFactory } from "../../shared/characters/createRealisticHuman";

const PATROL_WAYPOINTS = [
  { x: -1.35, y: 0.16, z: 2.2 },
  { x: -1.35, y: 0.16, z: -7.6 },
  { x: 1.35, y: 0.16, z: -7.6 },
  { x: 1.35, y: 0.16, z: 2.2 },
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
  // 1. VISITOR CHARACTER (Starts outside gate at Entrance walkway)
  // ========================
  const visitor = buildCharacter({
    x: 0,
    y: 0.12,
    z: 19.6,
    rotY: Math.PI,
    gender: "male",
    heightScale: 1.02,
    faceTone: 0xe2b492,
    hairColor: 0x221d1a,
    eyeColor: 0x3b2c22,
    hairStyle: "pompadourWave",
    facialHair: "none",
    shirtMat: factory.makeMat(0x4d5d6e, { roughness: 0.66, cloth: true }),
    pantsMat: factory.makeMat(0x282d35, { roughness: 0.7, cloth: true }),
    beltTone: "dark",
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
    gender: "male",
    heightScale: 1.03,
    jawWidth: 1.04,
    faceTone: 0xefd0ba,
    hairColor: 0x2b2420,
    eyeColor: 0x455a6e,
    hairStyle: "guardCap",
    facialHair: "stubble",
    rolledSleeves: true,
    hasBadge: true,
    shirtMat: factory.makeMat(0xdce3e9, { roughness: 0.64, cloth: true }),
    pantsMat: factory.makeMat(0x252a32, { roughness: 0.7, cloth: true }),
    beltTone: "dark",
    seated: false,
    idlePhase: 1.2,
    interactionType: "gate",
    role: "guard",
  });

  // ========================
  // 3. RECEPTIONIST — Tailored Male Concierge (Seated behind curved Reception Desk [0.35, 0.16, 4.24])
  // ========================
  const receptionist = buildCharacter({
    x: 0.35,
    y: 0.16,
    z: 4.24,
    rotY: 0,
    gender: "male",
    heightScale: 1.0,
    jawWidth: 0.99,
    faceTone: 0xdfb496,
    lipColor: 0xbe7e70,
    hairColor: 0x3b2820,
    eyeColor: 0x3e3024,
    hairStyle: "sidePart",
    facialHair: "none",
    hasBlazer: true,
    hasTie: true,
    hasBadge: true,
    tieMat: factory.makeMat(0x7c4836, { roughness: 0.56, cloth: true }),
    shirtMat: factory.makeMat(0x2f3642, { roughness: 0.58, cloth: true }),
    pantsMat: factory.makeMat(0x222730, { roughness: 0.7, cloth: true }),
    beltTone: "cognac",
    seated: true,
    seatedY: 0.56,
    idlePhase: 2.1,
    interactionType: "reception",
    role: "receptionist",
  });

  // ========================
  // 4. DIVERSE OFFICE EMPLOYEES & VISITORS (No identical duplicates)
  // ========================
  const employees = [
    // [0] Male Workstation Engineer at Desk 1 ([-9.8, 3.0]) — rolled-sleeve Chambray blue shirt + textured curls
    buildCharacter({
      x: -9.8,
      y: 0.16,
      z: 3.0,
      rotY: Math.PI,
      gender: "male",
      heightScale: 0.99,
      faceTone: 0xd09e7c,
      hairColor: 0x1d1917,
      eyeColor: 0x2f221b,
      hairStyle: "texturedCurls",
      rolledSleeves: true,
      shirtMat: factory.makeMat(0x6c90ad, { roughness: 0.68, cloth: true }),
      pantsMat: factory.makeMat(0x2c3645, { roughness: 0.72, cloth: true }),
      seated: true,
      seatedY: 0.575,
      idlePhase: 0.8,
      role: "typing",
    }),
    // [1] Female UI/UX Engineer at Desk 4 ([-6.2, -1.7]) — sleek high ponytail + glasses + ivory blouse
    buildCharacter({
      x: -6.2,
      y: 0.16,
      z: -1.7,
      rotY: Math.PI,
      gender: "female",
      heightScale: 0.95,
      jawWidth: 0.92,
      faceTone: 0xf0d2be,
      lipColor: 0xc2776b,
      hairColor: 0x291c16,
      eyeColor: 0x456052,
      hairStyle: "sleekPonytail",
      hasGlasses: true,
      glassesStyle: "dark",
      shirtMat: factory.makeMat(0xeef1f4, { roughness: 0.65, cloth: true }),
      pantsMat: factory.makeMat(0x404854, { roughness: 0.72, cloth: true }),
      seated: true,
      seatedY: 0.575,
      idlePhase: 2.6,
      role: "typing",
    }),
    // [2] Male Associate in Rear Lounge Sofa ([8.6, -8.52]) — deep skin tone, cropped fade, knit shirt
    buildCharacter({
      x: 8.6,
      y: 0.16,
      z: -8.52,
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
      seatedY: 0.55,
      idlePhase: 3.8,
      role: "lounge",
    }),
    // [3] Male Senior Backend Engineer at Desk 5 ([-9.8, -5.7]) — blazer, gold frames, side-part auburn hair
    buildCharacter({
      x: -9.8,
      y: 0.16,
      z: -5.7,
      rotY: Math.PI,
      gender: "male",
      heightScale: 1.0,
      faceTone: 0xebd0ba,
      hairColor: 0x4f3528,
      eyeColor: 0x4b6376,
      hairStyle: "sidePart",
      hasGlasses: true,
      glassesStyle: "gold",
      hasBlazer: true,
      shirtMat: factory.makeMat(0x3b424c, { roughness: 0.6, cloth: true }),
      pantsMat: factory.makeMat(0x5c6672, { roughness: 0.7, cloth: true }),
      seated: true,
      seatedY: 0.575,
      idlePhase: 4.4,
      role: "typing",
    }),
    // [4] Female Collaborator standing & conversing near Desk 5/6 ([-7.95, -5.55]) — classic bun, warm mocha skin
    buildCharacter({
      x: -7.95,
      y: 0.16,
      z: -5.55,
      rotY: -Math.PI * 0.55,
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
      lookAtPos: new THREE.Vector3(-9.8, 0.16, -5.7),
    }),
    // [5] Female Guest seated in Front Lobby Waiting Sofa ([7.7, 8.15]) — warm sandstone blazer + auburn shoulder waves
    buildCharacter({
      x: 7.7,
      y: 0.16,
      z: 8.15,
      rotY: Math.PI,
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
      seatedY: 0.535,
      idlePhase: 3.1,
      role: "lounge",
    }),
    // [6] Male Standing Visitor in Atrium ([-2.85, 7.65]) — warm taupe rolled-sleeve shirt, espresso hair + cognac belt
    buildCharacter({
      x: -2.85,
      y: 0.16,
      z: 7.65,
      rotY: 0.65,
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
    // [7] Male Associate patrolling scenic center atrium hallway — white shirt & slate tie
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
    // [8] DISTINGUISHED MALE CEO inside Private Luxury Executive Cabin ([-1.6, -14.46]) — Reference Image 1 Style
    buildCharacter({
      x: -1.6,
      y: 0.16,
      z: -14.46,
      rotY: 0,
      gender: "male",
      heightScale: 1.04,
      jawWidth: 1.02,
      faceTone: 0xe8c3a8,
      lipColor: 0xc27e70,
      hairColor: 0x5c3c29,
      eyeColor: 0x453022,
      hairStyle: "pompadourWave",
      facialHair: "trimmedBeard",
      rolledSleeves: true,
      hasWatch: true,
      shirtMat: factory.makeMat(0xf4f1ec, { roughness: 0.6, cloth: true }),
      pantsMat: factory.makeMat(0x2a2f38, { roughness: 0.68, cloth: true }),
      beltTone: "cognac",
      seated: true,
      seatedY: 0.54,
      idlePhase: 1.5,
      interactionType: "panel",
      role: "executive",
    }),
  ];

  // Executive torso/head opens Contact / Executive panel when clicked directly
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
