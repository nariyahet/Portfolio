import * as THREE from "three";
import { createRoundedSlabGeometry } from "../../shared/furniture/createLuxuryFurniture";

/**
 * 5,877 sq ft (21.00m x 26.00m = 546.00 m²) Luxury Corporate Floor 05 Architecture
 * matching the AFTER architectural sketch:
 * - Left Wing (x in [-10.50..-5.30], 5.20m / 17.1 ft wide):
 *   L1 Private Office (341 sq ft), L2 Left Meeting Room (386 sq ft),
 *   L3 Private Office (364 sq ft), L4 Private Office (364 sq ft).
 * - Left & Right Main Corridors: 2.40m (7.87 ft) at x = -4.10 and 2.30m (7.55 ft) at x = +3.85.
 * - Center Open Hall: Grand Reception Desk & Visitor Waiting Lounge,
 *   Workstation Cluster 1 (8 seats) & Workstation Cluster 2 (8 seats) via InstancedMesh,
 *   and Rear Panoramic Soft Lounge.
 * - Right Wing (x in [+5.00..+10.50], 5.50m / 18.0 ft wide):
 *   R1 Lower-Right Private Office (361 sq ft), R2 Main Conference Room (556 sq ft),
 *   R3 Grand CEO Office (621 sq ft).
 * Strictly ZERO decorative plants and ZERO physical portfolio display boards.
 */
export function buildCorporateOfficeZones({
  scene,
  mats,
  warmMats,
  track,
  quality,
  furniture,
}) {
  const group = new THREE.Group();
  group.name = "corporate-office-zones-5877sqft";
  scene.add(group);

  const wMats = warmMats || mats;
  const dummy = new THREE.Object3D();

  const honeyOakMat = wMats.honeyOak || mats.wood;
  const darkOakMat = wMats.darkOak || mats.darkWood;
  const walnutMat = wMats.walnut || mats.darkWood;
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
  const monBodyMat = wMats.monitorBody || mats.monitorBody;
  const screenMat = wMats.screenGlow || mats.screenGlow;

  const addBox = (w, h, d, x, y, z, mat, cast = false, receive = true) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    group.add(mesh);
    return mesh;
  };

  const addGlassPartition = (w, d, x, z, h = 2.45) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, glassMat, false, false);
    addBox(w + 0.04, 0.1, d + 0.04, x, 0.21, z, bronzeFrameMat, false, true);
    addBox(w + 0.04, 0.06, d + 0.04, x, 0.16 + h, z, bronzeFrameMat, false, false);
  };

  const addOpenGlassDoorLeaf = (hingeX, hingeZ, swingAngleRad, width = 0.94, height = 2.34) => {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(hingeX, 0.16, hingeZ);
    doorPivot.rotation.y = swingAngleRad;

    const glass = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, height, width)), glassMat);
    glass.position.set(0, height / 2, width / 2);

    const stileHinge = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, height, 0.045)), bronzeFrameMat);
    stileHinge.position.set(0, height / 2, 0.02);

    const stileLock = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, height, 0.045)), bronzeFrameMat);
    stileLock.position.set(0, height / 2, width - 0.02);

    const railTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.055, width)), bronzeFrameMat);
    railTop.position.set(0, height - 0.025, width / 2);

    const railBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.08, width)), bronzeFrameMat);
    railBot.position.set(0, 0.04, width / 2);

    [-0.04, 0.04].forEach((hx) => {
      const handle = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 8)),
        champagneMat,
      );
      handle.position.set(hx, 1.08, width - 0.12);
      doorPivot.add(handle);
    });

    doorPivot.add(glass, stileHinge, stileLock, railTop, railBot);
    group.add(doorPivot);
  };

  const credBodyGeo = track(createRoundedSlabGeometry(2.1, 0.44, 0.64, 0.04, 0.012, 3, 1));
  const credTopGeo = track(createRoundedSlabGeometry(2.14, 0.48, 0.045, 0.04, 0.012, 3, 1));
  const credBaseGeo = track(createRoundedSlabGeometry(1.96, 0.36, 0.06, 0.025, 0.008, 2, 1));

  const addOakCredenza = (x, z, rotY = 0) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0.16, z);
    cg.rotation.y = rotY;
    const base = new THREE.Mesh(credBaseGeo, bronzeFrameMat);
    base.position.y = 0.03;
    const body = new THREE.Mesh(credBodyGeo, walnutMat);
    body.position.y = 0.38;
    const top = new THREE.Mesh(credTopGeo, travertineTopMat);
    top.position.y = 0.72;
    cg.add(base, body, top);
    group.add(cg);
    return cg;
  };

  const buildPrivateOfficeFurniture = ({
    deskX,
    deskZ,
    facingEast,
    credX,
    credZ,
    credRotY,
    rugX,
    rugZ,
  }) => {
    addBox(4.0, 0.022, 4.4, rugX, 0.174, rugZ, wovenRugMat, false, true);

    const rotY = facingEast ? Math.PI / 2 : -Math.PI / 2;
    const chairX = facingEast ? deskX - 0.85 : deskX + 0.85;
    const visitorX = facingEast ? deskX + 1.08 : deskX - 1.08;
    const visitorRot = facingEast ? -Math.PI / 2 : Math.PI / 2;
    const monitorOffsetX = facingEast ? 0.12 : -0.12;

    const { topMesh } = furniture.buildExecutiveDesk({
      x: deskX,
      y: 0.16,
      z: deskZ,
      rotY,
      width: 1.9,
      depth: 0.86,
      topMat: travertineTopMat,
      woodMat: honeyOakMat,
      trimMat: champagneMat,
      chairFacingSide: "back",
      castShadow: false,
      parent: group,
    });

    // Desk computer monitor + laptop
    const monGroup = new THREE.Group();
    monGroup.position.set(deskX + monitorOffsetX, 0.93, deskZ + 0.48);
    monGroup.rotation.y = rotY;
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.016, 0.12)), champagneMat);
    foot.position.y = 0.008;
    const neck = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.22, 0.04)), bronzeFrameMat);
    neck.position.set(0, 0.12, -0.015);
    const panel = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.34, 0.03)), monBodyMat);
    panel.position.set(0, 0.26, 0.01);
    const scr = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.28, 0.01)), screenMat);
    scr.position.set(0, 0.26, 0.026);
    monGroup.add(foot, neck, panel, scr);
    group.add(monGroup);

    addBox(0.32, 0.02, 0.22, deskX + (facingEast ? -0.1 : 0.1), 0.94, deskZ - 0.38, champagneMat);

    // Executive Chair + 2 Visitor Armchairs
    furniture.buildExecutiveChair({
      x: chairX,
      y: 0.16,
      z: deskZ,
      rotY,
      scale: 0.84,
      outerMat: matteCharcoalMat,
      cushionMat: sageGreenMat,
      metalMat: champagneMat,
      highBack: true,
      castShadow: false,
      parent: group,
    });

    [-0.58, 0.58].forEach((dz) => {
      furniture.buildVisitorArmchair({
        x: visitorX,
        y: 0.16,
        z: deskZ + dz,
        rotY: visitorRot,
        scale: 0.8,
        upholsteryMat: taupeLinenMat,
        accentMat: darkOakMat,
        frameMat: champagneMat,
        backDirection: "back",
        castShadow: false,
        parent: group,
      });
    });

    addOakCredenza(credX, credZ, credRotY);
    addBox(1.8, 0.04, 0.14, rugX, 3.45, rugZ, warmCoveMat, false, false);
    return topMesh;
  };

  // ========================
  // 1. LEFT WING GLASS PARTITIONS & WIDE DOORWAYS (x in [-10.50..-5.30])
  //    L1 Private Office | L2 Left Meeting Room | L3 Private Office | L4 Private Office
  // ========================
  addGlassPartition(5.2, 0.09, -7.9, 3.8, 2.45);
  addGlassPartition(5.2, 0.09, -7.9, -3.1, 2.45);
  addGlassPartition(5.2, 0.09, -7.9, -9.6, 2.45);

  const leftFrontLegs = [
    [7.65, 9.9], // L1 [door 6.05..7.65]
    [3.8, 6.05],
    [1.25, 3.8], // L2 Meeting [double door -0.55..+1.25]
    [-3.1, -0.55],
    [-5.55, -3.1], // L3 [door -7.15..-5.55]
    [-9.6, -7.15],
    [-12.05, -9.6], // L4 [door -13.65..-12.05]
    [-16.1, -13.65],
  ];
  leftFrontLegs.forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, -5.3, (z0 + z1) * 0.5, 2.45);
  });

  // Left Wing Vertical Bronze Stiles (InstancedMesh)
  const postGeo = track(new THREE.BoxGeometry(0.12, 2.48, 0.12));
  const leftPostZ = [9.9, 7.65, 6.05, 3.8, 1.25, -0.55, -3.1, -5.55, -7.15, -9.6, -12.05, -13.65, -16.1];
  const rightPostZ = [9.9, 7.65, 6.05, 3.8, 3.1, 0.9, -5.6, -7.4, -9.4, -16.1];
  const totalPosts = leftPostZ.length + rightPostZ.length;
  const postsInst = new THREE.InstancedMesh(postGeo, bronzeFrameMat, totalPosts);
  let pIdx = 0;
  leftPostZ.forEach((pz) => {
    dummy.position.set(-5.3, 1.4, pz);
    dummy.updateMatrix();
    postsInst.setMatrixAt(pIdx++, dummy.matrix);
  });
  rightPostZ.forEach((pz) => {
    dummy.position.set(5.0, 1.4, pz);
    dummy.updateMatrix();
    postsInst.setMatrixAt(pIdx++, dummy.matrix);
  });
  postsInst.instanceMatrix.needsUpdate = true;
  group.add(postsInst);

  // Doorway header beams
  [
    [-5.3, 6.85, 1.66],
    [-5.3, 0.35, 1.86],
    [-5.3, -6.35, 1.66],
    [-5.3, -12.85, 1.66],
    [5.0, 6.85, 1.66],
    [5.0, 2.0, 2.26],
    [5.0, -8.4, 2.06],
  ].forEach(([dx, dz, dw]) => {
    addBox(0.12, 0.08, dw, dx, 2.58, dz, bronzeFrameMat, false, false);
  });

  // Left Wing Open Hinged Glass Doors
  addOpenGlassDoorLeaf(-5.3, 7.65, -Math.PI * 0.58, 0.98); // L1
  addOpenGlassDoorLeaf(-5.3, 1.25, -Math.PI * 0.58, 0.88); // L2 North leaf
  addOpenGlassDoorLeaf(-5.3, -0.55, Math.PI * 0.42, -0.88); // L2 South leaf
  addOpenGlassDoorLeaf(-5.3, -5.55, -Math.PI * 0.58, 0.98); // L3
  addOpenGlassDoorLeaf(-5.3, -12.05, -Math.PI * 0.58, 0.98); // L4

  // Build L1, L3, L4 Spacious Private Offices
  buildPrivateOfficeFurniture({
    deskX: -8.2,
    deskZ: 6.85,
    facingEast: true,
    credX: -8.35,
    credZ: 9.48,
    credRotY: 0,
    rugX: -7.9,
    rugZ: 6.85,
  });
  buildPrivateOfficeFurniture({
    deskX: -8.2,
    deskZ: -6.35,
    facingEast: true,
    credX: -10.08,
    credZ: -8.0,
    credRotY: Math.PI / 2,
    rugX: -7.9,
    rugZ: -6.35,
  });
  buildPrivateOfficeFurniture({
    deskX: -8.2,
    deskZ: -12.85,
    facingEast: true,
    credX: -10.08,
    credZ: -14.5,
    credRotY: Math.PI / 2,
    rugX: -7.9,
    rugZ: -12.85,
  });

  // L2 Dedicated Left-Wing Meeting Room (z in [-3.10..+3.80], 5.20m x 6.90m = 386 sq ft)
  addBox(4.0, 0.022, 5.2, -7.9, 0.174, 0.35, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -7.9,
    y: 0.16,
    z: 0.35,
    rotY: Math.PI / 2,
    width: 3.4,
    depth: 1.22,
    height: 0.74,
    cornerRadius: 0.2,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: false,
    parent: group,
  });
  [-1.05, 0, 1.05].forEach((dz) => {
    furniture.buildExecutiveChair({
      x: -8.92,
      y: 0.16,
      z: 0.35 + dz,
      rotY: Math.PI / 2,
      scale: 0.8,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -6.88,
      y: 0.16,
      z: 0.35 + dz,
      rotY: -Math.PI / 2,
      scale: 0.8,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });
  furniture.buildExecutiveChair({
    x: -7.9,
    y: 0.16,
    z: 2.45,
    rotY: Math.PI,
    scale: 0.8,
    outerMat: sageGreenMat,
    cushionMat: sageGreenMat,
    metalMat: bronzeFrameMat,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  furniture.buildExecutiveChair({
    x: -7.9,
    y: 0.16,
    z: -1.75,
    rotY: 0,
    scale: 0.8,
    outerMat: sageGreenMat,
    cushionMat: sageGreenMat,
    metalMat: bronzeFrameMat,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  // Architectural acoustic slats & minimalist ceiling light inside L2 Meeting Room
  addBox(0.14, 0.045, 2.8, -7.9, 3.45, 0.35, warmCoveMat, false, false);

  // ========================
  // 2. RIGHT WING PARTITIONS & LOWER-RIGHT PRIVATE OFFICE R1 (x in [+5.00..+10.50])
  // ========================
  addGlassPartition(5.5, 0.09, 7.75, 3.8, 2.45);
  addGlassPartition(5.5, 0.09, 7.75, -5.6, 2.45);

  [
    [7.65, 9.9], // R1 Private Office north leg [door 6.05..7.65]
    [3.8, 6.05], // R1 Private Office south leg
    [3.1, 3.8], // R2 Conference Room north leg [2.2m lower-left entry 0.90..3.10]
    [-5.6, 0.9], // R2 Conference Room south leg
    [-7.4, -5.6], // R3 CEO Suite north leg [2.0m double door -9.40..-7.40]
    [-16.1, -9.4], // R3 CEO Suite south leg
  ].forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, 5.0, (z0 + z1) * 0.5, 2.45);
  });

  // Right Wing Open Hinged Glass Doors
  addOpenGlassDoorLeaf(5.0, 7.65, Math.PI * 0.58, -0.98); // R1 Private Office
  addOpenGlassDoorLeaf(5.0, 3.1, Math.PI * 0.58, -1.04); // R2 Main Conference Double Door N
  addOpenGlassDoorLeaf(5.0, 0.9, -Math.PI * 0.42, 1.04); // R2 Main Conference Double Door S
  addOpenGlassDoorLeaf(5.0, -7.4, Math.PI * 0.58, -0.96); // R3 CEO Double Door N
  addOpenGlassDoorLeaf(5.0, -9.4, -Math.PI * 0.42, 0.96); // R3 CEO Double Door S

  // R1 Lower-Right Private Office (z in [+3.80..+9.90], 5.50m x 6.10m = 361 sq ft)
  buildPrivateOfficeFurniture({
    deskX: 8.1,
    deskZ: 6.85,
    facingEast: false,
    credX: 8.35,
    credZ: 9.48,
    credRotY: 0,
    rugX: 7.75,
    rugZ: 6.85,
  });

  // ========================
  // 3. GRAND ENTRANCE RECEPTION COUNTER & VISITOR WAITING LOUNGE (z in [+3.80..+9.90])
  // ========================
  const recMat = furniture.makeWoodMat(0x523828, 0x342115, 0.42);
  const { topMesh: recTop, frontMesh: recApron } = furniture.buildExecutiveDesk({
    x: 1.55,
    y: 0.16,
    z: 7.45,
    rotY: -0.22,
    width: 1.95,
    depth: 0.78,
    topMat: travertineTopMat,
    woodMat: recMat,
    trimMat: champagneMat,
    chairFacingSide: "back",
    castShadow: false,
    parent: group,
  });
  // Sleek welcome concierge monitor + desk pad on Welcome Counter
  addBox(0.56, 0.32, 0.03, 1.9, 1.15, 7.36, monBodyMat);
  addBox(0.5, 0.26, 0.01, 1.9, 1.15, 7.38, screenMat);
  addBox(0.56, 0.012, 0.32, 1.38, 0.94, 7.52, matteCharcoalMat);

  // Visitor Waiting Lounge on West half of Grand Entrance Foyer (x in [-2.65..-0.40], z in [+3.85..+6.35])
  addBox(2.6, 0.022, 2.75, -1.5, 0.174, 5.1, wovenRugMat, false, true);
  const { primaryMesh: waitSofa } = furniture.buildCurvedLoungeSofa({
    x: -2.2,
    y: 0.16,
    z: 5.1,
    rotY: Math.PI / 2,
    scale: 0.84,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat, creamBoucleMat],
    seatWidth: 2.2,
    seatDepth: 0.84,
    pillowCount: 3,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: waitChair } = furniture.buildRoundedArmchair({
    x: -0.78,
    y: 0.16,
    z: 4.3,
    rotY: -Math.PI * 0.34,
    scale: 0.82,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    castShadow: false,
    parent: group,
  });
  furniture.buildLuxuryCoffeeTable({
    x: -1.2,
    y: 0.16,
    z: 5.15,
    width: 0.88,
    depth: 0.88,
    height: 0.36,
    round: true,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
    withDecor: true,
    castShadow: false,
    parent: group,
  });

  // ========================
  // 4. TWO CENTRAL WORKSTATION CLUSTERS (16 STATIONS VIA INSTANCED MESH, ZERO PLANTS)
  //    Cluster 1 centered at [-0.10, -0.50], Cluster 2 centered at [-0.10, -7.90]
  // ========================
  const clusterCenters = [
    [-0.1, -0.5],
    [-0.1, -7.9],
  ];

  const clusterTopGeo = track(createRoundedSlabGeometry(1.78, 4.6, 0.068, 0.09, 0.014, 3, 2));
  const clusterDividerGeo = track(createRoundedSlabGeometry(0.08, 4.3, 0.24, 0.02, 0.008, 2, 1));
  const clusterLegGeo = track(createRoundedSlabGeometry(1.52, 0.08, 0.67, 0.025, 0.008, 2, 1));

  const monStandGeo = track(new THREE.BoxGeometry(0.11, 0.16, 0.12));
  const monBodyGeo = track(new THREE.BoxGeometry(0.036, 0.35, 0.58));
  const monScreenGeo = track(new THREE.PlaneGeometry(0.52, 0.29));
  const kbdGeo = track(new THREE.BoxGeometry(0.14, 0.02, 0.34));
  const chSeatGeo = track(createRoundedSlabGeometry(0.44, 0.44, 0.072, 0.1, 0.018, 3, 2));
  const chBackGeo = track(createRoundedSlabGeometry(0.068, 0.4, 0.46, 0.025, 0.014, 3, 2));
  const chBaseGeo = track(new THREE.CylinderGeometry(0.04, 0.21, 0.3, 10));

  const islandDesks = new THREE.InstancedMesh(clusterTopGeo, honeyOakMat, 2);
  const islandDividers = new THREE.InstancedMesh(clusterDividerGeo, bronzeFrameMat, 2);
  const islandLegs = new THREE.InstancedMesh(clusterLegGeo, bronzeFrameMat, 6);
  islandDesks.castShadow = Boolean(quality.shadows);

  const wsSeatSpots = [];
  clusterCenters.forEach(([ix, iz], idx) => {
    dummy.position.set(ix, 0.85, iz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    islandDesks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(ix, 1.0, iz);
    dummy.updateMatrix();
    islandDividers.setMatrixAt(idx, dummy.matrix);

    [-1.95, 0, 1.95].forEach((lz, lIdx) => {
      dummy.position.set(ix, 0.495, iz + lz);
      dummy.updateMatrix();
      islandLegs.setMatrixAt(idx * 3 + lIdx, dummy.matrix);
    });

    [-1.68, -0.56, 0.56, 1.68].forEach((dz) => {
      wsSeatSpots.push({ side: -1, x: ix, z: iz + dz }); // West x = -1.28
      wsSeatSpots.push({ side: 1, x: ix, z: iz + dz }); // East x = +1.08
    });
  });

  const wsCount = wsSeatSpots.length; // 16 stations
  const monStands = new THREE.InstancedMesh(monStandGeo, bronzeFrameMat, wsCount);
  const monBodies = new THREE.InstancedMesh(monBodyGeo, monBodyMat, wsCount);
  const monScreens = new THREE.InstancedMesh(monScreenGeo, screenMat, wsCount);
  const kbds = new THREE.InstancedMesh(kbdGeo, matteCharcoalMat, wsCount);
  const chSeats = new THREE.InstancedMesh(chSeatGeo, matteCharcoalMat, wsCount);
  const chBacks = new THREE.InstancedMesh(chBackGeo, matteCharcoalMat, wsCount);
  const chBases = new THREE.InstancedMesh(chBaseGeo, champagneMat, wsCount);

  wsSeatSpots.forEach(({ side, x, z }, i) => {
    const monX = x + side * 0.34;
    const screenOffset = side * 0.022;
    const screenRotY = side < 0 ? -Math.PI / 2 : Math.PI / 2;
    const kbdX = x + side * 0.58;
    const chairX = x + side * 1.18;
    const backX = chairX + side * 0.19;

    dummy.position.set(monX, 0.96, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    monStands.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX, 1.17, z);
    dummy.updateMatrix();
    monBodies.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX + screenOffset, 1.17, z);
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
    islandDividers,
    islandLegs,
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

  // ========================
  // 5. REAR PANORAMIC SOFT LOUNGE PAVILION (z in [-15.80..-12.10], NO BOARDS / NO PLANTS)
  // ========================
  addBox(4.4, 0.024, 3.2, -0.1, 0.174, -13.9, wovenRugMat, false, true);
  const { primaryMesh: rearLoungeSofa } = furniture.buildCurvedLoungeSofa({
    x: -0.1,
    y: 0.16,
    z: -14.88,
    rotY: 0,
    scale: 0.88,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat, creamBoucleMat],
    seatWidth: 2.5,
    seatDepth: 0.88,
    pillowCount: 3,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairL } = furniture.buildRoundedArmchair({
    x: -1.65,
    y: 0.16,
    z: -13.4,
    rotY: Math.PI * 0.72,
    scale: 0.84,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairR } = furniture.buildRoundedArmchair({
    x: 1.45,
    y: 0.16,
    z: -13.4,
    rotY: -Math.PI * 0.72,
    scale: 0.84,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: rearLoungeTable } = furniture.buildLuxuryCoffeeTable({
    x: -0.1,
    y: 0.16,
    z: -13.4,
    width: 1.0,
    depth: 1.0,
    height: 0.36,
    round: true,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
    withDecor: true,
    castShadow: false,
    parent: group,
  });

  return {
    group,
    receptionTargets: [recTop, recApron, waitSofa, waitChair].filter(Boolean),
    loungeTargets: [rearLoungeSofa, rearLoungeChairL, rearLoungeChairR, rearLoungeTable].filter(Boolean),
  };
}
