import * as THREE from "three";
import { createRoundedSlabGeometry } from "../../shared/furniture/createLuxuryFurniture";

/**
 * Proportioned ~2,000 sq ft (12.00m x 15.48m = 185.76 m²) Floor 05 Corporate Architecture
 * matching Reference Image (media_1798639437108_c83eccc5.jpg) across x in [-6.0..+6.0], z in [-5.58..+9.90]:
 * - Left Column (x in [-6.0..-3.1]): Utility + Waiting Chairs, Private Office L1, Round Discussion Pod L2,
 *   Main 8-Seat Glass Conference Room L3, Top-Left Executive Pantry & Break Room L4.
 * - Center Expanse (x in [-3.1..+2.9]): Entrance Foyer & About Me Showcase, Front 6-Seat Collaboration Table,
 *   Three 6-Seat Honey Oak Workstation Islands w/ Greenery Spines (18 instanced desks, Skills & Stack),
 *   Top-Center Rear Daylight Soft Lounge Pavilion (Services & Experience), Dual 1.15m+ Corridors.
 * - Right Column (x in [+2.9..+6.0]): Bottom-Right Luxury Lounge, Private Cabin R1,
 *   Executive Project Presentation Boardroom E3, Top-Right Corner CEO Executive Penthouse E4.
 */
export function buildCorporateOfficeZones({
  scene,
  mats,
  warmMats,
  track,
  quality,
  furniture,
  createZoneDisplayBoard,
}) {
  const group = new THREE.Group();
  group.name = "corporate-office-zones-186sqm";
  scene.add(group);

  const wMats = warmMats || mats;
  const dummy = new THREE.Object3D();

  const honeyOakMat = wMats.honeyOak || mats.wood;
  const darkOakMat = wMats.darkOak || mats.darkWood;
  const travertineTopMat = wMats.travertineTop || mats.iceSilver;
  const champagneMat = wMats.champagneGold || mats.titanium;
  const bronzeFrameMat = wMats.bronzeFrame || mats.graphite;
  const matteCharcoalMat = wMats.charcoalMesh || mats.chairFabric;
  const sageGreenMat = wMats.sageGreen || mats.loungeChair;
  const creamBoucleMat = wMats.creamBoucle || mats.loungeSofa;
  const taupeLinenMat = wMats.taupeLinen || mats.ashAccent;
  const wovenRugMat = wMats.wovenRug || mats.loungeRug;
  const ivoryWallMat = wMats.ivoryWall || mats.exteriorWall;
  const glassMat = wMats.glass || mats.glass;
  const warmCoveMat = wMats.warmCove || mats.ceilingLight;

  const addBox = (w, h, d, x, y, z, mat, cast = true, receive = true) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    group.add(mesh);
    return mesh;
  };

  const addGlassPartition = (w, d, x, z, h = 2.08) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, glassMat, false, false);
    addBox(w + 0.04, 0.1, d + 0.04, x, 0.21, z, bronzeFrameMat, false, true);
    addBox(w + 0.04, 0.055, d + 0.04, x, 0.16 + h, z, bronzeFrameMat, false, false);
  };

  const addOpaqueDivider = (w, d, x, z, h = 2.2) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, ivoryWallMat, false, true);
    addBox(w + 0.03, 0.09, d + 0.03, x, 0.205, z, bronzeFrameMat, false, true);
  };

  const addOakCredenza = (x, z, rotY = 0, width = 1.4, depth = 0.36) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0.16, z);
    cg.rotation.y = rotY;
    const body = new THREE.Mesh(
      track(createRoundedSlabGeometry(width, depth, 0.56, 0.035, 0.01, 3, 1)),
      honeyOakMat,
    );
    body.position.y = 0.34;
    body.castShadow = Boolean(quality.shadows);
    const top = new THREE.Mesh(
      track(createRoundedSlabGeometry(width + 0.03, depth + 0.03, 0.04, 0.035, 0.01, 3, 1)),
      travertineTopMat,
    );
    top.position.y = 0.64;
    const base = new THREE.Mesh(
      track(createRoundedSlabGeometry(width - 0.1, depth - 0.08, 0.06, 0.025, 0.008, 2, 1)),
      bronzeFrameMat,
    );
    base.position.y = 0.03;
    cg.add(base, body, top);
    group.add(cg);
    return cg;
  };

  const buildPrivateOfficeUnit = (cx, cz, facingSide = 1) => {
    addBox(2.45, 0.022, 2.2, cx, 0.174, cz, wovenRugMat, false, true);
    const deskTop = new THREE.Mesh(
      track(createRoundedSlabGeometry(0.68, 1.32, 0.065, 0.06, 0.014, 3, 2)),
      honeyOakMat,
    );
    deskTop.position.set(cx, 0.86, cz);
    deskTop.castShadow = Boolean(quality.shadows);

    const legSlabGeo = track(createRoundedSlabGeometry(0.58, 0.065, 0.67, 0.025, 0.008, 2, 1));
    const legN = new THREE.Mesh(legSlabGeo, bronzeFrameMat);
    legN.position.set(cx, 0.495, cz + 0.56);
    const legS = new THREE.Mesh(legSlabGeo, bronzeFrameMat);
    legS.position.set(cx, 0.495, cz - 0.56);

    const monStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.18, 0.12)), bronzeFrameMat);
    monStand.position.set(cx + facingSide * 0.12, 0.98, cz);
    const monFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.04, 0.36, 0.62)),
      wMats.monitorBody || mats.monitorBody,
    );
    monFrame.position.set(cx + facingSide * 0.12, 1.14, cz);
    const monFace = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.56, 0.3)),
      wMats.screenGlow || mats.screenGlow,
    );
    monFace.position.set(cx + facingSide * 0.095, 1.14, cz);
    monFace.rotation.y = facingSide > 0 ? -Math.PI / 2 : Math.PI / 2;

    group.add(deskTop, legN, legS, monStand, monFrame, monFace);

    furniture.buildExecutiveChair({
      x: cx - facingSide * 0.62,
      y: 0.16,
      z: cz,
      rotY: facingSide > 0 ? Math.PI / 2 : -Math.PI / 2,
      scale: 0.82,
      outerMat: matteCharcoalMat,
      cushionMat: matteCharcoalMat,
      metalMat: champagneMat,
      highBack: true,
      castShadow: false,
      parent: group,
    });

    furniture.buildExecutiveChair({
      x: cx + facingSide * 0.64,
      y: 0.16,
      z: cz + 0.25,
      rotY: facingSide > 0 ? -Math.PI / 2 : Math.PI / 2,
      scale: 0.78,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });

    addOakCredenza(
      cx - facingSide * 1.18,
      cz,
      facingSide > 0 ? Math.PI / 2 : -Math.PI / 2,
      1.35,
      0.32,
    );
  };

  // ========================
  // 1. POTTED INDOOR PLANTS & LANDSCAPING (20 Lush Planters via 5 InstancedMeshes)
  // ========================
  const plantCoords = [
    [-5.65, 9.45, 0.76],
    [-5.65, 7.15, 0.72],
    [-5.65, 4.15, 0.76],
    [-5.65, 3.45, 0.72],
    [-5.65, 1.25, 0.72],
    [-5.65, 0.55, 0.78],
    [-5.65, -2.55, 0.78],
    [-5.65, -3.25, 0.74],
    [-3.45, -5.22, 0.74],
    [-2.62, -5.22, 0.86],
    [2.42, -5.22, 0.86],
    [3.3, -5.22, 0.78],
    [5.65, -1.98, 0.76],
    [5.65, 3.65, 0.76],
    [5.65, 6.1, 0.74],
    [5.65, 6.85, 0.76],
    [5.65, 9.45, 0.82],
    [3.3, 6.85, 0.72],
    [-2.75, 9.3, 0.7],
    [2.55, 9.3, 0.7],
  ];

  const potGeo = track(new THREE.CylinderGeometry(0.18, 0.13, 0.34, 10));
  const soilGeo = track(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 9));
  const stemGeo = track(new THREE.CylinderGeometry(0.018, 0.03, 0.62, 6));
  const crownMainGeo = track(new THREE.DodecahedronGeometry(0.24, 1));
  const crownSideGeo = track(new THREE.DodecahedronGeometry(0.16, 1));

  const potInst = new THREE.InstancedMesh(potGeo, wMats.ceramicPot || mats.plantPot, plantCoords.length);
  const soilInst = new THREE.InstancedMesh(soilGeo, wMats.trunk || mats.trunk, plantCoords.length);
  const stemInst = new THREE.InstancedMesh(stemGeo, wMats.trunk || mats.trunk, plantCoords.length);
  const crownMainInst = new THREE.InstancedMesh(crownMainGeo, wMats.foliage || mats.foliage, plantCoords.length);
  const crownSideInst = new THREE.InstancedMesh(crownSideGeo, wMats.foliageDark || mats.foliageDark, plantCoords.length * 2);

  plantCoords.forEach(([px, pz, s], i) => {
    dummy.position.set(px, 0.16 + 0.17 * s, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    potInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 0.33 * s, pz);
    dummy.updateMatrix();
    soilInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 0.62 * s, pz);
    dummy.updateMatrix();
    stemInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 0.94 * s, pz);
    dummy.rotation.set(0.2, i * 0.7, 0.15);
    dummy.updateMatrix();
    crownMainInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px + 0.12 * s, 0.16 + 0.8 * s, pz - 0.08 * s);
    dummy.updateMatrix();
    crownSideInst.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(px - 0.12 * s, 0.16 + 0.84 * s, pz + 0.1 * s);
    dummy.updateMatrix();
    crownSideInst.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  [potInst, soilInst, stemInst, crownMainInst, crownSideInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  // ========================
  // 2. LEFT COLUMN ROOMS (x in [-6.0..-3.1], Utility + Waiting + L1 + L2 + L3 + Pantry L4)
  // ========================
  addOpaqueDivider(2.9, 0.1, -4.55, 6.8, 2.15);
  addGlassPartition(2.9, 0.08, -4.55, 3.8, 2.08);
  addGlassPartition(2.9, 0.08, -4.55, 0.9, 2.08);
  addGlassPartition(2.9, 0.08, -4.55, -2.9, 2.08);

  const leftFrontLegs = [
    [5.95, 6.8],
    [3.8, 4.65],
    [3.0, 3.8],
    [0.9, 1.7],
    [-0.35, 0.9],
    [-2.9, -1.65],
    [-3.55, -2.9],
    [-5.58, -4.95],
  ];
  leftFrontLegs.forEach(([z0, z1]) => {
    addGlassPartition(0.08, z1 - z0, -3.1, (z0 + z1) * 0.5, 2.08);
  });
  [6.8, 5.95, 4.65, 3.8, 3.0, 1.7, 0.9, -0.35, -1.65, -2.9, -3.55, -4.95, -5.58].forEach((pz) => {
    addBox(0.11, 2.12, 0.11, -3.1, 1.22, pz, bronzeFrameMat, false, false);
  });
  [5.3, 2.35, -1.0, -4.25].forEach((dz) => {
    addBox(0.1, 0.06, 1.35, -3.1, 2.22, dz, bronzeFrameMat, false, false);
  });

  // Front-Left Utility Closet + Waiting Chairs (z in [+6.8..+9.9])
  addBox(1.5, 2.08, 0.12, -5.25, 1.2, 7.9, ivoryWallMat, false, true);
  addBox(0.12, 2.08, 1.15, -4.5, 1.2, 7.35, ivoryWallMat, false, true);
  addOakCredenza(-5.25, 7.05, 0, 1.15, 0.34);
  furniture.buildRoundedArmchair({
    x: -5.3,
    y: 0.16,
    z: 9.0,
    rotY: Math.PI * 0.2,
    scale: 0.72,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMat: taupeLinenMat,
    parent: group,
  });
  furniture.buildRoundedArmchair({
    x: -3.95,
    y: 0.16,
    z: 9.0,
    rotY: -Math.PI * 0.2,
    scale: 0.72,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMat: taupeLinenMat,
    parent: group,
  });
  furniture.buildLuxuryCoffeeTable({
    x: -4.62,
    y: 0.16,
    z: 9.0,
    width: 0.5,
    depth: 0.5,
    height: 0.4,
    round: true,
    topMat: travertineTopMat,
    baseMat: bronzeFrameMat,
    withDecor: false,
    parent: group,
  });

  // Room L1: Glass Private Executive Office (z in [+3.8..+6.8])
  buildPrivateOfficeUnit(-4.48, 5.3, 1);

  // Room L2: Glass Round Discussion Pod (z in [+0.9..+3.8])
  addBox(2.4, 0.022, 2.2, -4.55, 0.174, 2.35, wovenRugMat, false, true);
  furniture.buildLuxuryCoffeeTable({
    x: -4.55,
    y: 0.16,
    z: 2.35,
    width: 1.12,
    depth: 1.12,
    height: 0.72,
    round: true,
    topMat: honeyOakMat,
    baseMat: bronzeFrameMat,
    woodMat: darkOakMat,
    withDecor: false,
    parent: group,
  });
  [
    [-5.25, 2.35, Math.PI / 2],
    [-3.85, 2.35, -Math.PI / 2],
    [-4.55, 3.05, Math.PI],
    [-4.55, 1.65, 0],
  ].forEach(([cx, cz, cr]) => {
    furniture.buildExecutiveChair({
      x: cx,
      y: 0.16,
      z: cz,
      rotY: cr,
      scale: 0.72,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });

  // Room L3: Glass Main 8-Seat Conference Room (z in [-2.9..+0.9])
  addBox(2.45, 0.022, 3.15, -4.55, 0.174, -1.0, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -4.55,
    y: 0.16,
    z: -1.0,
    rotY: Math.PI / 2,
    width: 2.48,
    depth: 0.92,
    height: 0.73,
    cornerRadius: 0.14,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: true,
    parent: group,
  });
  [-0.78, 0, 0.78].forEach((dz) => {
    furniture.buildExecutiveChair({
      x: -5.22,
      y: 0.16,
      z: -1.0 + dz,
      rotY: Math.PI / 2,
      scale: 0.72,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -3.88,
      y: 0.16,
      z: -1.0 + dz,
      rotY: -Math.PI / 2,
      scale: 0.72,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });
  furniture.buildExecutiveChair({
    x: -4.55,
    y: 0.16,
    z: 0.52,
    rotY: Math.PI,
    scale: 0.72,
    outerMat: sageGreenMat,
    cushionMat: sageGreenMat,
    metalMat: bronzeFrameMat,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  furniture.buildExecutiveChair({
    x: -4.55,
    y: 0.16,
    z: -2.52,
    rotY: 0,
    scale: 0.72,
    outerMat: sageGreenMat,
    cushionMat: sageGreenMat,
    metalMat: bronzeFrameMat,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  addBox(0.06, 0.85, 1.65, -5.92, 1.78, -1.0, wMats.monitorBody || mats.monitorBody, false, false);
  addBox(0.02, 0.74, 1.54, -5.88, 1.78, -1.0, wMats.screenGlow || mats.screenGlow, false, false);
  addBox(0.12, 0.04, 2.2, -4.55, 3.25, -1.0, warmCoveMat, false, false);

  // Room L4: Top-Left Pantry / Kitchenette & Break Table (z in [-5.58..-2.9])
  addBox(2.35, 0.84, 0.52, -4.75, 0.58, -5.26, creamBoucleMat, false, true);
  addBox(2.4, 0.05, 0.56, -4.75, 1.02, -5.26, travertineTopMat, false, true);
  addBox(0.52, 0.84, 1.85, -5.68, 0.58, -4.15, creamBoucleMat, false, true);
  addBox(0.56, 0.05, 1.9, -5.68, 1.02, -4.15, travertineTopMat, false, true);
  addBox(0.26, 0.3, 0.26, -5.65, 1.2, -3.7, matteCharcoalMat);
  furniture.buildConferenceTable({
    x: -4.25,
    y: 0.16,
    z: -3.95,
    rotY: Math.PI / 2,
    width: 1.32,
    depth: 0.64,
    height: 0.72,
    cornerRadius: 0.1,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: false,
    parent: group,
  });
  [-0.36, 0.36].forEach((dz) => {
    furniture.buildExecutiveChair({
      x: -4.72,
      y: 0.16,
      z: -3.95 + dz,
      rotY: Math.PI / 2,
      scale: 0.68,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -3.78,
      y: 0.16,
      z: -3.95 + dz,
      rotY: -Math.PI / 2,
      scale: 0.68,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });

  // ========================
  // 3. CENTRAL OPEN WORKSPACE (About Me + Front Collab + 3 Honey Oak Islands + Rear Lounge)
  // ========================
  const aboutBoard = createZoneDisplayBoard(
    -2.22,
    8.55,
    0.42,
    "ABOUT ME",
    "HET NARIYA · FULL STACK DEV",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "about",
  );
  aboutBoard.scale.setScalar(0.76);

  // Front Shared 6-Seat Oak Collaboration Table ([-0.1, +6.65])
  addBox(2.55, 0.022, 1.78, -0.1, 0.174, 6.65, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -0.1,
    y: 0.16,
    z: 6.65,
    rotY: 0,
    width: 1.76,
    depth: 0.84,
    height: 0.72,
    cornerRadius: 0.12,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: true,
    parent: group,
  });
  [-0.56, 0, 0.56].forEach((dx) => {
    furniture.buildExecutiveChair({
      x: -0.1 + dx,
      y: 0.16,
      z: 7.25,
      rotY: Math.PI,
      scale: 0.72,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -0.1 + dx,
      y: 0.16,
      z: 6.05,
      rotY: 0,
      scale: 0.72,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });

  // THREE Central 6-Person Honey Oak Workstation Islands (18 Instanced Workstations!)
  const islandCenters = [
    [-0.1, 4.2],
    [-0.1, 1.6],
    [-0.1, -1.0],
  ];

  const islandTopGeo = track(createRoundedSlabGeometry(1.44, 1.88, 0.065, 0.08, 0.014, 3, 2));
  const islandTroughGeo = track(createRoundedSlabGeometry(0.18, 1.68, 0.09, 0.03, 0.008, 2, 1));
  const islandLegGeo = track(createRoundedSlabGeometry(1.22, 0.07, 0.67, 0.025, 0.008, 2, 1));
  const bushGeo = track(new THREE.DodecahedronGeometry(0.085, 1));

  const monStandGeo = track(new THREE.BoxGeometry(0.1, 0.16, 0.12));
  const monBodyGeo = track(new THREE.BoxGeometry(0.035, 0.34, 0.56));
  const monScreenGeo = track(new THREE.PlaneGeometry(0.5, 0.28));
  const kbdGeo = track(new THREE.BoxGeometry(0.13, 0.02, 0.32));
  const chSeatGeo = track(createRoundedSlabGeometry(0.42, 0.42, 0.07, 0.1, 0.018, 3, 2));
  const chBackGeo = track(createRoundedSlabGeometry(0.065, 0.38, 0.44, 0.025, 0.014, 3, 2));
  const chBaseGeo = track(new THREE.CylinderGeometry(0.04, 0.2, 0.3, 10));

  const islandDesks = new THREE.InstancedMesh(islandTopGeo, honeyOakMat, 3);
  const islandTroughs = new THREE.InstancedMesh(islandTroughGeo, darkOakMat, 3);
  const islandLegs = new THREE.InstancedMesh(islandLegGeo, bronzeFrameMat, 6);
  const deskBushes = new THREE.InstancedMesh(bushGeo, wMats.foliage || mats.foliage, 15);
  islandDesks.castShadow = Boolean(quality.shadows);

  const wsSeatSpots = [];
  islandCenters.forEach(([ix, iz], idx) => {
    dummy.position.set(ix, 0.85, iz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    islandDesks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(ix, 0.92, iz);
    dummy.updateMatrix();
    islandTroughs.setMatrixAt(idx, dummy.matrix);

    [-0.78, 0.78].forEach((lz, lIdx) => {
      dummy.position.set(ix, 0.495, iz + lz);
      dummy.updateMatrix();
      islandLegs.setMatrixAt(idx * 2 + lIdx, dummy.matrix);
    });

    for (let b = 0; b < 5; b += 1) {
      dummy.position.set(ix, 1.01, iz - 0.7 + b * 0.35);
      dummy.rotation.set(b * 0.3, b * 0.8, 0);
      dummy.scale.setScalar(0.9 + (b % 2) * 0.14);
      dummy.updateMatrix();
      deskBushes.setMatrixAt(idx * 5 + b, dummy.matrix);
    }

    [-0.6, 0.0, 0.6].forEach((dz) => {
      wsSeatSpots.push({ side: -1, x: ix, z: iz + dz }); // West x = -1.12
      wsSeatSpots.push({ side: 1, x: ix, z: iz + dz }); // East x = +0.92
    });
  });

  const wsCount = wsSeatSpots.length; // 18 workstations
  const monStands = new THREE.InstancedMesh(monStandGeo, bronzeFrameMat, wsCount);
  const monBodies = new THREE.InstancedMesh(monBodyGeo, wMats.monitorBody || mats.monitorBody, wsCount);
  const monScreens = new THREE.InstancedMesh(monScreenGeo, wMats.screenGlow || mats.screenGlow, wsCount);
  const kbds = new THREE.InstancedMesh(kbdGeo, matteCharcoalMat, wsCount);
  const chSeats = new THREE.InstancedMesh(chSeatGeo, matteCharcoalMat, wsCount);
  const chBacks = new THREE.InstancedMesh(chBackGeo, matteCharcoalMat, wsCount);
  const chBases = new THREE.InstancedMesh(chBaseGeo, champagneMat, wsCount);

  wsSeatSpots.forEach(({ side, x, z }, i) => {
    const monX = x + side * 0.24;
    const screenOffset = side * 0.02;
    const screenRotY = side < 0 ? -Math.PI / 2 : Math.PI / 2;
    const kbdX = x + side * 0.48;
    const chairX = x + side * 1.02;
    const backX = chairX + side * 0.18;

    dummy.position.set(monX, 0.96, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    monStands.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX, 1.16, z);
    dummy.updateMatrix();
    monBodies.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX + screenOffset, 1.16, z);
    dummy.rotation.set(0, screenRotY, 0);
    dummy.updateMatrix();
    monScreens.setMatrixAt(i, dummy.matrix);

    dummy.position.set(kbdX, 0.895, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    kbds.setMatrixAt(i, dummy.matrix);

    dummy.position.set(chairX, 0.52, z);
    dummy.updateMatrix();
    chSeats.setMatrixAt(i, dummy.matrix);

    dummy.position.set(backX, 0.78, z);
    dummy.updateMatrix();
    chBacks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(chairX, 0.32, z);
    dummy.updateMatrix();
    chBases.setMatrixAt(i, dummy.matrix);
  });

  [
    islandDesks,
    islandTroughs,
    islandLegs,
    deskBushes,
    monStands,
    monBodies,
    monScreens,
    kbds,
    chSeats,
    chBacks,
    chBases,
  ].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  const skillsDisplay = createZoneDisplayBoard(
    -2.55,
    1.6,
    Math.PI / 2,
    "SKILLS & STACK",
    "FRONTEND · BACKEND · MYSQL · TOOLS",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "skills",
  );
  skillsDisplay.scale.setScalar(0.76);

  // Top-Center Rear Daylight Soft Lounge Pavilion ([-0.1, -4.05], Services & Experience Zone)
  addBox(4.1, 0.024, 2.55, -0.1, 0.174, -4.05, wovenRugMat, false, true);
  const { primaryMesh: rearLoungeSofa } = furniture.buildCurvedLoungeSofa({
    x: -0.1,
    y: 0.16,
    z: -4.92,
    rotY: 0,
    scale: 0.78,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat, creamBoucleMat],
    seatWidth: 2.35,
    seatDepth: 0.84,
    pillowCount: 3,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairL } = furniture.buildRoundedArmchair({
    x: -1.45,
    y: 0.16,
    z: -3.7,
    rotY: Math.PI * 0.72,
    scale: 0.78,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairR } = furniture.buildRoundedArmchair({
    x: 1.25,
    y: 0.16,
    z: -3.7,
    rotY: -Math.PI * 0.72,
    scale: 0.78,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: rearLoungeTable } = furniture.buildLuxuryCoffeeTable({
    x: -0.1,
    y: 0.16,
    z: -3.82,
    width: 0.86,
    depth: 0.86,
    height: 0.36,
    round: true,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
    withDecor: true,
    parent: group,
  });

  const servicesBoard = createZoneDisplayBoard(
    -1.95,
    -4.55,
    0.52,
    "SERVICES",
    "EXPERIENCE & COLLABORATION",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "services-experience",
  );
  servicesBoard.scale.setScalar(0.74);

  // ========================
  // 4. RIGHT COLUMN ROOMS (x in [+2.9..+6.0], Bottom Lounge + Cabin R1 + Boardroom E3 + CEO E4)
  // ========================
  [
    [5.55, 6.5],
    [3.3, 4.25],
    [1.7, 3.3],
    [-1.75, -0.15],
    [-2.75, -1.75],
    [-5.58, -4.45],
  ].forEach(([z0, z1]) => {
    addGlassPartition(0.08, z1 - z0, 2.9, (z0 + z1) * 0.5, 2.08);
  });
  [6.5, 5.55, 4.25, 3.3, 1.7, -0.15, -1.75, -2.75, -4.45, -5.58].forEach((pz) => {
    addBox(0.11, 2.12, 0.11, 2.9, 1.22, pz, bronzeFrameMat, false, false);
  });
  [4.9, 0.78, -3.6].forEach((dz) => {
    const w = dz > 3 ? 1.35 : 1.85;
    addBox(0.1, 0.06, w, 2.9, 2.22, dz, bronzeFrameMat, false, false);
  });

  addGlassPartition(3.1, 0.08, 4.45, 6.5, 2.08);
  addGlassPartition(3.1, 0.08, 4.45, 3.3, 2.08);
  addGlassPartition(3.1, 0.08, 4.45, -1.75, 2.08);

  // Bottom-Right Open Luxury Lounge (z in [+6.5..+9.9])
  addBox(2.65, 0.022, 2.85, 4.45, 0.174, 8.2, wovenRugMat, false, true);
  addOakCredenza(4.45, 6.75, 0, 1.45, 0.34);
  const { primaryMesh: frontLoungeSofa } = furniture.buildCurvedLoungeSofa({
    x: 5.4,
    y: 0.16,
    z: 8.2,
    rotY: -Math.PI / 2,
    scale: 0.78,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat, creamBoucleMat],
    seatWidth: 2.3,
    seatDepth: 0.84,
    pillowCount: 3,
    parent: group,
  });
  const { primaryMesh: frontArmchair1 } = furniture.buildRoundedArmchair({
    x: 3.55,
    y: 0.16,
    z: 7.52,
    rotY: Math.PI * 0.42,
    scale: 0.76,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: frontArmchair2 } = furniture.buildRoundedArmchair({
    x: 3.55,
    y: 0.16,
    z: 8.88,
    rotY: Math.PI * 0.58,
    scale: 0.76,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: frontCoffeeTable } = furniture.buildLuxuryCoffeeTable({
    x: 4.45,
    y: 0.16,
    z: 8.2,
    width: 0.82,
    depth: 0.82,
    height: 0.36,
    round: true,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
    withDecor: true,
    parent: group,
  });

  // Right Private Executive Cabin R1 (z in [+3.3..+6.5])
  buildPrivateOfficeUnit(4.45, 4.9, -1);

  return {
    group,
    skillsTargets: [islandDesks, monBodies, skillsDisplay],
    servicesTargets: [
      rearLoungeSofa,
      rearLoungeChairL,
      rearLoungeChairR,
      rearLoungeTable,
      servicesBoard,
      frontLoungeSofa,
      frontArmchair1,
      frontArmchair2,
      frontCoffeeTable,
    ],
  };
}
