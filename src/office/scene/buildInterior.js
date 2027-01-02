import * as THREE from "three";
import projects from "../../data/projects";
import { createLuxuryFurnitureFactory } from "../../shared/furniture/createLuxuryFurniture";
import { createWarmOfficeMaterials } from "./createWarmOfficeMaterials";
import { createScreenTextureBank } from "./createScreenTextures";
import { buildCorporateOfficeZones } from "./buildCorporateOfficeZones";
import { buildProjectBoardroom } from "./buildProjectBoardroom";

export function buildInteriorOffice(scene, ctx, quality) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();
  const furniture = ctx.furniture || createLuxuryFurnitureFactory(quality, track);
  const wMats = ctx.warmMats || createWarmOfficeMaterials(track, furniture);
  const screenBank = createScreenTextureBank(track);

  const addBox = (w, h, d, x, y, z, mat, cast = false, receive = true) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    scene.add(mesh);
    return mesh;
  };

  const panelMeshes = [];

  // ========================
  // 0. 6,989.9 SQ FT (23.70m x 27.40m = 649.38 m²) TRAVERTINE FLOOR & WIDE MAIN CORRIDORS
  // ========================
  addBox(23.7, 0.16, 27.4, 0.05, 0.08, -3.7, wMats.floorTile, false, true);

  [-4.35, 4.2].forEach((cx) => {
    addBox(1.86, 0.172, 25.8, cx, 0.088, -3.7, wMats.walkwayCarpet, false, true);
    addBox(0.04, 0.176, 25.8, cx - 0.95, 0.09, -3.7, wMats.champagneGold, false, true);
    addBox(0.04, 0.176, 25.8, cx + 0.95, 0.09, -3.7, wMats.champagneGold, false, true);
  });

  // ========================
  // 1-4. LEFT WING OFFICES & MEETING, LOWER-RIGHT OFFICE, CENTRAL WORKSTATIONS, RECEPTION & LOUNGES
  // ========================
  const corp = buildCorporateOfficeZones({
    scene,
    mats,
    warmMats: wMats,
    track,
    quality,
    furniture,
    screenBank,
    createSignTexture,
  });

  const receptionMeshes = [...(corp.receptionTargets || [])];
  if (corp.meetingPanelMeshes?.length) {
    panelMeshes.push(...corp.meetingPanelMeshes);
  }
  if (corp.doorInteractiveMeshes?.length) {
    panelMeshes.push(...corp.doorInteractiveMeshes);
  }
  if (corp.seatInteractiveMeshes?.length) {
    panelMeshes.push(...corp.seatInteractiveMeshes);
  }

  // ========================
  // 5. MAIN EXECUTIVE CONFERENCE ROOM R2 (654 sq ft)
  // ========================
  const boardroom = buildProjectBoardroom({
    scene,
    furniture,
    track,
    quality,
    projects,
    screenBank,
    shiftX: 0,
    shiftZ: 0,
  });

  // ========================
  // 6. GRAND CEO / BOSS EXECUTIVE OFFICE R3 (766.3 sq ft: x in [5.60..11.90], z in [-17.40..-6.10])
  // ========================
  const ceoIvoryStoneMat = furniture.makeMarbleMat(0xe9ded0, 0xcab69b, 0.25);
  const ceoWarmBeigeMat = furniture.makeFabricMat(0xd5bba5, 0xc4a78f, 0.88);
  const ceoWalnutMat = wMats.walnut;
  const ceoDeepBrownMat = furniture.makeLeatherMat(0x49352c, 0.42);
  const ceoCognacLeatherMat = furniture.makeLeatherMat(0x824d31, 0.42);
  const ceoChampagneGoldMat = wMats.champagneGold;
  const ceoWarmGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xffe4bd }));
  const ceoIvoryBoucleMat = wMats.creamBoucle;

  addBox(5.3, 0.018, 10.4, 8.8, 0.168, -11.75, ceoChampagneGoldMat, false, true);
  addBox(5.16, 0.022, 10.26, 8.8, 0.171, -11.75, ceoIvoryStoneMat, false, true);

  addBox(0.08, 3.35, 11.0, 11.78, 1.84, -11.75, ceoIvoryStoneMat, false, true);
  addBox(0.08, 2.4, 2.9, 11.72, 1.56, -11.35, ceoDeepBrownMat);
  addBox(0.11, 0.05, 2.98, 11.71, 2.78, -11.35, ceoChampagneGoldMat);
  addBox(0.03, 2.1, 0.035, 11.67, 1.56, -12.79, ceoWarmGlowMat, false, false);
  addBox(0.03, 2.1, 0.035, 11.67, 1.56, -9.91, ceoWarmGlowMat, false, false);

  addBox(0.45, 2.25, 1.85, 11.46, 1.28, -15.65, ceoDeepBrownMat);
  for (let sy = 0; sy < 4; sy += 1) {
    const shelfY = 0.54 + sy * 0.48;
    addBox(0.38, 0.04, 1.7, 11.4, shelfY, -15.65, ceoWalnutMat);
    addBox(0.02, 0.012, 1.58, 11.28, shelfY - 0.02, -15.65, ceoWarmGlowMat, false, false);
  }
  const bookColors = [ceoCognacLeatherMat, ceoIvoryStoneMat, ceoChampagneGoldMat, ceoWalnutMat];
  for (let b = 0; b < 6; b += 1) {
    addBox(0.18, 0.21 + (b % 2) * 0.03, 0.065, 11.3, 1.14, -16.17 + b * 0.11, bookColors[b % 4]);
    addBox(0.18, 0.2 + (b % 2) * 0.03, 0.065, 11.3, 1.62, -15.55 + b * 0.11, bookColors[(b + 1) % 4]);
  }
  addBox(0.18, 0.2, 0.2, 11.3, 1.62, -16.1, ceoChampagneGoldMat);

  const ceoWallTex = createSignTexture(
    "HETNARIYA.DEV",
    "EXECUTIVE SUITE · CEO OFFICE",
    "#49352C",
    "#E9DED0",
    "#C5A477",
  );
  const ceoWallSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.1, 0.54)),
    track(new THREE.MeshBasicMaterial({ map: ceoWallTex })),
  );
  ceoWallSign.position.set(11.64, 2.22, -11.35);
  ceoWallSign.rotation.y = -Math.PI / 2;
  ceoWallSign.userData = { interactionType: "panel", panelId: "contact" };
  scene.add(ceoWallSign);
  panelMeshes.push(ceoWallSign);

  addBox(2.9, 0.024, 3.3, 9.75, 0.182, -11.35, ceoChampagneGoldMat, false, true);
  addBox(2.76, 0.028, 3.16, 9.75, 0.186, -11.35, ceoWarmBeigeMat, false, true);

  // Grand Waterfall Ivory Marble & Walnut CEO Desk (top surface y = 0.96)
  const { topMesh: execDesk, frontMesh: execDeskApron } = furniture.buildExecutiveDesk({
    x: 9.65,
    y: 0.19,
    z: -11.35,
    rotY: -Math.PI / 2,
    width: 2.35,
    depth: 0.92,
    topMat: ceoIvoryStoneMat,
    woodMat: ceoWalnutMat,
    trimMat: ceoChampagneGoldMat,
    chairFacingSide: "back",
    parent: scene,
  });

  // Premium Brushed-Aluminum Apple iMac All-in-One Desktop Materials
  const imacSilverMat = furniture.makeMetalMat(0xdce1e8, 0.22, 0.86);
  const imacRearMat = furniture.makeMetalMat(0xc9cfd8, 0.26, 0.82);
  const imacDarkBezelMat = furniture.makeMetalMat(0x16181d, 0.26, 0.34);
  const imacKeyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.32, metalness: 0.08 }),
  );

  // Subtle Dark Leather Desk Mat + Centered Wireless Magic Keyboard & Magic Mouse facing CEO (+X)
  addBox(0.34, 0.008, 0.76, 9.86, 0.964, -11.42, ceoDeepBrownMat);

  const magicKeyboardGroup = new THREE.Group();
  magicKeyboardGroup.position.set(9.87, 0.968, -11.38);
  magicKeyboardGroup.rotation.y = Math.PI / 2 - 0.14;
  const kbdDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.01, 0.125)),
    imacSilverMat,
  );
  kbdDeck.position.set(0, 0.005, 0);
  kbdDeck.rotation.x = 0.04;
  const kbdKeybed = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.34, 0.006, 0.108)),
    imacKeyMat,
  );
  kbdKeybed.position.set(0, 0.01, 0);
  kbdKeybed.rotation.x = 0.04;
  magicKeyboardGroup.add(kbdDeck, kbdKeybed);
  scene.add(magicKeyboardGroup);

  const magicMouseMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.06, 0.015, 0.105)),
    imacKeyMat,
  );
  magicMouseMesh.position.set(9.87, 0.975, -11.68);
  magicMouseMesh.rotation.y = -0.14;
  const magicMouseBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.058, 0.005, 0.102)),
    imacSilverMat,
  );
  magicMouseBase.position.set(9.87, 0.97, -11.68);
  magicMouseBase.rotation.y = -0.14;
  scene.add(magicMouseBase, magicMouseMesh);

  // Sleek 27-inch Apple iMac All-in-One angled on North (-Z) wing of desk so CEO's face stays
  // 100% unobstructed from ALL three client visitor chairs and standing entrance sightlines
  const imacGroup = new THREE.Group();
  imacGroup.position.set(9.5, 0.96, -12.2);
  imacGroup.rotation.y = Math.PI / 2 - 0.56;

  const imacFoot = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.2, 0.009, 0.14)),
    imacSilverMat,
  );
  imacFoot.position.set(0, 0.0045, 0.005);

  const imacStand = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.105, 0.2, 0.014)),
    imacSilverMat,
  );
  imacStand.position.set(0, 0.1, -0.04);
  imacStand.rotation.x = 0.14;

  const imacDisplayBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.62, 0.39, 0.011)),
    imacRearMat,
  );
  imacDisplayBack.position.set(0, 0.3, 0.006);

  const imacLogoBadge = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 16)),
    ceoChampagneGoldMat,
  );
  imacLogoBadge.rotation.x = Math.PI / 2;
  imacLogoBadge.position.set(0, 0.31, -0.001);

  const imacBezel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.608, 0.325, 0.01)),
    imacDarkBezelMat,
  );
  imacBezel.position.set(0, 0.33, 0.011);

  const imacChin = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.612, 0.056, 0.011)),
    imacSilverMat,
  );
  imacChin.position.set(0, 0.14, 0.011);

  const imacScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.582, 0.3)),
    screenBank.ceoMat,
  );
  imacScreen.position.set(0, 0.33, 0.017);

  imacGroup.add(
    imacFoot,
    imacStand,
    imacDisplayBack,
    imacLogoBadge,
    imacBezel,
    imacChin,
    imacScreen,
  );
  scene.add(imacGroup);

  // CEO Ergonomic Executive Chair (Reference Image 8 High-Back Walnut Shell + Cream Leather + Chrome Base)
  const { primaryMesh: ceoChairSeat } = furniture.buildWalnutCreamChair({
    x: 10.28,
    y: 0.19,
    z: -11.35,
    rotY: -Math.PI / 2,
    scale: 0.92,
    highBack: true,
    parent: scene,
  });

  // 3 Reference Image 8 Mid-Back Visitor Executive Chairs facing CEO Desk
  const vChair1 = furniture.buildWalnutCreamChair({
    x: 8.42,
    y: 0.19,
    z: -12.2,
    rotY: Math.PI / 2 - 0.18,
    scale: 0.8,
    highBack: false,
    castShadow: false,
    parent: scene,
  }).primaryMesh;
  const vChair2 = furniture.buildWalnutCreamChair({
    x: 8.42,
    y: 0.19,
    z: -11.35,
    rotY: Math.PI / 2,
    scale: 0.8,
    highBack: false,
    castShadow: false,
    parent: scene,
  }).primaryMesh;
  const vChair3 = furniture.buildWalnutCreamChair({
    x: 8.42,
    y: 0.19,
    z: -10.5,
    rotY: Math.PI / 2 + 0.18,
    scale: 0.8,
    highBack: false,
    castShadow: false,
    parent: scene,
  }).primaryMesh;

  // Grand Full-Scale CEO Executive Sofa Lounge Corner (Image 7 3-Seater Sofa + Matching 1-Seater Sofa)
  addBox(3.55, 0.024, 3.05, 8.95, 0.186, -15.45, ceoWarmBeigeMat, false, true);
  const { primaryMesh: execSofa } = furniture.buildLuxuryExecutiveSofa({
    x: 9.15,
    y: 0.19,
    z: -16.3,
    rotY: 0,
    scale: 1.0,
    seatWidth: 2.75,
    seatDepth: 0.96,
    castShadow: false,
    parent: scene,
  });
  const { primaryMesh: execOneSeater } = furniture.buildLuxuryExecutiveSofa({
    x: 7.45,
    y: 0.19,
    z: -14.85,
    rotY: Math.PI * 0.44,
    scale: 1.0,
    seatWidth: 1.02,
    seatDepth: 0.86,
    oneSeater: true,
    castShadow: false,
    parent: scene,
  });
  const { primaryMesh: execTable } = furniture.buildLuxuryCoffeeTable({
    x: 9.15,
    y: 0.19,
    z: -14.95,
    width: 1.28,
    depth: 0.66,
    height: 0.36,
    topMat: ceoIvoryStoneMat,
    baseMat: ceoChampagneGoldMat,
    woodMat: ceoWalnutMat,
    accentMat: ceoCognacLeatherMat,
    withDecor: true,
    castShadow: false,
    parent: scene,
  });

  addBox(0.1, 0.05, 2.2, 9.65, 3.26, -11.35, ceoChampagneGoldMat, false, false);
  addBox(0.06, 0.022, 2.1, 9.65, 3.23, -11.35, ceoWarmGlowMat, false, false);

  [
    execDesk,
    execDeskApron,
    imacDisplayBack,
    imacBezel,
    imacStand,
    kbdDeck,
    ceoChairSeat,
    execSofa,
    execTable,
    vChair1,
    vChair2,
    vChair3,
  ].forEach((m) => {
    if (!m) return;
    m.userData = { interactionType: "panel", panelId: "contact" };
    panelMeshes.push(m);
  });
  if (execOneSeater) {
    execOneSeater.userData = { interactionType: "seat", seatId: "off-ceo-1seater" };
    panelMeshes.push(execOneSeater);
  }

  // ========================
  // 7. INSTANCED LINEAR CEILING PENDANTS
  // ========================
  const beamCoords = [
    [-4.35, 3.74, 7.2],
    [-4.35, 3.74, 1.5],
    [-4.35, 3.74, -4.5],
    [-4.35, 3.74, -10.5],
    [4.2, 3.74, 7.2],
    [4.2, 3.74, 1.5],
    [4.2, 3.74, -4.5],
    [4.2, 3.74, -10.5],
    [-0.1, 3.74, 7.0],
    [-0.1, 3.74, -0.5],
    [-0.1, 3.74, -7.9],
    [-0.1, 3.74, -15.0],
  ];
  const beamHousingGeo = track(new THREE.BoxGeometry(1.5, 0.06, 0.16));
  const beamDiffuserGeo = track(new THREE.BoxGeometry(1.4, 0.03, 0.11));
  const beamRodGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6));

  const beamHousings = new THREE.InstancedMesh(beamHousingGeo, wMats.bronzeFrame, beamCoords.length);
  const beamDiffusers = new THREE.InstancedMesh(beamDiffuserGeo, wMats.warmLightStrip, beamCoords.length);
  const beamRods = new THREE.InstancedMesh(beamRodGeo, wMats.champagneGold, beamCoords.length * 2);

  beamCoords.forEach(([bx, by, bz], idx) => {
    dummy.position.set(bx, by + 0.025, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beamHousings.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(bx, by - 0.01, bz);
    dummy.updateMatrix();
    beamDiffusers.setMatrixAt(idx, dummy.matrix);

    [-0.56, 0.56].forEach((ox, rIdx) => {
      dummy.position.set(bx + ox, by + 0.15, bz);
      dummy.updateMatrix();
      beamRods.setMatrixAt(idx * 2 + rIdx, dummy.matrix);
    });
  });
  beamHousings.instanceMatrix.needsUpdate = true;
  beamDiffusers.instanceMatrix.needsUpdate = true;
  beamRods.instanceMatrix.needsUpdate = true;
  scene.add(beamHousings, beamDiffusers, beamRods);

  return {
    receptionMeshes,
    panelMeshes,
    projectKiosks: [],
    kioskCoords: [],
    boardroom,
    l2Board: corp.l2Board,
    updateDoors: corp.updateDoors,
    getDoorStates: corp.getDoorStates,
    setDoorManualOverride: corp.setDoorManualOverride,
    toggleDoorManualOverride: corp.toggleDoorManualOverride,
  };
}
