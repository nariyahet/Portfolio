import * as THREE from "three";
import { createHumanRigFactory } from "../../shared/characters/createRealisticHuman";

const PATROL_WAYPOINTS = [
  { x: 3.85, y: 0.16, z: 7.4 },
  { x: 3.85, y: 0.16, z: -11.6 },
  { x: -4.1, y: 0.16, z: -11.6 },
  { x: -4.1, y: 0.16, z: 7.4 },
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
  // 1. VISITOR CHARACTER (Starts indoors inside Entrance Atrium facing Grand Office)
  // ========================
  const visitor = buildCharacter({
    x: 0,
    y: 0.16,
    z: 10.6,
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

  const guard = null;
  const receptionist = null;

  // ========================
  // 2. DIVERSE OFFICE EMPLOYEES, EXECUTIVES & VISITORS
  // ========================
  const employees = [
    // [0] Male Engineer seated at Workstation Cluster 1 West ([-1.28, +1.18])
    buildCharacter({
      x: -1.28,
      y: 0.16,
      z: 1.18,
      rotY: Math.PI / 2,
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
      seatedY: 0.555,
      idlePhase: 0.8,
      role: "typing",
    }),
    // [1] Female UI/UX Engineer seated at Workstation Cluster 1 East ([+1.08, -1.06])
    buildCharacter({
      x: 1.08,
      y: 0.16,
      z: -1.06,
      rotY: -Math.PI / 2,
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
      seatedY: 0.555,
      idlePhase: 2.6,
      role: "typing",
    }),
    // [2] Male Associate seated in Rear Panoramic Soft Lounge Sofa ([0.55, -14.70])
    buildCharacter({
      x: 0.55,
      y: 0.16,
      z: -14.7,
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
      seatedY: 0.525,
      idlePhase: 3.8,
      role: "lounge",
    }),
    // [3] Male Senior Backend Engineer seated at Workstation Cluster 2 West ([-1.28, -7.34])
    buildCharacter({
      x: -1.28,
      y: 0.16,
      z: -7.34,
      rotY: Math.PI / 2,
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
      seatedY: 0.555,
      idlePhase: 4.4,
      role: "typing",
    }),
    // [4] Female Collaborator standing in Cross-Corridor between Cluster 1 & 2 ([-2.10, -4.00])
    buildCharacter({
      x: -2.1,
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
      lookAtPos: new THREE.Vector3(-1.28, 0.16, -7.34),
    }),
    // [5] Female Guest seated in Entrance Visitor Waiting Sofa ([-2.05, +5.65])
    buildCharacter({
      x: -2.05,
      y: 0.16,
      z: 5.65,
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
      seatedY: 0.525,
      idlePhase: 3.1,
      role: "lounge",
    }),
    // [6] Male Standing Visitor beside Entrance Foyer ([-2.20, +9.15], clear of all paths)
    buildCharacter({
      x: -2.2,
      y: 0.16,
      z: 9.15,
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
    // [7] Male Associate patrolling wide East/West Corridors — white shirt & slate tie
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
    // [8] DISTINGUISHED MALE CEO inside Grand CEO Office R3 ([+9.35, -10.50])
    buildCharacter({
      x: 9.35,
      y: 0.19,
      z: -10.5,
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
      rolledSleeves: true,
      hasWatch: true,
      shirtMat: factory.makeMat(0xf4f1ec, { roughness: 0.6, cloth: true }),
      pantsMat: factory.makeMat(0x2a2f38, { roughness: 0.68, cloth: true }),
      beltTone: "cognac",
      seated: true,
      seatedY: 0.555,
      idlePhase: 1.5,
      interactionType: "panel",
      panelId: "contact",
      role: "ceo",
    }),
    // [9] Male Director seated inside L1 Front-Left Private Office ([-9.05, +6.85])
    buildCharacter({
      x: -9.05,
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
    // [10] Female Principal Lead seated inside R1 Lower-Right Private Office ([+8.95, +6.85])
    buildCharacter({
      x: 8.95,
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
  ];

  // Put seated characters cleanly into seated posture immediately
  employees.forEach((emp) => {
    if (!emp.seated) return;
    emp.leftLegPivot.rotation.x = -1.48;
    emp.rightLegPivot.rotation.x = -1.48;
    emp.leftKneePivot.rotation.x = 1.46;
    emp.rightKneePivot.rotation.x = 1.46;
    emp.bodyPivot.position.y = emp.seatedY;
  });

  // Collect CEO clickable meshes for direct contact interaction
  const interactiveMeshes = [];
  if (employees[8]?.interactiveParts) {
    employees[8].interactiveParts.forEach((mesh) => {
      mesh.userData = { interactionType: "panel", panelId: "contact" };
      interactiveMeshes.push(mesh);
    });
  }

  return {
    visitor,
    guard,
    receptionist,
    employees,
    interactiveMeshes,
    patrolWaypoints: PATROL_WAYPOINTS,
  };
}
