import * as THREE from "three";
import { createRoundedSlabGeometry } from "../../shared/furniture/createLuxuryFurniture";

/**
 * Spacious 2,197 sq ft (12.60m x 16.20m = 204.12 m²) Floor 05 Corporate Architecture
 * matching the Reference Image across x in [-6.30..+6.30], z in [-6.30..+9.90]:
 * - Left Wing (x in [-6.30..-2.50], 3.80m wide): Private About Me Glass Cabin L1,
 *   Spacious Collaboration & Meeting Cabin L2, Open Skills & Technology Showcase Alcove,
 *   Rear Pantry & Espresso Bar L3.
 * - Center Open Workspace (x in [-2.50..+2.30], 4.80m wide): Airy Welcome Promenade,
 *   Two 6-Seat Honey Oak Workstation Islands (12 instanced stations w/ lush plant troughs),
 *   Top-Center Panoramic Rear Daylight Services & Experience Lounge.
 * - Right Wing (x in [+2.30..+6.30], 4.00m wide): Main Reception & Visitor Welcome Lounge,
 *   Large 28 m² Executive Project Boardroom E3, Corner 22.8 m² CEO Executive Penthouse E4.
 * Every enclosed cabin features full-height bronze-framed glass partitions and open glass doors w/ handles.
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
  group.name = "corporate-office-zones-204sqm";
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

  const addGlassPartition = (w, d, x, z, h = 2.25) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, glassMat, false, false);
    addBox(w + 0.04, 0.1, d + 0.04, x, 0.21, z, bronzeFrameMat, false, true);
    addBox(w + 0.04, 0.06, d + 0.04, x, 0.16 + h, z, bronzeFrameMat, false, false);
  };

  /**
   * Builds a realistic open hinged glass cabin door leaf swung inward into the cabin,
   * complete with perimeter bronze stiles and vertical champagne pull handle.
   */
  const addOpenGlassDoorLeaf = (hingeX, hingeZ, swingAngleRad, width = 0.92, height = 2.18) => {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(hingeX, 0.16, hingeZ);
    doorPivot.rotation.y = swingAngleRad;

    const glass = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.03, height, width)),
      glassMat,
    );
    glass.position.set(0, height / 2, width / 2);

    const stileHinge = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, height, 0.045)),
      bronzeFrameMat,
    );
    stileHinge.position.set(0, height / 2, 0.02);

    const stileLock = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, height, 0.045)),
      bronzeFrameMat,
    );
    stileLock.position.set(0, height / 2, width - 0.02);

    const railTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, 0.055, width)),
      bronzeFrameMat,
    );
    railTop.position.set(0, height - 0.025, width / 2);

    const railBot = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, 0.08, width)),
      bronzeFrameMat,
    );
    railBot.position.set(0, 0.04, width / 2);

    [-0.04, 0.04].forEach((hx) => {
      const handle = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 8)),
        champagneMat,
      );
      handle.position.set(hx, 1.05, width - 0.12);
      doorPivot.add(handle);
    });

    doorPivot.add(glass, stileHinge, stileLock, railTop, railBot);
    group.add(doorPivot);
  };

  const addOakCredenza = (x, z, rotY = 0, width = 1.5, depth = 0.38) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0.16, z);
    cg.rotation.y = rotY;
    const body = new THREE.Mesh(
      track(createRoundedSlabGeometry(width, depth, 0.58, 0.035, 0.01, 3, 1)),
      honeyOakMat,
    );
    body.position.y = 0.35;
    body.castShadow = Boolean(quality.shadows);
    const top = new THREE.Mesh(
      track(createRoundedSlabGeometry(width + 0.03, depth + 0.03, 0.04, 0.035, 0.01, 3, 1)),
      travertineTopMat,
    );
    top.position.y = 0.66;
    const base = new THREE.Mesh(
      track(createRoundedSlabGeometry(width - 0.1, depth - 0.08, 0.06, 0.025, 0.008, 2, 1)),
      bronzeFrameMat,
    );
    base.position.y = 0.03;
    cg.add(base, body, top);
    group.add(cg);
    return cg;
  };

  // ========================
  // 1. POTTED INDOOR PLANTS & LANDSCAPING (18 Planters via 5 InstancedMeshes)
  // ========================
  const plantCoords = [
    [-5.9, 9.45, 0.8],
    [-5.9, 6.75, 0.78],
    [-5.9, 5.85, 0.78],
    [-5.9, 1.95, 0.78],
    [-5.9, 1.05, 0.76],
    [-5.9, -1.65, 0.76],
    [-5.9, -2.55, 0.76],
    [-2.9, -5.85, 0.78],
    [-2.15, -5.85, 0.88],
    [1.95, -5.85, 0.88],
    [2.75, -5.85, 0.8],
    [5.9, -0.95, 0.8],
    [5.9, 6.0, 0.8],
    [5.9, 6.75, 0.8],
    [5.9, 9.45, 0.86],
    [2.75, 6.75, 0.75],
    [-2.05, 9.4, 0.72],
    [1.9, 9.4, 0.72],
  ];

  const potGeo = track(new THREE.CylinderGeometry(0.19, 0.14, 0.36, 10));
  const soilGeo = track(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 9));
  const stemGeo = track(new THREE.CylinderGeometry(0.02, 0.032, 0.66, 6));
  const crownMainGeo = track(new THREE.DodecahedronGeometry(0.25, 1));
  const crownSideGeo = track(new THREE.DodecahedronGeometry(0.17, 1));

  const potInst = new THREE.InstancedMesh(potGeo, wMats.ceramicPot || mats.plantPot, plantCoords.length);
  const soilInst = new THREE.InstancedMesh(soilGeo, wMats.trunk || mats.trunk, plantCoords.length);
  const stemInst = new THREE.InstancedMesh(stemGeo, wMats.trunk || mats.trunk, plantCoords.length);
  const crownMainInst = new THREE.InstancedMesh(crownMainGeo, wMats.foliage || mats.foliage, plantCoords.length);
  const crownSideInst = new THREE.InstancedMesh(crownSideGeo, wMats.foliageDark || mats.foliageDark, plantCoords.length * 2);

  plantCoords.forEach(([px, pz, s], i) => {
    dummy.position.set(px, 0.16 + 0.18 * s, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    potInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 0.35 * s, pz);
    dummy.updateMatrix();
    soilInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 0.66 * s, pz);
    dummy.updateMatrix();
    stemInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 1.0 * s, pz);
    dummy.rotation.set(0.2, i * 0.7, 0.15);
    dummy.updateMatrix();
    crownMainInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px + 0.13 * s, 0.16 + 0.85 * s, pz - 0.09 * s);
    dummy.updateMatrix();
    crownSideInst.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(px - 0.13 * s, 0.16 + 0.89 * s, pz + 0.11 * s);
    dummy.updateMatrix();
    crownSideInst.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  [potInst, soilInst, stemInst, crownMainInst, crownSideInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  // ========================
  // 2. LEFT WING SPACIOUS CABINS (x in [-6.30..-2.50], 3.80m wide)
  //    L1 About Me Cabin | L2 Collaboration Cabin | Open Skills Tech Hub | L3 Pantry
  // ========================
  addGlassPartition(3.8, 0.09, -4.4, 6.3, 2.25);
  addGlassPartition(3.8, 0.09, -4.4, 1.5, 2.25);
  addGlassPartition(3.8, 0.09, -4.4, -2.1, 2.25);

  const leftFrontLegs = [
    [8.85, 9.9], // L1 About Me north leg [doorway 7.35..8.85]
    [6.3, 7.35], // L1 About Me south leg
    [4.65, 6.3], // L2 Collab north leg [doorway 3.15..4.65]
    [1.5, 3.15], // L2 Collab south leg
    // Skills Showcase Bay [z in -2.1..+1.5] stays open for walk-in tech inspection
    [-3.45, -2.1], // L3 Pantry north leg [doorway -4.95..-3.45]
    [-6.3, -4.95], // L3 Pantry south leg
  ];
  leftFrontLegs.forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, -2.5, (z0 + z1) * 0.5, 2.25);
  });
  [9.9, 8.85, 7.35, 6.3, 4.65, 3.15, 1.5, -2.1, -3.45, -4.95, -6.3].forEach((pz) => {
    addBox(0.12, 2.29, 0.12, -2.5, 1.3, pz, bronzeFrameMat, false, false);
  });
  [8.1, 3.9, -4.2].forEach((dz) => {
    addBox(0.11, 0.07, 1.56, -2.5, 2.38, dz, bronzeFrameMat, false, false);
  });
  // Open hinged cabin glass doors with handles swinging into the cabins
  addOpenGlassDoorLeaf(-2.5, 8.85, -Math.PI * 0.58, 0.94); // L1 About Me Door
  addOpenGlassDoorLeaf(-2.5, 4.65, -Math.PI * 0.58, 0.94); // L2 Collaboration Door
  addOpenGlassDoorLeaf(-2.5, -3.45, -Math.PI * 0.58, 0.94); // L3 Pantry Door

  // Room L1: Private ABOUT ME Cabin (z in [+6.30..+9.90], 3.80m x 3.60m = 13.7 m²)
  addBox(3.1, 0.022, 2.8, -4.4, 0.174, 8.1, wovenRugMat, false, true);
  const aboutBoard = createZoneDisplayBoard(
    -5.42,
    8.1,
    Math.PI / 2,
    "ABOUT ME",
    "HET NARIYA · FULL STACK DEV",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "about",
  );
  aboutBoard.scale.setScalar(0.84);

  const aboutDeskTop = new THREE.Mesh(
    track(createRoundedSlabGeometry(1.22, 0.64, 0.06, 0.06, 0.012, 3, 2)),
    honeyOakMat,
  );
  aboutDeskTop.position.set(-3.95, 0.86, 9.2);
  aboutDeskTop.castShadow = Boolean(quality.shadows);
  [-0.5, 0.5].forEach((lx) => {
    const leg = new THREE.Mesh(
      track(createRoundedSlabGeometry(0.06, 0.54, 0.67, 0.02, 0.008, 2, 1)),
      bronzeFrameMat,
    );
    leg.position.set(-3.95 + lx, 0.495, 9.2);
    group.add(leg);
  });
  group.add(aboutDeskTop);
  furniture.buildExecutiveChair({
    x: -3.95,
    y: 0.16,
    z: 9.52,
    rotY: Math.PI,
    scale: 0.78,
    outerMat: sageGreenMat,
    cushionMat: sageGreenMat,
    metalMat: bronzeFrameMat,
    highBack: false,
    castShadow: false,
    parent: group,
  });

  // Room L2: Spacious Glass Collaboration & Discussion Cabin (z in [+1.50..+6.30], 3.80m x 4.80m = 18.2 m²)
  addBox(3.0, 0.022, 3.8, -4.4, 0.174, 3.9, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -4.4,
    y: 0.16,
    z: 3.9,
    rotY: Math.PI / 2,
    width: 2.25,
    depth: 0.98,
    height: 0.73,
    cornerRadius: 0.16,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: true,
    parent: group,
  });
  [-0.74, 0, 0.74].forEach((dz) => {
    furniture.buildExecutiveChair({
      x: -5.12,
      y: 0.16,
      z: 3.9 + dz,
      rotY: Math.PI / 2,
      scale: 0.78,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -3.68,
      y: 0.16,
      z: 3.9 + dz,
      rotY: -Math.PI / 2,
      scale: 0.78,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });
  addBox(0.06, 0.88, 1.75, -6.22, 1.8, 3.9, wMats.monitorBody || mats.monitorBody, false, false);
  addBox(0.02, 0.76, 1.62, -6.18, 1.8, 3.9, wMats.screenGlow || mats.screenGlow, false, false);
  addBox(0.12, 0.04, 2.1, -4.4, 3.25, 3.9, warmCoveMat, false, false);

  // Dedicated Skills & Technology Display Area (Open Alcove [-6.30..-2.50, -2.10..+1.50], 13.7 m²)
  addBox(2.9, 0.022, 2.7, -4.4, 0.174, -0.3, wovenRugMat, false, true);
  const skillsDisplay = createZoneDisplayBoard(
    -5.42,
    -0.3,
    Math.PI / 2,
    "SKILLS & STACK",
    "FRONTEND · BACKEND · MYSQL · TOOLS",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "skills",
  );
  skillsDisplay.scale.setScalar(0.86);

  // Room L3: Rear-Left Executive Pantry & Break Lounge (z in [-6.30..-2.10], 3.80m x 4.20m = 16.0 m²)
  addBox(3.1, 0.86, 0.56, -4.65, 0.59, -5.92, creamBoucleMat, false, true);
  addBox(3.16, 0.05, 0.6, -4.65, 1.04, -5.92, travertineTopMat, false, true);
  addBox(0.56, 0.86, 2.7, -5.95, 0.59, -4.28, creamBoucleMat, false, true);
  addBox(0.6, 0.05, 2.76, -5.95, 1.04, -4.28, travertineTopMat, false, true);
  addBox(0.28, 0.32, 0.28, -5.92, 1.22, -3.55, matteCharcoalMat);
  furniture.buildConferenceTable({
    x: -4.18,
    y: 0.16,
    z: -4.15,
    rotY: Math.PI / 2,
    width: 1.55,
    depth: 0.76,
    height: 0.72,
    cornerRadius: 0.12,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: false,
    parent: group,
  });
  [-0.42, 0.42].forEach((dz) => {
    furniture.buildExecutiveChair({
      x: -4.74,
      y: 0.16,
      z: -4.15 + dz,
      rotY: Math.PI / 2,
      scale: 0.74,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -3.62,
      y: 0.16,
      z: -4.15 + dz,
      rotY: -Math.PI / 2,
      scale: 0.74,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });

  // ========================
  // 3. CENTER OPEN WORKSPACE (Engineering Workstations + Services Lounge)
  //    x in [-2.50..+2.30], 4.80m wide w/ Dual 1.1m Corridors (West -1.78, East +1.58)
  // ========================
  const islandCenters = [
    [-0.1, 5.0],
    [-0.1, 1.95],
  ];

  const islandTopGeo = track(createRoundedSlabGeometry(1.38, 2.1, 0.065, 0.08, 0.014, 3, 2));
  const islandTroughGeo = track(createRoundedSlabGeometry(0.18, 1.88, 0.09, 0.03, 0.008, 2, 1));
  const islandLegGeo = track(createRoundedSlabGeometry(1.18, 0.07, 0.67, 0.025, 0.008, 2, 1));
  const bushGeo = track(new THREE.DodecahedronGeometry(0.088, 1));

  const monStandGeo = track(new THREE.BoxGeometry(0.1, 0.16, 0.12));
  const monBodyGeo = track(new THREE.BoxGeometry(0.035, 0.34, 0.56));
  const monScreenGeo = track(new THREE.PlaneGeometry(0.5, 0.28));
  const kbdGeo = track(new THREE.BoxGeometry(0.13, 0.02, 0.32));
  const chSeatGeo = track(createRoundedSlabGeometry(0.42, 0.42, 0.07, 0.1, 0.018, 3, 2));
  const chBackGeo = track(createRoundedSlabGeometry(0.065, 0.38, 0.44, 0.025, 0.014, 3, 2));
  const chBaseGeo = track(new THREE.CylinderGeometry(0.04, 0.2, 0.3, 10));

  const islandDesks = new THREE.InstancedMesh(islandTopGeo, honeyOakMat, 2);
  const islandTroughs = new THREE.InstancedMesh(islandTroughGeo, darkOakMat, 2);
  const islandLegs = new THREE.InstancedMesh(islandLegGeo, bronzeFrameMat, 4);
  const deskBushes = new THREE.InstancedMesh(bushGeo, wMats.foliage || mats.foliage, 12);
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

    [-0.86, 0.86].forEach((lz, lIdx) => {
      dummy.position.set(ix, 0.495, iz + lz);
      dummy.updateMatrix();
      islandLegs.setMatrixAt(idx * 2 + lIdx, dummy.matrix);
    });

    for (let b = 0; b < 6; b += 1) {
      dummy.position.set(ix, 1.01, iz - 0.8 + b * 0.32);
      dummy.rotation.set(b * 0.3, b * 0.8, 0);
      dummy.scale.setScalar(0.9 + (b % 2) * 0.14);
      dummy.updateMatrix();
      deskBushes.setMatrixAt(idx * 6 + b, dummy.matrix);
    }

    [-0.68, 0.0, 0.68].forEach((dz) => {
      wsSeatSpots.push({ side: -1, x: ix, z: iz + dz }); // West x = -1.08
      wsSeatSpots.push({ side: 1, x: ix, z: iz + dz }); // East x = +0.88
    });
  });

  const wsCount = wsSeatSpots.length; // 12 stations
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
    const kbdX = x + side * 0.46;
    const chairX = x + side * 0.98;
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

  // Spacious Rear Daylight Services & Experience Soft Lounge Pavilion ([-0.10, -4.15], 4.8m x 4.4m = 21.1 m²)
  addBox(3.9, 0.024, 3.05, -0.1, 0.174, -4.2, wovenRugMat, false, true);
  const { primaryMesh: rearLoungeSofa } = furniture.buildCurvedLoungeSofa({
    x: -0.1,
    y: 0.16,
    z: -5.45,
    rotY: 0,
    scale: 0.84,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat, creamBoucleMat],
    seatWidth: 2.35,
    seatDepth: 0.86,
    pillowCount: 3,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairL } = furniture.buildRoundedArmchair({
    x: -1.55,
    y: 0.16,
    z: -3.95,
    rotY: Math.PI * 0.72,
    scale: 0.82,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairR } = furniture.buildRoundedArmchair({
    x: 1.35,
    y: 0.16,
    z: -3.95,
    rotY: -Math.PI * 0.72,
    scale: 0.82,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: rearLoungeTable } = furniture.buildLuxuryCoffeeTable({
    x: -0.1,
    y: 0.16,
    z: -4.1,
    width: 0.96,
    depth: 0.96,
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
    -1.6,
    -5.2,
    0.54,
    "SERVICES",
    "EXPERIENCE & COLLABORATION",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "services-experience",
  );
  servicesBoard.scale.setScalar(0.76);

  // ========================
  // 4. RIGHT WING SPACIOUS LOUNGE & CABINS (x in [+2.30..+6.30], 4.00m wide)
  //    Main Visitor Lounge | Large 28 m² Boardroom E3 | Spacious 22.8 m² CEO Penthouse E4
  // ========================
  [
    [3.8, 6.4], // E3 north leg [double doorway 2.0..3.8]
    [-0.6, 2.0], // E3 south leg
    [-2.3, -0.6], // E4 north leg [doorway -3.95..-2.3]
    [-6.3, -3.95], // E4 south leg
  ].forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, 2.3, (z0 + z1) * 0.5, 2.25);
  });
  [6.4, 3.8, 2.0, -0.6, -2.3, -3.95, -6.3].forEach((pz) => {
    addBox(0.12, 2.29, 0.12, 2.3, 1.3, pz, bronzeFrameMat, false, false);
  });
  [2.9, -3.12].forEach((dz) => {
    const w = dz > 0 ? 1.86 : 1.7;
    addBox(0.11, 0.07, w, 2.3, 2.38, dz, bronzeFrameMat, false, false);
  });

  // Double glass doors on Boardroom E3 + single open glass door on CEO Suite E4
  addOpenGlassDoorLeaf(2.3, 3.8, Math.PI * 0.58, 0.88);
  addOpenGlassDoorLeaf(2.3, 2.0, -Math.PI * 0.42, -0.88);
  addOpenGlassDoorLeaf(2.3, -2.3, Math.PI * 0.58, -0.96);

  // Horizontal dividers between Bottom-Right Lounge, Boardroom E3, and CEO Suite E4
  addGlassPartition(4.0, 0.09, 4.3, 6.4, 2.25);
  addGlassPartition(4.0, 0.09, 4.3, -0.6, 2.25);

  // Bottom-Right Open Visitor Welcome Lounge (z in [+6.40..+9.90], 4.00m x 3.50m = 14.0 m²)
  addBox(3.4, 0.022, 2.9, 4.3, 0.174, 8.2, wovenRugMat, false, true);
  addOakCredenza(4.3, 6.68, 0, 1.65, 0.36);
  const { primaryMesh: frontLoungeSofa } = furniture.buildCurvedLoungeSofa({
    x: 5.55,
    y: 0.16,
    z: 8.2,
    rotY: -Math.PI / 2,
    scale: 0.84,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat, creamBoucleMat],
    seatWidth: 2.35,
    seatDepth: 0.86,
    pillowCount: 3,
    parent: group,
  });
  const { primaryMesh: frontArmchair1 } = furniture.buildRoundedArmchair({
    x: 3.3,
    y: 0.16,
    z: 7.45,
    rotY: Math.PI * 0.42,
    scale: 0.8,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: frontArmchair2 } = furniture.buildRoundedArmchair({
    x: 3.3,
    y: 0.16,
    z: 8.95,
    rotY: Math.PI * 0.58,
    scale: 0.8,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  const { primaryMesh: frontCoffeeTable } = furniture.buildLuxuryCoffeeTable({
    x: 4.4,
    y: 0.16,
    z: 8.2,
    width: 0.92,
    depth: 0.92,
    height: 0.36,
    round: true,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
    withDecor: true,
    parent: group,
  });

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
