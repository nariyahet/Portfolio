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
  // 0. ~2,000 SQ FT (12.00m x 15.48m = 185.76 m²) TRAVERTINE FLOOR & DUAL CORRIDOR RUNNERS
  //    x in [-6.00..+6.00] (12.00m wide), z in [-5.58..+9.90] (15.48m deep)
  // ========================
  addBox(12.0, 0.16, 15.48, 0, 0.08, 2.16, wMats.floorTile, false, true);

  // Twin Champagne-trimmed walkway runners along West (-2.05) & East (+1.90) Open Corridors
  [-2.05, 1.9].forEach((cx) => {
    addBox(1.18, 0.172, 13.8, cx, 0.088, 2.1, wMats.walkwayCarpet, false, true);
    addBox(0.04, 0.176, 13.8, cx - 0.61, 0.09, 2.1, wMats.champagneGold, false, true);
    addBox(0.04, 0.176, 13.8, cx + 0.61, 0.09, 2.1, wMats.champagneGold, false, true);
  });

  const receptionMeshes = [];

  // ========================
  // 1-4. CORPORATE ROOMS, 3 WORKSTATION ISLANDS & SOFT LOUNGES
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
  // 5. PRESERVED EXECUTIVE PROJECT PRESENTATION BOARDROOM (Room E3: x in [2.9..6.0], z in [-1.75..+3.30])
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
  // 6. CORNER CEO EXECUTIVE PENTHOUSE CABIN (Top-Right E4: x in [2.9..6.0], z in [-5.58..-1.75])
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
  addBox(2.75, 0.018, 3.45, 4.45, 0.168, -3.65, ceoChampagneGoldMat, false, true);
  addBox(2.65, 0.022, 3.35, 4.45, 0.171, -3.65, ceoIvoryStoneMat, false, true);

  // East Feature Wall inside CEO Suite (x = 5.92)
  addBox(0.08, 2.5, 3.65, 5.92, 1.42, -3.65, ceoIvoryStoneMat, false, true);
  addBox(0.08, 2.1, 1.9, 5.87, 1.4, -3.15, ceoDeepBrownMat);
  addBox(0.11, 0.05, 1.96, 5.86, 2.48, -3.15, ceoChampagneGoldMat);
  addBox(0.03, 1.9, 0.035, 5.82, 1.4, -4.08, ceoWarmGlowMat, false, false);
  addBox(0.03, 1.9, 0.035, 5.82, 1.4, -2.22, ceoWarmGlowMat, false, false);

  // Built-In Illuminated Walnut Bookshelf (z = -4.92)
  addBox(0.38, 2.05, 1.15, 5.72, 1.18, -4.92, ceoDeepBrownMat);
  for (let sy = 0; sy < 4; sy += 1) {
    const shelfY = 0.52 + sy * 0.43;
    addBox(0.32, 0.04, 1.05, 5.68, shelfY, -4.92, ceoWalnutMat);
    addBox(0.02, 0.012, 0.96, 5.6, shelfY - 0.02, -4.92, ceoWarmGlowMat, false, false);
  }
  const bookColors = [ceoCognacLeatherMat, ceoIvoryStoneMat, ceoChampagneGoldMat, ceoWalnutMat];
  for (let b = 0; b < 4; b += 1) {
    addBox(0.18, 0.2 + (b % 2) * 0.03, 0.06, 5.6, 1.06, -5.28 + b * 0.09, bookColors[b % 4]);
    addBox(0.18, 0.19 + (b % 2) * 0.03, 0.06, 5.6, 1.49, -4.85 + b * 0.09, bookColors[(b + 1) % 4]);
  }
  addBox(0.16, 0.18, 0.18, 5.6, 1.49, -5.18, ceoChampagneGoldMat);

  // Prominent CEO Executive Branding facing West (-X) across CEO Desk
  const ceoWallTex = createSignTexture(
    "HETNARIYA.DEV",
    "EXECUTIVE SUITE · CEO CABIN",
    "#49352C",
    "#E9DED0",
    "#C5A477",
  );
  const ceoWallSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.62, 0.44)),
    track(new THREE.MeshBasicMaterial({ map: ceoWallTex })),
  );
  ceoWallSign.position.set(5.81, 1.98, -3.15);
  ceoWallSign.rotation.y = -Math.PI / 2;
  ceoWallSign.userData = { interactionType: "panel", panelId: "contact" };
  scene.add(ceoWallSign);
  panelMeshes.push(ceoWallSign);

  // Woven Sand-Beige Rug under CEO Desk
  addBox(1.85, 0.024, 2.2, 4.65, 0.182, -3.15, ceoChampagneGoldMat, false, true);
  addBox(1.75, 0.028, 2.1, 4.65, 0.186, -3.15, ceoWarmBeigeMat, false, true);

  // Luxury Waterfall Ivory Marble & Walnut Executive Desk facing West (-X)
  const { topMesh: execDesk, frontMesh: execDeskApron } = furniture.buildExecutiveDesk({
    x: 4.65,
    y: 0.19,
    z: -3.15,
    rotY: -Math.PI / 2,
    width: 1.82,
    depth: 0.74,
    topMat: ceoIvoryStoneMat,
    woodMat: ceoWalnutMat,
    trimMat: ceoChampagneGoldMat,
    chairFacingSide: "back",
    parent: scene,
  });

  // Desk Blotter, Monitor & Laptop arranged along Wings
  addBox(0.36, 0.012, 0.68, 4.72, 0.96, -3.15, ceoDeepBrownMat);
  addBox(0.14, 0.02, 0.2, 4.68, 0.97, -3.45, ceoCognacLeatherMat);
  addBox(0.06, 0.08, 0.06, 4.46, 0.99, -2.75, ceoChampagneGoldMat);

  const monGroup = new THREE.Group();
  monGroup.position.set(4.55, 0.958, -2.55);
  monGroup.rotation.y = Math.PI / 2 - 0.36;
  const monFoot = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.016, 0.12)), ceoChampagneGoldMat);
  monFoot.position.set(0, 0.008, 0);
  const monNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.22, 0.04)), wMats.bronzeFrame);
  monNeck.position.set(0, 0.12, -0.015);
  const execMonitor = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.3, 0.03)), wMats.monitorBody);
  execMonitor.position.set(0, 0.25, 0.01);
  const monScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.25, 0.01)), wMats.screenGlow);
  monScreen.position.set(0, 0.25, 0.026);
  monGroup.add(monFoot, monNeck, execMonitor, monScreen);
  scene.add(monGroup);

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(4.6, 0.958, -3.72);
  laptopGroup.rotation.y = Math.PI / 2 + 0.42;
  const laptopBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.014, 0.18)), ceoChampagneGoldMat);
  laptopBase.position.set(0, 0.007, 0);
  const laptopHinge = new THREE.Group();
  laptopHinge.position.set(0, 0.014, -0.085);
  laptopHinge.rotation.x = -0.26;
  const laptopLidShell = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.18, 0.012)), wMats.bronzeFrame);
  laptopLidShell.position.set(0, 0.09, 0);
  const laptopDisplay = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.15, 0.008)), wMats.screenGlow);
  laptopDisplay.position.set(0, 0.09, 0.006);
  laptopHinge.add(laptopLidShell, laptopDisplay);
  laptopGroup.add(laptopBase, laptopHinge);
  scene.add(laptopGroup);

  // CEO Ergonomic Executive Chair (facing -X West)
  const { primaryMesh: ceoChairSeat } = furniture.buildExecutiveChair({
    x: 5.26,
    y: 0.19,
    z: -3.15,
    rotY: -Math.PI / 2,
    scale: 0.84,
    outerMat: ceoDeepBrownMat,
    cushionMat: ceoIvoryBoucleMat,
    metalMat: ceoChampagneGoldMat,
    highBack: true,
    parent: scene,
  });

  // Twin Cognac-Leather Visitor Chairs facing +X East toward CEO
  const { primaryMesh: vChair1 } = furniture.buildVisitorArmchair({
    x: 3.92,
    y: 0.19,
    z: -3.55,
    rotY: Math.PI / 2 - 0.18,
    scale: 0.82,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    parent: scene,
  });
  const { primaryMesh: vChair2 } = furniture.buildVisitorArmchair({
    x: 3.92,
    y: 0.19,
    z: -2.75,
    rotY: Math.PI / 2 + 0.18,
    scale: 0.82,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    parent: scene,
  });

  // Executive Sofa Lounge Corner in Top-Right Bay (z = -5.4..-4.1)
  addBox(1.8, 0.024, 1.45, 4.35, 0.186, -4.75, ceoWarmBeigeMat, false, true);
  const { primaryMesh: execSofa } = furniture.buildCurvedLoungeSofa({
    x: 4.35,
    y: 0.19,
    z: -5.12,
    rotY: 0,
    scale: 0.72,
    upholsteryMat: ceoIvoryBoucleMat,
    baseMat: ceoChampagneGoldMat,
    pillowMats: [ceoCognacLeatherMat, ceoDeepBrownMat, ceoWarmBeigeMat],
    seatWidth: 2.0,
    seatDepth: 0.8,
    pillowCount: 3,
    parent: scene,
  });
  const { primaryMesh: execTable } = furniture.buildLuxuryCoffeeTable({
    x: 4.35,
    y: 0.19,
    z: -4.35,
    width: 0.78,
    depth: 0.46,
    height: 0.34,
    topMat: ceoIvoryStoneMat,
    baseMat: ceoChampagneGoldMat,
    woodMat: ceoWalnutMat,
    accentMat: ceoCognacLeatherMat,
    withDecor: true,
    parent: scene,
  });

  // Champagne-Gold Executive Pendant + Soft Accent Light
  addBox(0.08, 0.045, 1.45, 4.65, 3.22, -3.15, ceoChampagneGoldMat, false, false);
  addBox(0.05, 0.02, 1.38, 4.65, 3.19, -3.15, ceoWarmGlowMat, false, false);
  if (quality.tier !== "low") {
    const ceoWarmLight = new THREE.PointLight(0xffdfb8, 3.6, 10, 1.65);
    ceoWarmLight.position.set(4.5, 3.05, -3.3);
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
    [-2.05, 3.74, 5.5],
    [-2.05, 3.74, 0.5],
    [1.9, 3.74, 5.5],
    [1.9, 3.74, 0.5],
    [-0.1, 3.74, 4.2],
    [-0.1, 3.74, 1.6],
    [-0.1, 3.74, -1.0],
    [-0.1, 3.74, -4.05],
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
