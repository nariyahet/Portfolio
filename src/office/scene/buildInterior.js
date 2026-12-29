import * as THREE from "three";
import projects from "../../data/projects";
import {
  createLuxuryFurnitureFactory,
  createRoundedSlabGeometry,
} from "../../shared/furniture/createLuxuryFurniture";

export function buildInteriorOffice(scene, ctx, quality) {
  const { mats, track, createSignTexture, loadProjectTexture } = ctx;
  const dummy = new THREE.Object3D();
  const furniture = createLuxuryFurnitureFactory(quality, track);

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
      track(new THREE.BoxGeometry(2.3, 0.82, 0.9)),
      mats.graphite,
    );
    stand.position.y = 0.41;
    stand.castShadow = quality.shadows;
    stand.userData = { interactionType: "panel", panelId };

    const trim = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.36, 0.08, 0.96)),
      mats.titanium,
    );
    trim.position.y = 0.82;
    trim.userData = { interactionType: "panel", panelId };

    const frame = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.2, 1.25, 0.1)),
      mats.monitorBody,
    );
    frame.position.set(0, 1.5, -0.14);
    frame.rotation.x = -0.14;
    frame.castShadow = quality.shadows;
    frame.userData = { interactionType: "panel", panelId };

    const tex = createSignTexture(title, subtitle, bgHex, accentHex, borderHex);
    const screen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.02, 1.08)),
      track(new THREE.MeshBasicMaterial({ map: tex })),
    );
    screen.position.set(0, 1.5, -0.08);
    screen.rotation.x = -0.14;
    screen.userData = { interactionType: "panel", panelId };

    group.add(stand, trim, frame, screen);
    scene.add(group);
    panelMeshes.push(stand, trim, frame, screen);
  };

  // ========================
  // 0. PREMIUM ARCHITECTURAL FLOORING & FRAMED GLASS PARTITIONS
  // ========================
  addBox(27.5, 0.16, 29.5, 0, 0.08, -1, mats.interiorFloor, false, true);
  // Central architectural Titanium-bordered Graphite walkway runner
  addBox(4.0, 0.175, 26.2, 0, 0.09, -0.5, mats.loungeRug, false, true);
  addBox(0.12, 0.18, 26.2, -2.06, 0.09, -0.5, mats.titanium, false, true);
  addBox(0.12, 0.18, 26.2, 2.06, 0.09, -0.5, mats.titanium, false, true);

  // Courtyard glass lobby front partitions with Graphite base sills & Titanium headers
  const addGlassPartition = (w, d, x, z, h = 1.92) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, mats.glass, false, false);
    addBox(w + 0.06, 0.16, d + 0.08, x, 0.24, z, mats.graphite);
    addBox(w + 0.06, 0.07, d + 0.06, x, 0.16 + h, z, mats.titanium);
  };

  addGlassPartition(9.2, 0.12, -8.5, 9.6, 1.95);
  addGlassPartition(9.2, 0.12, 8.5, 9.6, 1.95);

  // Interior glass wing dividers (separating central corridor from Workstations and Showcase Wing)
  addGlassPartition(0.12, 12.2, -3.4, -0.8, 1.88);
  addGlassPartition(0.12, 12.2, 3.4, -0.8, 1.88);
  addGlassPartition(10.2, 0.12, -8.5, -9.8, 1.88);
  addGlassPartition(10.2, 0.12, 8.5, -9.8, 1.88);

  // Vertical Graphite partition posts at glass ends (InstancedMesh)
  const postGeo = track(new THREE.BoxGeometry(0.16, 1.96, 0.16));
  const postCoords = [
    [-3.9, 9.6],
    [3.9, 9.6],
    [-3.4, 5.3],
    [-3.4, -0.8],
    [-3.4, -6.9],
    [3.4, 5.3],
    [3.4, -0.8],
    [3.4, -6.9],
  ];
  const glassPosts = new THREE.InstancedMesh(
    postGeo,
    mats.graphite,
    postCoords.length,
  );
  postCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 1.14, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    glassPosts.setMatrixAt(idx, dummy.matrix);
  });
  glassPosts.instanceMatrix.needsUpdate = true;
  scene.add(glassPosts);

  // ========================
  // 1. LUXURY CURVED RECEPTION DESK (z ~ 4.8..6.1)
  // ========================
  const receptionGroup = new THREE.Group();
  scene.add(receptionGroup);
  const receptionMeshes = [];

  // 7-segment sweeping convex architectural arc facing +Z incoming visitors
  // Sculpted beveled slabs keep x within [-2.4, 2.4] so x = 2.85 walkway remains cleanly open
  const arcSegments = 7;
  const arcSpan = Math.PI * 0.78;
  const segBodyGeo = track(createRoundedSlabGeometry(0.8, 0.92, 0.96, 0.08, 0.018, 4, 1));
  const segPlinthGeo = track(createRoundedSlabGeometry(0.82, 0.94, 0.14, 0.08, 0.012, 4, 1));
  const segTopGeo = track(createRoundedSlabGeometry(0.88, 1.12, 0.11, 0.1, 0.02, 4, 2));
  const ribGeo = track(new THREE.BoxGeometry(0.06, 0.88, 0.06));

  for (let i = 0; i < arcSegments; i++) {
    const t = i / (arcSegments - 1) - 0.5;
    const angle = t * arcSpan;
    const rx = Math.sin(angle) * 2.18;
    const rz = 5.05 + Math.cos(angle) * 0.86;
    const rotY = -angle;

    const plinth = new THREE.Mesh(segPlinthGeo, mats.graphite);
    plinth.position.set(rx, 0.23, rz);
    plinth.rotation.y = rotY;
    plinth.userData = { interactionType: "reception" };

    const body = new THREE.Mesh(segBodyGeo, mats.titanium);
    body.position.set(rx, 0.76, rz);
    body.rotation.y = rotY;
    body.castShadow = quality.shadows;
    body.receiveShadow = quality.shadows;
    body.userData = { interactionType: "reception" };

    const top = new THREE.Mesh(segTopGeo, mats.iceSilver);
    top.position.set(rx, 1.28, rz);
    top.rotation.y = rotY;
    top.castShadow = quality.shadows;
    top.userData = { interactionType: "reception" };

    // Architectural vertical Graphite rib on front fascia
    const rib = new THREE.Mesh(ribGeo, mats.graphite);
    rib.position.set(
      rx + Math.sin(angle) * 0.46,
      0.76,
      rz + Math.cos(angle) * 0.46,
    );
    rib.rotation.y = rotY;

    receptionGroup.add(plinth, body, top, rib);
    receptionMeshes.push(plinth, body, top);
  }

  // Luxury curved reception front signage
  const receptionSignTex = createSignTexture(
    "RECEPTION",
    "HET NARIYA · HQ",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const receptionSignMat = track(
    new THREE.MeshBasicMaterial({ map: receptionSignTex }),
  );
  const recSignGeo = track(new THREE.PlaneGeometry(2.05, 0.62));
  const recSign = new THREE.Mesh(recSignGeo, receptionSignMat);
  recSign.position.set(0, 0.76, 6.4);
  recSign.userData = { interactionType: "reception" };
  receptionGroup.add(recSign);
  receptionMeshes.push(recSign);

  // Reception computer display, keyboard, desktop plant & ergonomic chair behind curved desk
  const recMonitor = addBox(0.95, 0.54, 0.06, -0.52, 1.66, 5.45, mats.monitorBody);
  recMonitor.userData = { interactionType: "reception" };
  addBox(0.86, 0.46, 0.02, -0.52, 1.66, 5.41, mats.screenGlow, false, false);
  addBox(0.14, 0.28, 0.1, -0.52, 1.42, 5.45, mats.titanium);
  addBox(0.5, 0.04, 0.18, -0.52, 1.35, 5.18, mats.graphite);
  // Desktop mini accent planter on right wing of counter
  addBox(0.24, 0.18, 0.24, 1.4, 1.42, 5.38, mats.graphite);
  addBox(0.28, 0.18, 0.28, 1.4, 1.56, 5.38, mats.foliage);
  receptionMeshes.push(recMonitor);

  // Contoured ergonomic chair behind curved reception desk ([0.35, 0.16, 4.18])
  furniture.buildExecutiveChair({
    x: 0.35,
    y: 0.16,
    z: 4.18,
    rotY: 0,
    outerMat: mats.graphite,
    cushionMat: mats.chairFabric,
    metalMat: mats.titanium,
    highBack: false,
    parent: scene,
  });

  // ========================
  // 2. FRONT LOBBY WAITING LOUNGE (Front-Right inside lobby [8.2, 7.6])
  // Harmonized Monochrome Charcoal/Graphite Executive Palette
  // ========================
  const loungeBoucleMat = furniture.makeFabricMat(0x353b44, 0x252930, 0.84);
  const loungeWarmPillowMat = furniture.makeFabricMat(0x555d68, 0x353b44, 0.82);
  const loungeSlatePillowMat = furniture.makeFabricMat(0xaeb5be, 0x89929c, 0.78);
  const loungeMarbleMat = furniture.makeMarbleMat(0x252930, 0x353b44, 0.26);

  addBox(4.2, 0.05, 2.8, 8.2, 0.185, 7.55, mats.loungeRug, false, true);
  // Curved Bouclé Waiting Sofa facing -Z toward Lobby Coffee Table
  furniture.buildCurvedLoungeSofa({
    x: 8.2,
    y: 0.19,
    z: 8.25,
    rotY: Math.PI,
    upholsteryMat: loungeBoucleMat,
    baseMat: mats.graphite,
    pillowMats: [loungeWarmPillowMat, loungeSlatePillowMat, loungeBoucleMat],
    seatWidth: 2.5,
    seatDepth: 0.88,
    pillowCount: 3,
    parent: scene,
  });
  // Honed Stone & Titanium Lobby Coffee Table
  furniture.buildLuxuryCoffeeTable({
    x: 8.2,
    y: 0.19,
    z: 6.95,
    width: 1.4,
    depth: 0.8,
    height: 0.36,
    topMat: loungeMarbleMat,
    baseMat: mats.titanium,
    woodMat: mats.graphite,
    accentMat: loungeWarmPillowMat,
    withDecor: true,
    parent: scene,
  });

  // ========================
  // 3. ENGINEERING WORKSTATIONS (Left Wing — InstancedMesh Beveled Architectural Forms)
  // ========================
  const stationPositions = [
    [-9.8, 2.2],
    [-6.2, 2.2],
    [-9.8, -2.5],
    [-6.2, -2.5],
    [-9.8, -6.5],
    [-6.2, -6.5],
  ];

  const wsDeskGeo = track(createRoundedSlabGeometry(2.55, 1.15, 0.09, 0.1, 0.018, 4, 2));
  const wsMonitorGeo = track(new THREE.BoxGeometry(1.05, 0.58, 0.06));
  const wsScreenGeo = track(new THREE.PlaneGeometry(0.96, 0.5));
  const wsKeyboardGeo = track(new THREE.BoxGeometry(0.55, 0.04, 0.2));
  const wsChairSeatGeo = track(createRoundedSlabGeometry(0.58, 0.54, 0.095, 0.12, 0.024, 4, 2));
  const wsChairBackGeo = track(createRoundedSlabGeometry(0.52, 0.08, 0.62, 0.04, 0.02, 4, 2));
  const wsChairBaseGeo = track(new THREE.CylinderGeometry(0.055, 0.3, 0.32, 10));

  const count = stationPositions.length;
  const wsDesks = new THREE.InstancedMesh(wsDeskGeo, mats.iceSilverMatte, count);
  const wsMonitors = new THREE.InstancedMesh(wsMonitorGeo, mats.monitorBody, count);
  const wsScreens = new THREE.InstancedMesh(wsScreenGeo, mats.screenGlow, count);
  const wsKeyboards = new THREE.InstancedMesh(wsKeyboardGeo, mats.graphite, count);
  const wsSeats = new THREE.InstancedMesh(wsChairSeatGeo, mats.chairFabric, count);
  const wsBacks = new THREE.InstancedMesh(wsChairBackGeo, mats.graphite, count);
  const wsBases = new THREE.InstancedMesh(wsChairBaseGeo, mats.titanium, count);
  wsDesks.castShadow = quality.shadows;

  stationPositions.forEach(([wx, wz], idx) => {
    dummy.position.set(wx, 0.85, wz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    wsDesks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 1.25, wz - 0.34);
    dummy.updateMatrix();
    wsMonitors.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 1.25, wz - 0.305);
    dummy.updateMatrix();
    wsScreens.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 0.92, wz + 0.08);
    dummy.updateMatrix();
    wsKeyboards.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 0.54, wz + 0.82);
    dummy.updateMatrix();
    wsSeats.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 0.89, wz + 1.07);
    dummy.updateMatrix();
    wsBacks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 0.34, wz + 0.82);
    dummy.updateMatrix();
    wsBases.setMatrixAt(idx, dummy.matrix);
  });

  // About Me interactive showcase in front-left atrium
  createZoneDisplayBoard(
    -7.4,
    6.4,
    0.45,
    "ABOUT ME",
    "HET NARIYA · FULL STACK DEV",
    "#30343b",
    "#dce1e5",
    "#89939d",
    "about",
  );

  [wsDesks, wsMonitors, wsScreens, wsKeyboards, wsSeats, wsBacks, wsBases].forEach(
    (mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      scene.add(mesh);
    },
  );

  wsDesks.userData = { interactionType: "panel", panelId: "skills" };
  wsMonitors.userData = { interactionType: "panel", panelId: "skills" };
  panelMeshes.push(wsDesks, wsMonitors);

  // Interactive Skills Stack Board on Skills left wall
  createZoneDisplayBoard(
    -12.1,
    -2.5,
    Math.PI / 2,
    "SKILLS & STACK",
    "FRONTEND · BACKEND · MYSQL · TOOLS",
    "#30343b",
    "#dce1e5",
    "#89939d",
    "skills",
  );

  // Desk leg frames (Rounded Graphite panel frames via InstancedMesh)
  const legGeo = track(createRoundedSlabGeometry(0.11, 0.96, 0.7, 0.045, 0.012, 3, 1));
  const wsLegs = new THREE.InstancedMesh(legGeo, mats.graphite, count * 2);
  stationPositions.forEach(([wx, wz], idx) => {
    dummy.position.set(wx - 1.12, 0.45, wz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    wsLegs.setMatrixAt(idx * 2, dummy.matrix);

    dummy.position.set(wx + 1.12, 0.45, wz);
    dummy.updateMatrix();
    wsLegs.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  wsLegs.instanceMatrix.needsUpdate = true;
  scene.add(wsLegs);

  // ========================
  // 4. PROJECTS SHOWCASE WING (Right Wing — 6 Interactive Project Kiosks)
  // ========================
  const projectKiosks = [];
  const kioskCoords = [
    [6.3, 2.2],
    [10.2, 2.2],
    [6.3, -1.5],
    [10.2, -1.5],
    [6.3, -5.2],
    [10.2, -5.2],
  ];

  const kioskStandGeo = track(new THREE.BoxGeometry(2.3, 0.82, 1.05));
  const kioskTrimGeo = track(new THREE.BoxGeometry(2.38, 0.08, 1.12));
  const kioskFrameGeo = track(new THREE.BoxGeometry(2.05, 1.24, 0.1));
  const kioskScreenGeo = track(new THREE.PlaneGeometry(1.9, 1.08));
  const kioskHighlightGeo = track(new THREE.RingGeometry(1.2, 1.38, 28));

  projects.slice(0, 6).forEach((project, idx) => {
    const [kx, kz] = kioskCoords[idx];
    const kioskGroup = new THREE.Group();
    kioskGroup.position.set(kx, 0.16, kz);

    const stand = new THREE.Mesh(kioskStandGeo, mats.graphite);
    stand.position.y = 0.41;
    stand.castShadow = quality.shadows;
    stand.userData = { interactionType: "project", projectSlug: project.slug };

    const trim = new THREE.Mesh(kioskTrimGeo, mats.titanium);
    trim.position.y = 0.82;
    trim.userData = { interactionType: "project", projectSlug: project.slug };

    const frame = new THREE.Mesh(kioskFrameGeo, mats.monitorBody);
    frame.position.set(0, 1.48, -0.2);
    frame.rotation.x = -0.18;
    frame.castShadow = quality.shadows;
    frame.userData = { interactionType: "project", projectSlug: project.slug };

    const screenTex = loadProjectTexture(project.image);
    const screenMat = track(new THREE.MeshBasicMaterial({ map: screenTex }));
    const screen = new THREE.Mesh(kioskScreenGeo, screenMat);
    screen.position.set(0, 1.48, -0.14);
    screen.rotation.x = -0.18;
    screen.userData = { interactionType: "project", projectSlug: project.slug };

    const highlightMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xdce1e5,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.36,
      }),
    );
    const highlight = new THREE.Mesh(kioskHighlightGeo, highlightMat);
    highlight.rotation.x = -Math.PI / 2;
    highlight.position.y = 0.03;

    kioskGroup.add(stand, trim, frame, screen, highlight);
    scene.add(kioskGroup);

    projectKiosks.push({
      slug: project.slug,
      meshes: [stand, trim, frame, screen],
      highlight,
      highlightMat,
    });
  });

  // ========================
  // 5. LUXURY EXECUTIVE / SERVICES WAITING LOUNGE (Rear-Right [8.6, -7.8])
  // ========================
  addBox(4.0, 0.06, 3.2, 8.8, 0.185, -7.8, mats.loungeRug, false, true);
  const { primaryMesh: loungeSofa } = furniture.buildCurvedLoungeSofa({
    x: 8.6,
    y: 0.19,
    z: -8.66,
    rotY: 0,
    upholsteryMat: loungeBoucleMat,
    baseMat: mats.graphite,
    pillowMats: [loungeWarmPillowMat, loungeSlatePillowMat, loungeBoucleMat],
    seatWidth: 2.75,
    seatDepth: 0.92,
    pillowCount: 3,
    parent: scene,
  });

  // Coordinated Rounded Barrel Accent Armchair
  const { primaryMesh: loungeChair } = furniture.buildRoundedArmchair({
    x: 11.1,
    y: 0.19,
    z: -7.6,
    rotY: -Math.PI * 0.5,
    upholsteryMat: loungeSlatePillowMat,
    baseMat: mats.titanium,
    pillowMat: loungeBoucleMat,
    parent: scene,
  });

  // Honed Stone & Brushed Titanium Coffee Table w/ Book & Bowl
  const { primaryMesh: loungeTable } = furniture.buildLuxuryCoffeeTable({
    x: 8.6,
    y: 0.19,
    z: -7.2,
    width: 1.6,
    depth: 0.9,
    height: 0.38,
    topMat: loungeMarbleMat,
    baseMat: mats.titanium,
    woodMat: mats.graphite,
    accentMat: loungeWarmPillowMat,
    withDecor: true,
    parent: scene,
  });

  [loungeSofa, loungeChair, loungeTable].forEach((m) => {
    if (!m) return;
    m.userData = { interactionType: "panel", panelId: "services-experience" };
    panelMeshes.push(m);
  });

  createZoneDisplayBoard(
    12.2,
    -7.8,
    -Math.PI / 2,
    "SERVICES",
    "EXPERIENCE & COLLABORATION",
    "#30343b",
    "#dce1e5",
    "#89939d",
    "services-experience",
  );

  // ========================
  // 6. LUXURY EXECUTIVE / CEO CABIN (Warm Ivory, Walnut, Champagne Gold & Deep Brown)
  // ========================
  const ceoIvoryStoneMat = furniture.makeMarbleMat(0xe9ded0, 0xcab69b, 0.25);
  const ceoWarmBeigeMat = furniture.makeFabricMat(0xd5bba5, 0xc4a78f, 0.88);
  const ceoWalnutMat = furniture.makeWoodMat(0x62412c, 0x452b1b, 0.36);
  const ceoDeepBrownMat = furniture.makeLeatherMat(0x49352c, 0.42);
  const ceoCognacLeatherMat = furniture.makeLeatherMat(0x824d31, 0.42);
  const ceoChampagneGoldMat = furniture.makeMetalMat(0xc5a477, 0.28, 0.85);
  const ceoWarmGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0xffe4bd }),
  );
  const ceoIvoryBoucleMat = furniture.makeFabricMat(0xede4d8, 0xd8cab7, 0.88);

  // Full-height architectural glass partitions (Titanium Graphite framing + Champagne Gold accent sill)
  addGlassPartition(5.1, 0.12, -4.65, -10.2, 1.98);
  addGlassPartition(5.1, 0.12, 4.65, -10.2, 1.98);
  addBox(4.3, 0.1, 0.16, 0, 2.12, -10.2, mats.graphite);
  addBox(4.3, 0.03, 0.18, 0, 2.08, -10.2, ceoChampagneGoldMat, false, false);
  addGlassPartition(0.12, 5.6, -7.2, -13, 1.98);
  addGlassPartition(0.12, 5.6, 7.2, -13, 1.98);

  // Luxury Honed Ivory Marble Cabin Floor Inlay framed in Champagne Gold
  addBox(14.08, 0.018, 5.34, 0, 0.168, -12.95, ceoChampagneGoldMat, false, true);
  addBox(13.9, 0.022, 5.18, 0, 0.171, -12.95, ceoIvoryStoneMat, false, true);

  // Warm Ivory Plaster Back Wall + Fluted Walnut Panels + Warm 2900K Cove Strips
  addBox(14.1, 2.38, 0.08, 0, 1.38, -15.72, ceoIvoryStoneMat, false, true);
  const fluteGeo = track(new THREE.BoxGeometry(0.11, 2.05, 0.055));
  const fluteCoords = [];
  for (let i = 0; i < 20; i++) {
    const fx = -6.35 + i * 0.67;
    if (fx < -3.05 || fx > 2.2) {
      fluteCoords.push([fx, 1.36, -15.64]);
    }
  }
  const flutes = new THREE.InstancedMesh(fluteGeo, ceoWalnutMat, fluteCoords.length);
  fluteCoords.forEach(([fx, fy, fz], idx) => {
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    flutes.setMatrixAt(idx, dummy.matrix);
  });
  flutes.instanceMatrix.needsUpdate = true;
  scene.add(flutes);

  // Center Deep Walnut & Deep Brown Architectural Feature Backdrop + Champagne Gold Frame
  addBox(5.04, 2.1, 0.14, -0.4, 1.42, -15.65, ceoDeepBrownMat);
  addBox(5.12, 0.06, 0.18, -0.4, 2.5, -15.64, ceoChampagneGoldMat);
  addBox(0.05, 1.94, 0.04, -2.95, 1.42, -15.56, ceoWarmGlowMat, false, false);
  addBox(0.05, 1.94, 0.04, 2.15, 1.42, -15.56, ceoWarmGlowMat, false, false);

  // Architectural Built-In Illuminated Walnut Bookshelf (West Cabin Feature Wall)
  const shelfFrameX = -5.0;
  const shelfFrameZ = -15.32;
  addBox(2.7, 2.12, 0.56, shelfFrameX, 1.24, shelfFrameZ, ceoDeepBrownMat);
  addBox(2.48, 1.94, 0.34, shelfFrameX, 1.24, shelfFrameZ + 0.04, ceoDeepBrownMat);
  for (let sy = 0; sy < 4; sy += 1) {
    const shelfY = 0.52 + sy * 0.46;
    addBox(2.5, 0.045, 0.48, shelfFrameX, shelfY, shelfFrameZ + 0.08, ceoWalnutMat);
    addBox(2.34, 0.015, 0.025, shelfFrameX, shelfY - 0.022, shelfFrameZ + 0.18, ceoWarmGlowMat, false, false);
  }
  // Curated books, brass sculpture & miniature ceramic accents on shelves
  const bookColors = [ceoCognacLeatherMat, ceoIvoryStoneMat, ceoChampagneGoldMat, ceoWalnutMat];
  for (let b = 0; b < 6; b += 1) {
    addBox(0.08, 0.25 + (b % 3) * 0.03, 0.24, -5.82 + b * 0.105, 1.11, -15.1, bookColors[b % bookColors.length]);
  }
  for (let b = 0; b < 5; b += 1) {
    addBox(0.085, 0.23 + (b % 2) * 0.04, 0.24, -4.55 + b * 0.1, 1.57, -15.1, bookColors[(b + 1) % bookColors.length]);
  }
  addBox(0.24, 0.26, 0.22, -5.65, 1.58, -15.1, ceoChampagneGoldMat);
  addBox(0.28, 0.18, 0.24, -4.45, 0.65, -15.1, ceoIvoryStoneMat);

  // Executive Wall Branding mounted prominently above CEO sightline
  const ceoWallTex = createSignTexture(
    "HETNARIYA.DEV",
    "EXECUTIVE SUITE · CEO CABIN",
    "#49352C",
    "#E9DED0",
    "#C5A477",
  );
  const ceoWallMat = track(new THREE.MeshBasicMaterial({ map: ceoWallTex }));
  const ceoWallGeo = track(new THREE.PlaneGeometry(3.25, 0.8));
  const ceoWallSign = new THREE.Mesh(ceoWallGeo, ceoWallMat);
  ceoWallSign.position.set(-0.4, 2.02, -15.55);
  ceoWallSign.userData = { interactionType: "panel", panelId: "contact" };
  scene.add(ceoWallSign);
  panelMeshes.push(ceoWallSign);

  // Warm Sand-Beige & Ivory Woven Rug under Executive Desk (trimmed in Champagne Gold)
  addBox(4.95, 0.024, 3.55, -1.6, 0.182, -13.78, ceoChampagneGoldMat, false, true);
  addBox(4.74, 0.028, 3.34, -1.6, 0.186, -13.78, ceoWarmBeigeMat, false, true);

  // Luxury Waterfall Ivory Marble & Fluted Walnut Executive Desk (center open so CEO stays 100% visible!)
  const { group: execDeskGroup, topMesh: execDesk, frontMesh: execDeskApron } =
    furniture.buildExecutiveDesk({
      x: -1.6,
      y: 0.19,
      z: -13.62,
      rotY: 0,
      width: 3.96,
      depth: 1.32,
      topMat: ceoIvoryStoneMat,
      woodMat: ceoWalnutMat,
      trimMat: ceoChampagneGoldMat,
      chairFacingSide: "back",
      parent: scene,
    });

  // Warm Espresso Leather Desk Blotter & Brass Accessories
  addBox(1.24, 0.014, 0.52, -1.6, 0.962, -13.78, ceoDeepBrownMat);
  addBox(0.5, 0.02, 0.16, -1.65, 0.978, -13.84, ceoIvoryStoneMat);
  addBox(0.08, 0.024, 0.12, -1.25, 0.978, -13.84, ceoChampagneGoldMat);
  // Brass pen stand & hardcover executive planner
  addBox(0.085, 0.11, 0.085, -0.82, 1.015, -13.28, ceoChampagneGoldMat);
  addBox(0.24, 0.022, 0.32, -2.06, 0.968, -13.82, ceoCognacLeatherMat);

  // Single Sleek Curved Display positioned on Left Wing so Center CEO Sightline stays 100% open
  const execMonFootGeo = track(new THREE.BoxGeometry(0.26, 0.02, 0.19));
  const execMonNeckGeo = track(new THREE.BoxGeometry(0.065, 0.32, 0.05));
  const execMonBodyGeo = track(new THREE.BoxGeometry(0.86, 0.43, 0.038));
  const execMonScreenGeo = track(new THREE.BoxGeometry(0.8, 0.37, 0.012));

  const monGroup = new THREE.Group();
  monGroup.position.set(-2.78, 0.958, -13.42);
  monGroup.rotation.y = Math.PI - 0.36;

  const monFoot = new THREE.Mesh(execMonFootGeo, ceoChampagneGoldMat);
  monFoot.position.set(0, 0.01, 0);
  const monNeck = new THREE.Mesh(execMonNeckGeo, mats.graphite);
  monNeck.position.set(0, 0.17, -0.02);
  const execMonitorLeft = new THREE.Mesh(execMonBodyGeo, mats.monitorBody);
  execMonitorLeft.position.set(0, 0.35, 0.015);
  execMonitorLeft.castShadow = quality.shadows;
  const monScreen = new THREE.Mesh(execMonScreenGeo, mats.screenGlow);
  monScreen.position.set(0, 0.35, 0.035);
  monGroup.add(monFoot, monNeck, execMonitorLeft, monScreen);
  scene.add(monGroup);

  // Slim Architectural Open Laptop on Right Wing (keeps center desk surface open)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.42, 0.958, -13.56);
  laptopGroup.rotation.y = Math.PI + 0.42;

  const laptopBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.4, 0.016, 0.27)),
    ceoChampagneGoldMat,
  );
  laptopBase.position.set(0, 0.008, 0);
  const laptopKeys = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.34, 0.006, 0.14)),
    mats.graphite,
  );
  laptopKeys.position.set(0, 0.018, -0.025);
  const laptopHinge = new THREE.Group();
  laptopHinge.position.set(0, 0.016, -0.13);
  laptopHinge.rotation.x = -0.26;
  const laptopLidShell = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.4, 0.26, 0.014)),
    mats.graphite,
  );
  laptopLidShell.position.set(0, 0.13, 0);
  const laptopDisplay = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.22, 0.008)),
    mats.screenGlow,
  );
  laptopDisplay.position.set(0, 0.13, 0.008);
  laptopHinge.add(laptopLidShell, laptopDisplay);
  laptopGroup.add(laptopBase, laptopKeys, laptopHinge);
  scene.add(laptopGroup);

  // Minimalist Warm Brass & Walnut Desk Lamp on Left Edge
  addBox(0.18, 0.024, 0.18, -3.28, 0.968, -13.86, ceoChampagneGoldMat);
  addBox(0.036, 0.36, 0.036, -3.3, 1.155, -13.88, ceoWalnutMat);
  addBox(0.26, 0.04, 0.11, -3.18, 1.345, -13.86, ceoChampagneGoldMat);
  addBox(0.2, 0.014, 0.08, -3.18, 1.32, -13.86, ceoWarmGlowMat, false, false);

  // Contoured High-Back Ivory & Espresso Leather Ergonomic Executive CEO Chair (5-Star Base)
  const { primaryMesh: ceoChairSeat } = furniture.buildExecutiveChair({
    x: -1.6,
    y: 0.19,
    z: -14.52,
    rotY: 0,
    outerMat: ceoDeepBrownMat,
    cushionMat: ceoIvoryBoucleMat,
    metalMat: ceoChampagneGoldMat,
    highBack: true,
    parent: scene,
  });

  // Two Sculpted Cognac-Leather Barrel Visitor Chairs on Slender Champagne Gold Frames
  const { primaryMesh: vChair1 } = furniture.buildVisitorArmchair({
    x: -2.3,
    y: 0.19,
    z: -12.35,
    rotY: 0.18,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    parent: scene,
  });
  const { primaryMesh: vChair2 } = furniture.buildVisitorArmchair({
    x: -0.92,
    y: 0.19,
    z: -12.35,
    rotY: -0.18,
    upholsteryMat: ceoCognacLeatherMat,
    accentMat: ceoDeepBrownMat,
    frameMat: ceoChampagneGoldMat,
    backDirection: "back",
    parent: scene,
  });

  // Luxury CEO Lounge Corner (Right Wing x ~ +2.35..+5.95)
  addBox(3.7, 0.025, 2.95, 3.8, 0.186, -13.3, ceoWarmBeigeMat, false, true);

  // Curved Warm Ivory Bouclé Executive Lounge Sofa w/ Pinched Cognac & Espresso Cushions
  const { primaryMesh: execSofa } = furniture.buildCurvedLoungeSofa({
    x: 3.75,
    y: 0.19,
    z: -14.08,
    rotY: 0,
    upholsteryMat: ceoIvoryBoucleMat,
    baseMat: ceoChampagneGoldMat,
    pillowMats: [ceoCognacLeatherMat, ceoDeepBrownMat, ceoWarmBeigeMat],
    seatWidth: 2.5,
    seatDepth: 0.9,
    pillowCount: 3,
    parent: scene,
  });

  // Paired Rounded Barrel Cognac Leather Accent Armchair
  const { primaryMesh: execAccentChair } = furniture.buildRoundedArmchair({
    x: 5.55,
    y: 0.19,
    z: -12.65,
    rotY: -0.45,
    upholsteryMat: ceoCognacLeatherMat,
    baseMat: ceoChampagneGoldMat,
    pillowMat: ceoIvoryBoucleMat,
    parent: scene,
  });

  // Honed Ivory Marble & Walnut Oval Executive Coffee Table + Decor
  const { primaryMesh: execTable } = furniture.buildLuxuryCoffeeTable({
    x: 3.75,
    y: 0.19,
    z: -12.52,
    width: 1.52,
    depth: 0.86,
    height: 0.38,
    topMat: ceoIvoryStoneMat,
    baseMat: ceoChampagneGoldMat,
    woodMat: ceoWalnutMat,
    accentMat: ceoCognacLeatherMat,
    withDecor: true,
    parent: scene,
  });

  // Champagne Gold Linear Architectural Pendant above Executive Desk + Warm Soft Accent Light
  addBox(2.5, 0.055, 0.12, -1.6, 3.18, -13.62, ceoChampagneGoldMat, false, false);
  addBox(2.38, 0.025, 0.08, -1.6, 3.145, -13.62, ceoWarmGlowMat, false, false);
  if (quality.tier !== "low") {
    const ceoWarmLight = new THREE.PointLight(0xffdfb8, 3.2, 13, 1.8);
    ceoWarmLight.position.set(-1.4, 2.95, -13.3);
    scene.add(ceoWarmLight);
  }

  [
    execDesk,
    execDeskApron,
    execMonitorLeft,
    laptopBase,
    laptopLidShell,
    ceoChairSeat,
    execSofa,
    execAccentChair,
    execTable,
    vChair1,
    vChair2,
  ].forEach((m) => {
    if (!m) return;
    m.userData = { interactionType: "panel", panelId: "contact" };
    panelMeshes.push(m);
  });

  // ========================
  // 7. ARCHITECTURAL INDOOR PLANTS & LINEAR CEILING LIGHTS (InstancedMesh)
  // ========================
  const plantCoords = [
    [-3.1, 8.6],
    [3.1, 8.6],
    [-2.7, 5.2],
    [2.9, 3.8],
    [-12.6, 4.5],
    [-12.6, -8.5],
    [12.6, 4.5],
    [12.6, -8.5],
    [-6.2, -14.8],
    [6.2, -14.8],
  ];
  const potGeo = track(new THREE.CylinderGeometry(0.3, 0.24, 0.56, 12));
  const rimGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 12));
  const leafBallGeo = track(new THREE.DodecahedronGeometry(0.46, 0));
  const upperLeafGeo = track(new THREE.DodecahedronGeometry(0.32, 0));

  const pots = new THREE.InstancedMesh(potGeo, mats.plantPot, plantCoords.length);
  const rims = new THREE.InstancedMesh(rimGeo, mats.titanium, plantCoords.length);
  const leaves = new THREE.InstancedMesh(
    leafBallGeo,
    mats.foliageDark,
    plantCoords.length,
  );
  const upperLeaves = new THREE.InstancedMesh(
    upperLeafGeo,
    mats.foliage,
    plantCoords.length,
  );

  plantCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 0.44, pz);
    dummy.rotation.set(0, idx * 0.6, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pots.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 0.72, pz);
    dummy.updateMatrix();
    rims.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 1.0, pz);
    dummy.updateMatrix();
    leaves.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px + 0.05, 1.32, pz - 0.04);
    dummy.rotation.set(0.2, idx * 1.1, 0);
    dummy.updateMatrix();
    upperLeaves.setMatrixAt(idx, dummy.matrix);
  });
  [pots, rims, leaves, upperLeaves].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    scene.add(m);
  });

  // Suspended Modern Linear Ceiling LED Lights (Anchored smoothly to y = 3.96 ceiling coffers)
  const beamCoords = [
    [0, 3.68, 5.4],
    [0, 3.68, -1.5],
    [0, 3.68, -8.2],
    [0, 3.68, -13.2],
    [-8.0, 3.68, -2.0],
    [8.2, 3.68, -2.0],
  ];
  const beamHousingGeo = track(new THREE.BoxGeometry(2.75, 0.09, 0.34));
  const beamDiffuserGeo = track(new THREE.BoxGeometry(2.6, 0.04, 0.24));
  const beamRodGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 6));

  const beamHousings = new THREE.InstancedMesh(
    beamHousingGeo,
    mats.graphite,
    beamCoords.length,
  );
  const beamDiffusers = new THREE.InstancedMesh(
    beamDiffuserGeo,
    mats.ceilingLight,
    beamCoords.length,
  );
  const beamRods = new THREE.InstancedMesh(
    beamRodGeo,
    mats.titanium,
    beamCoords.length * 2,
  );
  beamCoords.forEach(([bx, by, bz], idx) => {
    dummy.position.set(bx, by + 0.03, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beamHousings.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(bx, by - 0.01, bz);
    dummy.updateMatrix();
    beamDiffusers.setMatrixAt(idx, dummy.matrix);

    [-1.05, 1.05].forEach((ox, rIdx) => {
      dummy.position.set(bx + ox, by + 0.19, bz);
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
  };
}
