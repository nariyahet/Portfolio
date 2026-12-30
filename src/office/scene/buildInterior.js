import * as THREE from "three";
import projects from "../../data/projects";
import { createLuxuryFurnitureFactory } from "../../shared/furniture/createLuxuryFurniture";
import { createWarmOfficeMaterials } from "./createWarmOfficeMaterials";
import { buildCorporateOfficeZones } from "./buildCorporateOfficeZones";
import { buildProjectBoardroom } from "./buildProjectBoardroom";

export function buildInteriorOffice(scene, ctx, quality) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();
  const furniture = ctx.furniture || createLuxuryFurnitureFactory(quality, track);
  const wMats = ctx.warmMats || createWarmOfficeMaterials(track, furniture);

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
  // 0. 5,877 SQ FT (21.00m x 26.00m = 546.00 m²) TRAVERTINE FLOOR & WIDE 2.3-2.4m MAIN CORRIDORS
  //    x in [-10.50..+10.50] (21.00m / 68.9 ft), z in [-16.10..+9.90] (26.00m / 85.3 ft)
  // ========================
  addBox(21.0, 0.16, 26.0, 0, 0.08, -3.1, wMats.floorTile, false, true);

  // Twin Champagne-bordered corridor runners down Left (x = -4.10, width 1.65m) & Right (x = +3.85, width 1.65m)
  [-4.1, 3.85].forEach((cx) => {
    addBox(1.64, 0.172, 24.4, cx, 0.088, -3.1, wMats.walkwayCarpet, false, true);
    addBox(0.04, 0.176, 24.4, cx - 0.84, 0.09, -3.1, wMats.champagneGold, false, true);
    addBox(0.04, 0.176, 24.4, cx + 0.84, 0.09, -3.1, wMats.champagneGold, false, true);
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
  });

  const receptionMeshes = [...(corp.receptionTargets || [])];

  // ========================
  // 5. MAIN EXECUTIVE CONFERENCE ROOM R2 (556 sq ft, x in [+5.00..+10.50], z in [-5.60..+3.80])
  // ========================
  const boardroom = buildProjectBoardroom({
    scene,
    furniture,
    track,
    quality,
    projects,
    shiftX: 0,
    shiftZ: 0,
  });

  // ========================
  // 6. GRAND CEO / BOSS EXECUTIVE OFFICE R3 (621 sq ft, x in [+5.00..+10.50], z in [-16.10..-5.60])
  // ========================
  const ceoIvoryStoneMat = furniture.makeMarbleMat(0xe9ded0, 0xcab69b, 0.25);
  const ceoWarmBeigeMat = furniture.makeFabricMat(0xd5bba5, 0xc4a78f, 0.88);
  const ceoWalnutMat = wMats.walnut;
  const ceoDeepBrownMat = furniture.makeLeatherMat(0x49352c, 0.42);
  const ceoCognacLeatherMat = furniture.makeLeatherMat(0x824d31, 0.42);
  const ceoChampagneGoldMat = wMats.champagneGold;
  const ceoWarmGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xffe4bd }));
  const ceoIvoryBoucleMat = wMats.creamBoucle;

  // Honed Ivory Marble Floor Inlay framed in Champagne Gold across CEO Suite R3
  addBox(4.7, 0.018, 9.2, 7.8, 0.168, -10.85, ceoChampagneGoldMat, false, true);
  addBox(4.56, 0.022, 9.06, 7.8, 0.171, -10.85, ceoIvoryStoneMat, false, true);

  // East Architectural Feature Wall inside CEO Suite (x = +10.40)
  addBox(0.08, 3.35, 9.6, 10.4, 1.84, -10.85, ceoIvoryStoneMat, false, true);
  addBox(0.08, 2.4, 2.9, 10.34, 1.56, -10.5, ceoDeepBrownMat);
  addBox(0.11, 0.05, 2.98, 10.33, 2.78, -10.5, ceoChampagneGoldMat);
  addBox(0.03, 2.1, 0.035, 10.29, 1.56, -11.94, ceoWarmGlowMat, false, false);
  addBox(0.03, 2.1, 0.035, 10.29, 1.56, -9.06, ceoWarmGlowMat, false, false);

  // Built-In Illuminated Walnut Bookshelf (z = -14.60, x = +10.08)
  addBox(0.45, 2.25, 1.85, 10.12, 1.28, -14.6, ceoDeepBrownMat);
  for (let sy = 0; sy < 4; sy += 1) {
    const shelfY = 0.54 + sy * 0.48;
    addBox(0.38, 0.04, 1.7, 10.06, shelfY, -14.6, ceoWalnutMat);
    addBox(0.02, 0.012, 1.58, 9.94, shelfY - 0.02, -14.6, ceoWarmGlowMat, false, false);
  }
  const bookColors = [ceoCognacLeatherMat, ceoIvoryStoneMat, ceoChampagneGoldMat, ceoWalnutMat];
  for (let b = 0; b < 6; b += 1) {
    addBox(0.18, 0.21 + (b % 2) * 0.03, 0.065, 9.96, 1.14, -15.12 + b * 0.11, bookColors[b % 4]);
    addBox(0.18, 0.2 + (b % 2) * 0.03, 0.065, 9.96, 1.62, -14.5 + b * 0.11, bookColors[(b + 1) % 4]);
  }
  addBox(0.18, 0.2, 0.2, 9.96, 1.62, -15.05, ceoChampagneGoldMat);

  // Architectural Executive Suite Emblem behind CEO Desk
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
  ceoWallSign.position.set(10.28, 2.22, -10.5);
  ceoWallSign.rotation.y = -Math.PI / 2;
  ceoWallSign.userData = { interactionType: "panel", panelId: "contact" };
  scene.add(ceoWallSign);
  panelMeshes.push(ceoWallSign);

  // Woven Sand-Beige Rug under Grand CEO Desk
  addBox(2.8, 0.024, 3.2, 8.65, 0.182, -10.5, ceoChampagneGoldMat, false, true);
  addBox(2.66, 0.028, 3.06, 8.65, 0.186, -10.5, ceoWarmBeigeMat, false, true);

  // Grand Waterfall Ivory Marble & Walnut CEO Desk (2.35m x 0.92m facing West -X)
  const { topMesh: execDesk, frontMesh: execDeskApron } = furniture.buildExecutiveDesk({
    x: 8.55,
    y: 0.19,
    z: -10.5,
    rotY: -Math.PI / 2,
    width: 2.35,
    depth: 0.92,
    topMat: ceoIvoryStoneMat,
    woodMat: ceoWalnutMat,
    trimMat: ceoChampagneGoldMat,
    chairFacingSide: "back",
    parent: scene,
  });

  // Executive Desk Blotter, Monitor & Laptop
  addBox(0.42, 0.012, 0.82, 8.62, 0.96, -10.5, ceoDeepBrownMat);
  addBox(0.15, 0.02, 0.24, 8.58, 0.97, -10.95, ceoCognacLeatherMat);
  addBox(0.06, 0.08, 0.06, 8.34, 0.99, -10.02, ceoChampagneGoldMat);

  const monGroup = new THREE.Group();
  monGroup.position.set(8.42, 0.958, -9.72);
  monGroup.rotation.y = Math.PI / 2 - 0.34;
  const monFoot = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.016, 0.12)), ceoChampagneGoldMat);
  monFoot.position.set(0, 0.008, 0);
  const monNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.22, 0.04)), wMats.bronzeFrame);
  monNeck.position.set(0, 0.12, -0.015);
  const execMonitor = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.35, 0.03)), wMats.monitorBody);
  execMonitor.position.set(0, 0.26, 0.01);
  const monScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.29, 0.01)), wMats.screenGlow);
  monScreen.position.set(0, 0.26, 0.026);
  monGroup.add(monFoot, monNeck, execMonitor, monScreen);
  scene.add(monGroup);

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(8.46, 0.958, -11.25);
  laptopGroup.rotation.y = Math.PI / 2 + 0.4;
  const laptopBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.014, 0.22)), ceoChampagneGoldMat);
  laptopBase.position.set(0, 0.007, 0);
  const laptopHinge = new THREE.Group();
  laptopHinge.position.set(0, 0.014, -0.1);
  laptopHinge.rotation.x = -0.26;
  const laptopLidShell = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.2, 0.012)), wMats.bronzeFrame);
  laptopLidShell.position.set(0, 0.1, 0);
  const laptopDisplay = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.17, 0.008)), wMats.screenGlow);
  laptopDisplay.position.set(0, 0.1, 0.006);
  laptopHinge.add(laptopLidShell, laptopDisplay);
  laptopGroup.add(laptopBase, laptopHinge);
  scene.add(laptopGroup);

  // CEO High-Back Ergonomic Executive Chair
  const { primaryMesh: ceoChairSeat } = furniture.buildExecutiveChair({
    x: 9.35,
    y: 0.19,
    z: -10.5,
    rotY: -Math.PI / 2,
    scale: 0.9,
    outerMat: ceoDeepBrownMat,
    cushionMat: ceoIvoryBoucleMat,
    metalMat: ceoChampagneGoldMat,
    highBack: true,
    parent: scene,
  });

  // 3 Cognac-Leather Visitor Chairs facing CEO Desk (wide circulation behind & around)
  const vChair1 = furniture.buildVisitorArmchair({
    x: 7.35,
    y: 0.19,
    z: -11.35,
    rotY: Math.PI / 2 - 0.18,
    scale: 0.86,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    castShadow: false,
    parent: scene,
  }).primaryMesh;
  const vChair2 = furniture.buildVisitorArmchair({
    x: 7.35,
    y: 0.19,
    z: -10.5,
    rotY: Math.PI / 2,
    scale: 0.86,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    castShadow: false,
    parent: scene,
  }).primaryMesh;
  const vChair3 = furniture.buildVisitorArmchair({
    x: 7.35,
    y: 0.19,
    z: -9.65,
    rotY: Math.PI / 2 + 0.18,
    scale: 0.86,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    castShadow: false,
    parent: scene,
  }).primaryMesh;

  // Grand CEO Luxury Sofa Lounge Corner (z in [-15.4..-13.2])
  addBox(2.4, 0.024, 2.2, 8.2, 0.186, -14.4, ceoWarmBeigeMat, false, true);
  const { primaryMesh: execSofa } = furniture.buildCurvedLoungeSofa({
    x: 8.25,
    y: 0.19,
    z: -15.05,
    rotY: 0,
    scale: 0.84,
    upholsteryMat: ceoIvoryBoucleMat,
    baseMat: ceoChampagneGoldMat,
    pillowMats: [ceoCognacLeatherMat, ceoDeepBrownMat, ceoWarmBeigeMat],
    seatWidth: 2.35,
    seatDepth: 0.86,
    pillowCount: 3,
    castShadow: false,
    parent: scene,
  });
  const { primaryMesh: execTable } = furniture.buildLuxuryCoffeeTable({
    x: 8.25,
    y: 0.19,
    z: -13.95,
    width: 1.0,
    depth: 0.56,
    height: 0.35,
    topMat: ceoIvoryStoneMat,
    baseMat: ceoChampagneGoldMat,
    woodMat: ceoWalnutMat,
    accentMat: ceoCognacLeatherMat,
    withDecor: true,
    castShadow: false,
    parent: scene,
  });

  // Champagne-Gold Executive Chandelier Linear Fixture above CEO Desk
  addBox(0.1, 0.05, 2.2, 8.55, 3.26, -10.5, ceoChampagneGoldMat, false, false);
  addBox(0.06, 0.022, 2.1, 8.55, 3.23, -10.5, ceoWarmGlowMat, false, false);

  [
    execDesk,
    execDeskApron,
    execMonitor,
    laptopBase,
    laptopLidShell,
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

  // ========================
  // 7. INSTANCED LINEAR CEILING PENDANTS ACROSS CORRIDORS & CENTRAL HALL
  // ========================
  const beamCoords = [
    [-4.1, 3.74, 7.2],
    [-4.1, 3.74, 1.5],
    [-4.1, 3.74, -4.5],
    [-4.1, 3.74, -10.5],
    [3.85, 3.74, 7.2],
    [3.85, 3.74, 1.5],
    [3.85, 3.74, -4.5],
    [3.85, 3.74, -10.5],
    [-0.1, 3.74, 7.0],
    [-0.1, 3.74, -0.5],
    [-0.1, 3.74, -7.9],
    [-0.1, 3.74, -13.9],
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
  };
}
