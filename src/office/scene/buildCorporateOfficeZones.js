import * as THREE from "three";
import { createRoundedSlabGeometry } from "../../shared/furniture/createLuxuryFurniture";

/**
 * Builds the Image 4-inspired Warm Corporate Office Zones:
 * - Four West Glass-Enclosed Private Offices & Meeting Rooms (W1..W4)
 * - Two Central 6-Seat Light Honey Oak Collaborative Workstation Islands (Skills & Stack)
 * - Front Shared Collaboration Oak Table + Warm About Me & Skills Showcase Consoles
 * - Rear-West Coffee Pantry / Break Nook & Rear-East Quiet Executive Soft Lounge
 * - Sculpted Cream Ceramic Potted Plants & Tabletop Foliage Strips (InstancedMesh)
 */
export function buildCorporateOfficeZones({
  scene,
  mats,
  track,
  quality,
  furniture,
  createZoneDisplayBoard,
  panelMeshes,
}) {
  const group = new THREE.Group();
  group.name = "corporate-office-zones-warm";
  scene.add(group);

  const dummy = new THREE.Object3D();

  // Shared Warm Architectural Materials
  const honeyOakMat = furniture.makeWoodMat(0xc8a074, 0xa87e52, 0.42);
  const darkOakMat = furniture.makeWoodMat(0x9f7549, 0x7b5632, 0.46);
  const travertineTopMat = furniture.makeMarbleMat(0xede3d4, 0xd4c3ab, 0.28);
  const champagneMat = furniture.makeMetalMat(0xc5a477, 0.3, 0.8);
  const bronzeFrameMat = furniture.makeMetalMat(0x463d36, 0.42, 0.56);
  const matteCharcoalMat = furniture.makeMetalMat(0x282b31, 0.44, 0.45);
  const sageGreenMat = furniture.makeFabricMat(0x576b50, 0x43543d, 0.8);
  const creamBoucleMat = furniture.makeFabricMat(0xefe7da, 0xdfd3c0, 0.84);
  const taupeLinenMat = furniture.makeFabricMat(0xd5c5af, 0xc0ae95, 0.84);
  const wovenRugMat = furniture.makeFabricMat(0xdccfb9, 0xcbbca3, 0.9);
  const warmCoveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff3de,
      emissive: 0xffd599,
      emissiveIntensity: 0.95,
      roughness: 0.36,
    }),
  );

  const addBox = (w, h, d, x, y, z, mat, cast = true, receive = true) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    group.add(mesh);
    return mesh;
  };

  const addGlassWall = (w, d, x, z, h = 2.04) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, mats.glass, false, false);
    addBox(w + 0.05, 0.12, d + 0.06, x, 0.22, z, bronzeFrameMat, false, true);
    addBox(w + 0.05, 0.065, d + 0.05, x, 0.16 + h, z, bronzeFrameMat, false, false);
  };

  // Helper: Slim Oak Side Credenza / Storage Cabinet
  const addOakCredenza = (x, z, rotY = 0, width = 1.9, depth = 0.48) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0.16, z);
    cg.rotation.y = rotY;
    const body = new THREE.Mesh(
      track(createRoundedSlabGeometry(width, depth, 0.62, 0.04, 0.012, 3, 1)),
      honeyOakMat,
    );
    body.position.y = 0.38;
    body.castShadow = Boolean(quality.shadows);
    const top = new THREE.Mesh(
      track(createRoundedSlabGeometry(width + 0.04, depth + 0.04, 0.05, 0.04, 0.012, 3, 1)),
      travertineTopMat,
    );
    top.position.y = 0.715;
    const base = new THREE.Mesh(
      track(createRoundedSlabGeometry(width - 0.14, depth - 0.1, 0.07, 0.03, 0.01, 2, 1)),
      bronzeFrameMat,
    );
    base.position.y = 0.035;
    cg.add(base, body, top);
    group.add(cg);
    return cg;
  };

  // Helper: Sculpted Indoor Potted Plants via InstancedMesh for High Performance
  const plantCoords = [
    [-12.95, 5.55, 1.0],
    [-12.95, -0.25, 0.96],
    [-12.95, 4.05, 0.9],
    [-12.95, -4.65, 0.92],
    [-12.95, -9.05, 0.98],
    [-12.95, -14.85, 1.04],
    [-7.65, 9.0, 0.94],
    [-5.1, 8.9, 0.88],
    [5.4, 8.9, 0.96],
    [11.6, 8.8, 0.98],
    [5.7, -9.15, 0.94],
    [12.5, -6.35, 0.9],
    [12.75, -14.75, 1.05],
    [7.85, -14.8, 0.92],
  ];

  const potGeo = track(new THREE.CylinderGeometry(0.24, 0.17, 0.42, 12));
  const soilGeo = track(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 10));
  const stemGeo = track(new THREE.CylinderGeometry(0.025, 0.04, 0.78, 7));
  const crownMainGeo = track(new THREE.DodecahedronGeometry(0.32, 1));
  const crownSideGeo = track(new THREE.DodecahedronGeometry(0.22, 1));

  const potInst = new THREE.InstancedMesh(potGeo, mats.plantPot, plantCoords.length);
  const soilInst = new THREE.InstancedMesh(soilGeo, mats.trunk, plantCoords.length);
  const stemInst = new THREE.InstancedMesh(stemGeo, mats.trunk, plantCoords.length);
  const crownInst1 = new THREE.InstancedMesh(crownMainGeo, mats.foliage, plantCoords.length);
  const crownInst2 = new THREE.InstancedMesh(crownSideGeo, mats.foliageDark, plantCoords.length * 2);

  plantCoords.forEach(([px, pz, s], i) => {
    dummy.position.set(px, 0.16 + 0.21 * s, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    potInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 0.41 * s, pz);
    dummy.updateMatrix();
    soilInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 0.76 * s, pz);
    dummy.updateMatrix();
    stemInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.16 + 1.18 * s, pz);
    dummy.rotation.set(i * 0.4, i * 0.9, 0);
    dummy.updateMatrix();
    crownInst1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px + 0.18 * s, 0.16 + 1.0 * s, pz - 0.12 * s);
    dummy.updateMatrix();
    crownInst2.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(px - 0.17 * s, 0.16 + 1.04 * s, pz + 0.14 * s);
    dummy.updateMatrix();
    crownInst2.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  [potInst, soilInst, stemInst, crownInst1, crownInst2].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  // Helper: Compact Oak Desk + Chair for Enclosed Private Offices (Rooms W1 & W4)
  const buildPrivateOfficeUnit = (roomCenterZ) => {
    addBox(4.3, 0.025, 3.6, -11.0, 0.175, roomCenterZ, wovenRugMat, false, true);
    const deskTop = new THREE.Mesh(
      track(createRoundedSlabGeometry(1.05, 1.95, 0.075, 0.08, 0.016, 3, 2)),
      honeyOakMat,
    );
    deskTop.position.set(-11.2, 0.88, roomCenterZ);
    deskTop.castShadow = Boolean(quality.shadows);

    const legSlabGeo = track(createRoundedSlabGeometry(0.9, 0.08, 0.69, 0.03, 0.01, 2, 1));
    const legN = new THREE.Mesh(legSlabGeo, bronzeFrameMat);
    legN.position.set(-11.2, 0.505, roomCenterZ + 0.86);
    const legS = new THREE.Mesh(legSlabGeo, bronzeFrameMat);
    legS.position.set(-11.2, 0.505, roomCenterZ - 0.86);

    const monStand = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 0.24, 0.18)),
      bronzeFrameMat,
    );
    monStand.position.set(-11.05, 1.02, roomCenterZ);
    const monFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, 0.54, 0.96)),
      mats.monitorBody,
    );
    monFrame.position.set(-11.05, 1.24, roomCenterZ);
    const monFace = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.88, 0.46)),
      mats.screenGlow,
    );
    monFace.position.set(-11.085, 1.24, roomCenterZ);
    monFace.rotation.y = -Math.PI / 2;

    group.add(deskTop, legN, legS, monStand, monFrame, monFace);

    furniture.buildExecutiveChair({
      x: -12.15,
      y: 0.16,
      z: roomCenterZ,
      rotY: Math.PI / 2,
      outerMat: matteCharcoalMat,
      cushionMat: matteCharcoalMat,
      metalMat: champagneMat,
      highBack: true,
      castShadow: false,
      parent: group,
    });
    addOakCredenza(-13.25, roomCenterZ, Math.PI / 2, 2.2, 0.45);
  };

  // ========================
  // 1. WEST PERIMETER GLASS ROOMS (x in [-13.6, -8.4], Image 4 Left Column)
  // ========================
  // Room Cross-Dividers
  addGlassWall(5.2, 0.1, -11.0, 5.0, 2.04); // Between W1 & W2
  addGlassWall(5.2, 0.1, -11.0, -0.8, 2.04); // Between W2 & W3
  addGlassWall(5.2, 0.1, -11.0, -5.2, 2.04); // Between W3 & W4
  addGlassWall(5.2, 0.1, -11.0, -9.6, 2.04); // Rear wall of W4

  // East Glass Front Wall along x = -8.4 with open 2.0m doorways into W1..W4
  const frontSegments = [
    [1.2, 8.8], // W1 north leg [8.2..9.4]
    [1.2, 5.6], // W1 south leg [5.0..6.2] -> Door [6.2..8.2]
    [1.7, 3.75], // W2 north leg [2.9..4.6]
    [1.7, 0.05], // W2 south leg [-0.8..0.9] -> Door [0.9..2.9]
    [1.1, -1.75], // W3 north leg [-2.3..-1.2]
    [1.1, -4.65], // W3 south leg [-5.2..-4.1] -> Door [-4.1..-2.3]
    [1.1, -6.15], // W4 north leg [-6.7..-5.6]
    [1.1, -9.05], // W4 south leg [-9.6..-8.5] -> Door [-8.5..-6.7]
  ];
  frontSegments.forEach(([len, cz]) => {
    addGlassWall(0.1, len, -8.4, cz, 2.04);
  });

  // Doorway overhead bronze lintels + vertical mullions
  [7.2, 1.9, -3.2, -7.6].forEach((dz) => {
    addBox(0.12, 0.08, 2.0, -8.4, 2.2, dz, bronzeFrameMat, false, false);
  });
  [9.4, 8.2, 6.2, 5.0, 4.6, 2.9, 0.9, -0.8, -1.2, -2.3, -4.1, -5.2, -5.6, -6.7, -8.5, -9.6].forEach(
    (pz) => {
      addBox(0.14, 2.08, 0.14, -8.4, 1.2, pz, bronzeFrameMat, false, false);
    },
  );

  // Room W1 (z = 7.2) & Room W4 (z = -7.6) Private Offices
  buildPrivateOfficeUnit(7.2);
  buildPrivateOfficeUnit(-7.6);

  // Room W2 (z = 1.9): Rectangular Glass Meeting Room (Long Oak Table + 6 Olive Conference Chairs)
  addBox(4.3, 0.025, 4.3, -11.0, 0.175, 1.9, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -11.0,
    y: 0.16,
    z: 1.9,
    rotY: Math.PI / 2,
    width: 2.75,
    depth: 1.15,
    height: 0.74,
    cornerRadius: 0.18,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: true,
    parent: group,
  });
  [-0.7, 0.7].forEach((dz) => {
    furniture.buildExecutiveChair({
      x: -11.95,
      y: 0.16,
      z: 1.9 + dz,
      rotY: Math.PI / 2,
      scale: 0.92,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -10.05,
      y: 0.16,
      z: 1.9 + dz,
      rotY: -Math.PI / 2,
      scale: 0.92,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });
  furniture.buildExecutiveChair({
    x: -11.0,
    y: 0.16,
    z: 3.55,
    rotY: Math.PI,
    scale: 0.92,
    outerMat: sageGreenMat,
    cushionMat: sageGreenMat,
    metalMat: bronzeFrameMat,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  furniture.buildExecutiveChair({
    x: -11.0,
    y: 0.16,
    z: 0.25,
    rotY: 0,
    scale: 0.92,
    outerMat: sageGreenMat,
    cushionMat: sageGreenMat,
    metalMat: bronzeFrameMat,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  // Wall Meeting Display + Oak Pendant Light inside Glass Meeting Room W2
  addBox(0.08, 1.05, 1.85, -13.55, 1.75, 1.9, mats.monitorBody, false, false);
  addBox(0.03, 0.92, 1.72, -13.49, 1.75, 1.9, mats.screenGlow, false, false);
  addBox(0.18, 0.05, 2.2, -11.0, 3.22, 1.9, warmCoveMat, false, false);

  // Room W3 (z = -3.2): Round Oak Huddle Room (Round Table + 4 Sage Olive Chairs)
  addBox(3.8, 0.025, 3.4, -11.0, 0.175, -3.2, wovenRugMat, false, true);
  furniture.buildLuxuryCoffeeTable({
    x: -11.0,
    y: 0.16,
    z: -3.2,
    width: 1.56,
    depth: 1.56,
    height: 0.74,
    round: true,
    topMat: honeyOakMat,
    baseMat: bronzeFrameMat,
    woodMat: darkOakMat,
    withDecor: false,
    parent: group,
  });
  [
    [-11.9, -3.2, Math.PI / 2],
    [-10.1, -3.2, -Math.PI / 2],
    [-11.0, -2.3, Math.PI],
    [-11.0, -4.1, 0],
  ].forEach(([cx, cz, cr]) => {
    furniture.buildExecutiveChair({
      x: cx,
      y: 0.16,
      z: cz,
      rotY: cr,
      scale: 0.9,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });
  addOakCredenza(-13.25, -3.2, Math.PI / 2, 1.8, 0.44);

  // ========================
  // 2. COLLABORATION AREA + ABOUT ME + CENTRAL WORKSTATION ISLANDS (Image 4 Center)
  // ========================
  // About Me Interactive Showcase positioned cleanly with 1.65m gap to Collaboration Table
  createZoneDisplayBoard(
    -6.7,
    6.0,
    0.42,
    "ABOUT ME",
    "HET NARIYA · FULL STACK DEV",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "about",
  );

  // Shared 4-Seat Oak Collaboration Table (x = -3.0, z = 6.2)
  addBox(3.1, 0.024, 2.5, -3.0, 0.175, 6.2, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -3.0,
    y: 0.16,
    z: 6.2,
    rotY: 0,
    width: 2.1,
    depth: 1.08,
    height: 0.74,
    cornerRadius: 0.15,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: true,
    parent: group,
  });
  [-0.55, 0.55].forEach((dx) => {
    furniture.buildExecutiveChair({
      x: -3.0 + dx,
      y: 0.16,
      z: 7.0,
      rotY: Math.PI,
      scale: 0.9,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -3.0 + dx,
      y: 0.16,
      z: 5.4,
      rotY: 0,
      scale: 0.9,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });

  // Two Central 6-Person Honey Oak Collaborative Workstation Islands ([-3.6, 1.4] & [-3.6, -4.6])
  const islandCenters = [
    [-3.6, 1.4],
    [-3.6, -4.6],
  ];

  const islandTopGeo = track(createRoundedSlabGeometry(1.72, 3.65, 0.085, 0.12, 0.018, 4, 2));
  const islandTroughGeo = track(createRoundedSlabGeometry(0.24, 3.2, 0.12, 0.04, 0.01, 2, 1));
  const islandLegGeo = track(createRoundedSlabGeometry(1.48, 0.09, 0.69, 0.03, 0.01, 2, 1));
  const bushGeo = track(new THREE.DodecahedronGeometry(0.11, 1));

  const monStandGeo = track(new THREE.BoxGeometry(0.14, 0.2, 0.18));
  const monBodyGeo = track(new THREE.BoxGeometry(0.045, 0.44, 0.84));
  const monScreenGeo = track(new THREE.PlaneGeometry(0.76, 0.38));
  const kbdGeo = track(new THREE.BoxGeometry(0.18, 0.025, 0.44));
  const chSeatGeo = track(createRoundedSlabGeometry(0.54, 0.52, 0.085, 0.12, 0.022, 4, 2));
  const chBackGeo = track(createRoundedSlabGeometry(0.08, 0.48, 0.56, 0.03, 0.018, 4, 2));
  const chBaseGeo = track(new THREE.CylinderGeometry(0.05, 0.26, 0.32, 10));

  const islandDesks = new THREE.InstancedMesh(islandTopGeo, honeyOakMat, 2);
  const islandTroughs = new THREE.InstancedMesh(islandTroughGeo, darkOakMat, 2);
  const islandLegs = new THREE.InstancedMesh(islandLegGeo, bronzeFrameMat, 4);
  const deskBushes = new THREE.InstancedMesh(bushGeo, mats.foliage, 12);
  islandDesks.castShadow = Boolean(quality.shadows);

  const wsSeatSpots = []; // 12 total stations across 2 central islands
  islandCenters.forEach(([ix, iz], idx) => {
    dummy.position.set(ix, 0.86, iz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    islandDesks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(ix, 0.945, iz);
    dummy.updateMatrix();
    islandTroughs.setMatrixAt(idx, dummy.matrix);

    [-1.48, 1.48].forEach((lz, lIdx) => {
      dummy.position.set(ix, 0.5, iz + lz);
      dummy.updateMatrix();
      islandLegs.setMatrixAt(idx * 2 + lIdx, dummy.matrix);
    });

    for (let b = 0; b < 6; b += 1) {
      dummy.position.set(ix, 1.07, iz - 1.35 + b * 0.54);
      dummy.rotation.set(b * 0.3, b * 0.8, 0);
      dummy.scale.setScalar(0.95 + (b % 2) * 0.14);
      dummy.updateMatrix();
      deskBushes.setMatrixAt(idx * 6 + b, dummy.matrix);
    }

    [-1.15, 0, 1.15].forEach((dz) => {
      wsSeatSpots.push({ side: -1, x: ix, z: iz + dz }); // West faces +X
      wsSeatSpots.push({ side: 1, x: ix, z: iz + dz }); // East faces -X
    });
  });

  const wsCount = wsSeatSpots.length;
  const monStands = new THREE.InstancedMesh(monStandGeo, bronzeFrameMat, wsCount);
  const monBodies = new THREE.InstancedMesh(monBodyGeo, mats.monitorBody, wsCount);
  const monScreens = new THREE.InstancedMesh(monScreenGeo, mats.screenGlow, wsCount);
  const kbds = new THREE.InstancedMesh(kbdGeo, matteCharcoalMat, wsCount);
  const chSeats = new THREE.InstancedMesh(chSeatGeo, matteCharcoalMat, wsCount);
  const chBacks = new THREE.InstancedMesh(chBackGeo, matteCharcoalMat, wsCount);
  const chBases = new THREE.InstancedMesh(chBaseGeo, champagneMat, wsCount);

  wsSeatSpots.forEach(({ side, x, z }, i) => {
    const monX = x + side * 0.25;
    const screenOffset = side * 0.025;
    const screenRotY = side < 0 ? -Math.PI / 2 : Math.PI / 2;
    const kbdX = x + side * 0.58;
    const chairX = x + side * 1.25;
    const backX = chairX + side * 0.24;

    dummy.position.set(monX, 1.0, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    monStands.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX, 1.24, z);
    dummy.updateMatrix();
    monBodies.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX + screenOffset, 1.24, z);
    dummy.rotation.set(0, screenRotY, 0);
    dummy.updateMatrix();
    monScreens.setMatrixAt(i, dummy.matrix);

    dummy.position.set(kbdX, 0.915, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    kbds.setMatrixAt(i, dummy.matrix);

    dummy.position.set(chairX, 0.54, z);
    dummy.updateMatrix();
    chSeats.setMatrixAt(i, dummy.matrix);

    dummy.position.set(backX, 0.88, z);
    dummy.updateMatrix();
    chBacks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(chairX, 0.34, z);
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

  islandDesks.userData = { interactionType: "panel", panelId: "skills" };
  monBodies.userData = { interactionType: "panel", panelId: "skills" };
  panelMeshes.push(islandDesks, monBodies);

  // Interactive Skills & Stack Console facing across the open workspace cross-aisle
  createZoneDisplayBoard(
    -7.3,
    -1.6,
    Math.PI / 2,
    "SKILLS & STACK",
    "FRONTEND · BACKEND · MYSQL · TOOLS",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
    "skills",
  );

  // ========================
  // 3. FRONT-RIGHT LUXURY LOUNGE (Cream Sofa + Two Olive Armchairs, Image 4 Bottom-Right)
  // ========================
  addBox(5.2, 0.03, 3.3, 8.2, 0.175, 7.55, wovenRugMat, false, true);
  furniture.buildCurvedLoungeSofa({
    x: 8.2,
    y: 0.16,
    z: 8.3,
    rotY: Math.PI,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat, creamBoucleMat],
    seatWidth: 2.6,
    seatDepth: 0.88,
    pillowCount: 3,
    parent: group,
  });
  furniture.buildRoundedArmchair({
    x: 6.0,
    y: 0.16,
    z: 7.15,
    rotY: Math.PI * 0.42,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  furniture.buildRoundedArmchair({
    x: 10.4,
    y: 0.16,
    z: 7.15,
    rotY: -Math.PI * 0.42,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  furniture.buildLuxuryCoffeeTable({
    x: 8.2,
    y: 0.16,
    z: 7.02,
    width: 1.18,
    depth: 1.18,
    height: 0.38,
    round: true,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
    withDecor: true,
    parent: group,
  });

  // ========================
  // 4. REAR-WEST COFFEE PANTRY / BREAK NOOK & REAR-EAST SOFT READING LOUNGE (Image 4 Top Corners)
  // ========================
  // Rear-West Kitchenette / Pantry Counter & 4-Seat Oak Break Table ([-13.5..-7.4, -15.5..-10.2])
  addBox(1.1, 0.88, 3.8, -13.1, 0.6, -13.0, creamBoucleMat, false, true);
  addBox(1.14, 0.06, 3.86, -13.1, 1.07, -13.0, travertineTopMat, false, true);
  addBox(0.32, 0.36, 0.36, -13.05, 1.28, -12.3, matteCharcoalMat); // Espresso maker
  addBox(3.1, 0.025, 2.7, -9.95, 0.175, -12.8, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -9.95,
    y: 0.16,
    z: -12.8,
    rotY: Math.PI / 2,
    width: 1.85,
    depth: 0.95,
    height: 0.74,
    cornerRadius: 0.14,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: false,
    parent: group,
  });
  [-0.5, 0.5].forEach((dz) => {
    furniture.buildExecutiveChair({
      x: -10.75,
      y: 0.16,
      z: -12.8 + dz,
      rotY: Math.PI / 2,
      scale: 0.88,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildExecutiveChair({
      x: -9.15,
      y: 0.16,
      z: -12.8 + dz,
      rotY: -Math.PI / 2,
      scale: 0.88,
      outerMat: sageGreenMat,
      cushionMat: sageGreenMat,
      metalMat: bronzeFrameMat,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });

  // Rear-East Soft Reading Lounge Nook ([+7.4..+13.5, -15.5..-10.2])
  addBox(4.8, 0.025, 3.8, 10.4, 0.175, -13.1, wovenRugMat, false, true);
  furniture.buildCurvedLoungeSofa({
    x: 10.4,
    y: 0.16,
    z: -14.45,
    rotY: 0,
    upholsteryMat: creamBoucleMat,
    baseMat: darkOakMat,
    pillowMats: [sageGreenMat, taupeLinenMat],
    seatWidth: 2.35,
    seatDepth: 0.88,
    pillowCount: 2,
    parent: group,
  });
  furniture.buildRoundedArmchair({
    x: 8.85,
    y: 0.16,
    z: -12.75,
    rotY: Math.PI * 0.72,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  furniture.buildRoundedArmchair({
    x: 11.95,
    y: 0.16,
    z: -12.75,
    rotY: -Math.PI * 0.72,
    upholsteryMat: sageGreenMat,
    baseMat: darkOakMat,
    pillowMat: creamBoucleMat,
    parent: group,
  });
  furniture.buildLuxuryCoffeeTable({
    x: 10.4,
    y: 0.16,
    z: -12.9,
    width: 1.1,
    depth: 1.1,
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
    materials: {
      honeyOakMat,
      darkOakMat,
      travertineTopMat,
      champagneMat,
      bronzeFrameMat,
      sageGreenMat,
      creamBoucleMat,
      taupeLinenMat,
      wovenRugMat,
    },
  };
}
