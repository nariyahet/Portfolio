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

  const addBox = (w, h, d, x, y, z, mat, cast = true, receive = true) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = quality.shadows && cast;
    mesh.receiveShadow = quality.shadows && receive;
    scene.add(mesh);
    return mesh;
  };

  const panelMeshes = [];

  const createZoneDisplayBoard = (
    x,
    z,
    rotY,
    title,
    subtitle,
    bgHex,
    accentHex,
    borderHex,
    panelId,
  ) => {
    const group = new THREE.Group();
    group.position.set(x, 0.16, z);
    group.rotation.y = rotY;

    const stand = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.75, 0.72, 0.62)),
      wMats.bronzeFrame,
    );
    stand.position.y = 0.36;
    stand.castShadow = quality.shadows;
    stand.userData = { interactionType: "panel", panelId };

    const trim = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.8, 0.06, 0.68)),
      wMats.champagneGold,
    );
    trim.position.y = 0.72;
    trim.userData = { interactionType: "panel", panelId };

    const frame = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.72, 0.98, 0.08)),
      wMats.monitorBody,
    );
    frame.position.set(0, 1.28, -0.1);
    frame.rotation.x = -0.14;
    frame.castShadow = quality.shadows;
    frame.userData = { interactionType: "panel", panelId };

    const tex = createSignTexture(title, subtitle, bgHex, accentHex, borderHex);
    const screen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.58, 0.84)),
      track(new THREE.MeshBasicMaterial({ map: tex })),
    );
    screen.position.set(0, 1.28, -0.055);
    screen.rotation.x = -0.14;
    screen.userData = { interactionType: "panel", panelId };

    group.add(stand, trim, frame, screen);
    scene.add(group);
    panelMeshes.push(stand, trim, frame, screen);
    return group;
  };

  // ========================
  // 0. SPACIOUS 2,197 SQ FT (12.60m x 16.20m = 204.12 m²) TRAVERTINE FLOOR & DUAL CORRIDORS
  //    x in [-6.30..+6.30] (12.60m wide), z in [-6.30..+9.90] (16.20m deep)
  // ========================
  addBox(12.6, 0.16, 16.2, 0, 0.08, 1.8, wMats.floorTile, false, true);

  // Twin Champagne-trimmed walkway runners along West (-1.78) & East (+1.58) Open Corridors
  [-1.78, 1.58].forEach((cx) => {
    addBox(1.08, 0.172, 14.8, cx, 0.088, 1.7, wMats.walkwayCarpet, false, true);
    addBox(0.035, 0.176, 14.8, cx - 0.56, 0.09, 1.7, wMats.champagneGold, false, true);
    addBox(0.035, 0.176, 14.8, cx + 0.56, 0.09, 1.7, wMats.champagneGold, false, true);
  });

  const receptionMeshes = [];

  // ========================
  // 1-4. CORPORATE CABINS, WORKSTATIONS, SKILLS HUB & LOUNGES
  // ========================
  const corp = buildCorporateOfficeZones({
    scene,
    mats,
    warmMats: wMats,
    track,
    quality,
    furniture,
    createZoneDisplayBoard,
  });
  corp.skillsTargets.forEach((m) => {
    if (!m) return;
    m.userData = { interactionType: "panel", panelId: "skills" };
    panelMeshes.push(m);
  });
  corp.servicesTargets.forEach((m) => {
    if (!m) return;
    m.userData = { interactionType: "panel", panelId: "services-experience" };
    panelMeshes.push(m);
  });

  // ========================
  // 5. LARGE EXECUTIVE PROJECT PRESENTATION BOARDROOM (E3: x in [+2.30..+6.30], z in [-0.60..+6.40])
  // ========================
  const projectKiosks = [];
  const kioskCoords = [];
  const boardroom = buildProjectBoardroom({
    scene,
    furniture,
    mats,
    track,
    quality,
    projects,
    panelMeshes,
    shiftX: 0,
    shiftZ: 0,
  });

  // ========================
  // 6. SPACIOUS CORNER CEO EXECUTIVE PENTHOUSE CABIN (E4: x in [+2.30..+6.30], z in [-6.30..-0.60], 22.8 m²)
  // ========================
  const ceoIvoryStoneMat = furniture.makeMarbleMat(0xe9ded0, 0xcab69b, 0.25);
  const ceoWarmBeigeMat = furniture.makeFabricMat(0xd5bba5, 0xc4a78f, 0.88);
  const ceoWalnutMat = wMats.walnut;
  const ceoDeepBrownMat = furniture.makeLeatherMat(0x49352c, 0.42);
  const ceoCognacLeatherMat = furniture.makeLeatherMat(0x824d31, 0.42);
  const ceoChampagneGoldMat = wMats.champagneGold;
  const ceoWarmGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xffe4bd }));
  const ceoIvoryBoucleMat = wMats.creamBoucle;

  // Honed Ivory Marble Floor Inlay framed in Champagne Gold inside Room E4
  addBox(3.5, 0.018, 5.1, 4.3, 0.168, -3.45, ceoChampagneGoldMat, false, true);
  addBox(3.38, 0.022, 4.98, 4.3, 0.171, -3.45, ceoIvoryStoneMat, false, true);

  // East Feature Wall inside CEO Suite (x = 6.22)
  addBox(0.08, 2.55, 5.2, 6.22, 1.44, -3.45, ceoIvoryStoneMat, false, true);
  addBox(0.08, 2.15, 2.15, 6.17, 1.42, -3.1, ceoDeepBrownMat);
  addBox(0.11, 0.05, 2.22, 6.16, 2.52, -3.1, ceoChampagneGoldMat);
  addBox(0.03, 1.94, 0.035, 6.12, 1.42, -4.16, ceoWarmGlowMat, false, false);
  addBox(0.03, 1.94, 0.035, 6.12, 1.42, -2.04, ceoWarmGlowMat, false, false);

  // Built-In Illuminated Walnut Bookshelf (z = -5.25)
  addBox(0.4, 2.1, 1.35, 6.02, 1.2, -5.25, ceoDeepBrownMat);
  for (let sy = 0; sy < 4; sy += 1) {
    const shelfY = 0.52 + sy * 0.44;
    addBox(0.34, 0.04, 1.22, 5.98, shelfY, -5.25, ceoWalnutMat);
    addBox(0.02, 0.012, 1.12, 5.88, shelfY - 0.02, -5.25, ceoWarmGlowMat, false, false);
  }
  const bookColors = [ceoCognacLeatherMat, ceoIvoryStoneMat, ceoChampagneGoldMat, ceoWalnutMat];
  for (let b = 0; b < 5; b += 1) {
    addBox(0.18, 0.21 + (b % 2) * 0.03, 0.06, 5.88, 1.08, -5.66 + b * 0.1, bookColors[b % 4]);
    addBox(0.18, 0.2 + (b % 2) * 0.03, 0.06, 5.88, 1.52, -5.18 + b * 0.1, bookColors[(b + 1) % 4]);
  }
  addBox(0.17, 0.19, 0.19, 5.88, 1.52, -5.56, ceoChampagneGoldMat);

  // Prominent CEO Executive Branding facing West (-X) across CEO Desk
  const ceoWallTex = createSignTexture(
    "HETNARIYA.DEV",
    "EXECUTIVE SUITE · CEO CABIN",
    "#49352C",
    "#E9DED0",
    "#C5A477",
  );
  const ceoWallSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.85, 0.5)),
    track(new THREE.MeshBasicMaterial({ map: ceoWallTex })),
  );
  ceoWallSign.position.set(6.11, 2.02, -3.1);
  ceoWallSign.rotation.y = -Math.PI / 2;
  ceoWallSign.userData = { interactionType: "panel", panelId: "contact" };
  scene.add(ceoWallSign);
  panelMeshes.push(ceoWallSign);

  // Woven Sand-Beige Rug under CEO Desk
  addBox(2.2, 0.024, 2.5, 4.85, 0.182, -3.1, ceoChampagneGoldMat, false, true);
  addBox(2.08, 0.028, 2.38, 4.85, 0.186, -3.1, ceoWarmBeigeMat, false, true);

  // Luxury Waterfall Ivory Marble & Walnut Executive Desk facing West (-X)
  const { topMesh: execDesk, frontMesh: execDeskApron } = furniture.buildExecutiveDesk({
    x: 4.85,
    y: 0.19,
    z: -3.1,
    rotY: -Math.PI / 2,
    width: 2.05,
    depth: 0.82,
    topMat: ceoIvoryStoneMat,
    woodMat: ceoWalnutMat,
    trimMat: ceoChampagneGoldMat,
    chairFacingSide: "back",
    parent: scene,
  });

  // Desk Blotter, Monitor & Laptop arranged along Wings
  addBox(0.38, 0.012, 0.72, 4.92, 0.96, -3.1, ceoDeepBrownMat);
  addBox(0.14, 0.02, 0.22, 4.88, 0.97, -3.45, ceoCognacLeatherMat);
  addBox(0.06, 0.08, 0.06, 4.66, 0.99, -2.68, ceoChampagneGoldMat);

  const monGroup = new THREE.Group();
  monGroup.position.set(4.74, 0.958, -2.42);
  monGroup.rotation.y = Math.PI / 2 - 0.36;
  const monFoot = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.016, 0.12)), ceoChampagneGoldMat);
  monFoot.position.set(0, 0.008, 0);
  const monNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.22, 0.04)), wMats.bronzeFrame);
  monNeck.position.set(0, 0.12, -0.015);
  const execMonitor = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.32, 0.03)), wMats.monitorBody);
  execMonitor.position.set(0, 0.25, 0.01);
  const monScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.26, 0.01)), wMats.screenGlow);
  monScreen.position.set(0, 0.25, 0.026);
  monGroup.add(monFoot, monNeck, execMonitor, monScreen);
  scene.add(monGroup);

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(4.78, 0.958, -3.76);
  laptopGroup.rotation.y = Math.PI / 2 + 0.42;
  const laptopBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.014, 0.2)), ceoChampagneGoldMat);
  laptopBase.position.set(0, 0.007, 0);
  const laptopHinge = new THREE.Group();
  laptopHinge.position.set(0, 0.014, -0.095);
  laptopHinge.rotation.x = -0.26;
  const laptopLidShell = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.19, 0.012)), wMats.bronzeFrame);
  laptopLidShell.position.set(0, 0.095, 0);
  const laptopDisplay = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.16, 0.008)), wMats.screenGlow);
  laptopDisplay.position.set(0, 0.095, 0.006);
  laptopHinge.add(laptopLidShell, laptopDisplay);
  laptopGroup.add(laptopBase, laptopHinge);
  scene.add(laptopGroup);

  // CEO Ergonomic Executive Chair (facing -X West)
  const { primaryMesh: ceoChairSeat } = furniture.buildExecutiveChair({
    x: 5.5,
    y: 0.19,
    z: -3.1,
    rotY: -Math.PI / 2,
    scale: 0.86,
    outerMat: ceoDeepBrownMat,
    cushionMat: ceoIvoryBoucleMat,
    metalMat: ceoChampagneGoldMat,
    highBack: true,
    parent: scene,
  });

  // Twin Cognac-Leather Visitor Chairs facing +X East toward CEO (wide 1.3m clearance to glass door)
  const { primaryMesh: vChair1 } = furniture.buildVisitorArmchair({
    x: 4.02,
    y: 0.19,
    z: -3.6,
    rotY: Math.PI / 2 - 0.18,
    scale: 0.84,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    parent: scene,
  });
  const { primaryMesh: vChair2 } = furniture.buildVisitorArmchair({
    x: 4.02,
    y: 0.19,
    z: -2.6,
    rotY: Math.PI / 2 + 0.18,
    scale: 0.84,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    parent: scene,
  });

  // Executive Sofa Lounge Corner in Top-Right Bay (z = -6.0..-4.3)
  addBox(2.05, 0.024, 1.75, 4.35, 0.186, -5.2, ceoWarmBeigeMat, false, true);
  const { primaryMesh: execSofa } = furniture.buildCurvedLoungeSofa({
    x: 4.35,
    y: 0.19,
    z: -5.65,
    rotY: 0,
    scale: 0.78,
    upholsteryMat: ceoIvoryBoucleMat,
    baseMat: ceoChampagneGoldMat,
    pillowMats: [ceoCognacLeatherMat, ceoDeepBrownMat, ceoWarmBeigeMat],
    seatWidth: 2.1,
    seatDepth: 0.82,
    pillowCount: 3,
    parent: scene,
  });
  const { primaryMesh: execTable } = furniture.buildLuxuryCoffeeTable({
    x: 4.35,
    y: 0.19,
    z: -4.72,
    width: 0.88,
    depth: 0.52,
    height: 0.34,
    topMat: ceoIvoryStoneMat,
    baseMat: ceoChampagneGoldMat,
    woodMat: ceoWalnutMat,
    accentMat: ceoCognacLeatherMat,
    withDecor: true,
    parent: scene,
  });

  // Champagne-Gold Executive Pendant + Soft Accent Light
  addBox(0.08, 0.045, 1.65, 4.85, 3.22, -3.1, ceoChampagneGoldMat, false, false);
  addBox(0.05, 0.02, 1.56, 4.85, 3.19, -3.1, ceoWarmGlowMat, false, false);
  if (quality.tier !== "low") {
    const ceoWarmLight = new THREE.PointLight(0xffdfb8, 4.2, 11, 1.6);
    ceoWarmLight.position.set(4.6, 3.05, -3.3);
    scene.add(ceoWarmLight);
  }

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
  ].forEach((m) => {
    if (!m) return;
    m.userData = { interactionType: "panel", panelId: "contact" };
    panelMeshes.push(m);
  });

  // ========================
  // 7. WARM LINEAR CEILING PENDANTS ACROSS CORRIDORS & WORKSTATIONS (InstancedMesh)
  // ========================
  const beamCoords = [
    [-1.78, 3.74, 5.5],
    [-1.78, 3.74, 0.5],
    [1.58, 3.74, 5.5],
    [1.58, 3.74, 0.5],
    [-0.1, 3.74, 5.0],
    [-0.1, 3.74, 1.95],
    [-0.1, 3.74, -4.2],
  ];
  const beamHousingGeo = track(new THREE.BoxGeometry(1.3, 0.06, 0.16));
  const beamDiffuserGeo = track(new THREE.BoxGeometry(1.2, 0.03, 0.11));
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

    [-0.5, 0.5].forEach((ox, rIdx) => {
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
    projectKiosks,
    kioskCoords,
    boardroom,
  };
}
