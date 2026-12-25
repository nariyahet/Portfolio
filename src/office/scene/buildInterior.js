import * as THREE from "three";
import projects from "../../data/projects";

export function buildInteriorOffice(scene, ctx, quality) {
  const { mats, track, createSignTexture, loadProjectTexture } = ctx;
  const dummy = new THREE.Object3D();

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
  // Keeps x within [-2.4, 2.4] so x = 2.85 walkway remains cleanly open
  const arcSegments = 7;
  const arcSpan = Math.PI * 0.78;
  const segBodyGeo = track(new THREE.BoxGeometry(0.78, 0.96, 0.92));
  const segPlinthGeo = track(new THREE.BoxGeometry(0.8, 0.14, 0.94));
  const segTopGeo = track(new THREE.BoxGeometry(0.86, 0.11, 1.12));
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

  // Receptionist ergonomic chair at [0.35, 0.16, 4.18]
  addBox(0.56, 0.1, 0.52, 0.35, 0.52, 4.18, mats.chairFabric);
  addBox(0.52, 0.62, 0.09, 0.35, 0.86, 3.92, mats.graphite);
  addBox(0.1, 0.32, 0.1, 0.35, 0.32, 4.18, mats.titanium);

  // ========================
  // 2. FRONT LOBBY WAITING LOUNGE (Front-Right inside lobby [8.2, 7.6])
  // ========================
  addBox(4.2, 0.05, 2.8, 8.2, 0.185, 7.55, mats.loungeRug, false, true);
  // Modern 2-seat Ice Silver Waiting Sofa facing -Z
  addBox(2.5, 0.14, 0.92, 8.2, 0.23, 8.3, mats.graphite);
  addBox(2.35, 0.24, 0.82, 8.2, 0.42, 8.25, mats.loungeSofa);
  addBox(2.45, 0.46, 0.2, 8.2, 0.68, 8.66, mats.loungeChair);
  addBox(0.2, 0.4, 0.86, 7.02, 0.5, 8.28, mats.titanium);
  addBox(0.2, 0.4, 0.86, 9.38, 0.5, 8.28, mats.titanium);
  // Lobby coffee table
  addBox(1.4, 0.08, 0.78, 8.2, 0.52, 6.95, mats.glass, false, false);
  addBox(1.36, 0.06, 0.74, 8.2, 0.46, 6.95, mats.titanium);
  addBox(0.1, 0.3, 0.1, 7.65, 0.31, 6.95, mats.graphite);
  addBox(0.1, 0.3, 0.1, 8.75, 0.31, 6.95, mats.graphite);

  // ========================
  // 3. ENGINEERING WORKSTATIONS (Left Wing — InstancedMesh Titanium Graphite)
  // ========================
  const stationPositions = [
    [-9.8, 2.2],
    [-6.2, 2.2],
    [-9.8, -2.5],
    [-6.2, -2.5],
    [-9.8, -6.5],
    [-6.2, -6.5],
  ];

  const wsDeskGeo = track(new THREE.BoxGeometry(2.55, 0.1, 1.15));
  const wsMonitorGeo = track(new THREE.BoxGeometry(1.05, 0.58, 0.06));
  const wsScreenGeo = track(new THREE.PlaneGeometry(0.96, 0.5));
  const wsKeyboardGeo = track(new THREE.BoxGeometry(0.55, 0.04, 0.2));
  const wsChairSeatGeo = track(new THREE.BoxGeometry(0.54, 0.09, 0.52));
  const wsChairBackGeo = track(new THREE.BoxGeometry(0.5, 0.64, 0.08));
  const wsChairBaseGeo = track(new THREE.CylinderGeometry(0.26, 0.3, 0.32, 8));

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

  // Desk leg frames (Graphite underframes via InstancedMesh)
  const legGeo = track(new THREE.BoxGeometry(0.1, 0.7, 0.95));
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
  // Modern tufted Ice Silver sofa with Graphite plinth & Titanium bolsters
  const loungePlinth = addBox(2.9, 0.14, 0.98, 8.6, 0.23, -8.7, mats.graphite);
  const loungeSofa = addBox(2.75, 0.26, 0.88, 8.6, 0.43, -8.66, mats.loungeSofa);
  const loungeBack = addBox(2.85, 0.52, 0.22, 8.6, 0.72, -9.08, mats.loungeChair);
  addBox(0.22, 0.44, 0.94, 7.22, 0.52, -8.68, mats.titanium);
  addBox(0.22, 0.44, 0.94, 9.98, 0.52, -8.68, mats.titanium);

  // Luxury Lounge Chair
  const loungeChair = addBox(0.95, 0.38, 0.95, 11.1, 0.38, -7.6, mats.loungeChair);
  addBox(0.92, 0.44, 0.18, 11.5, 0.68, -7.6, mats.graphite);
  // Frosted Glass & Titanium Coffee Table
  const loungeTable = addBox(1.6, 0.08, 0.9, 8.6, 0.5, -7.2, mats.glass, false, false);
  addBox(1.56, 0.06, 0.86, 8.6, 0.44, -7.2, mats.titanium);
  addBox(0.12, 0.26, 0.12, 8.0, 0.29, -7.2, mats.graphite);
  addBox(0.12, 0.26, 0.12, 9.2, 0.29, -7.2, mats.graphite);
  // Minimal coffee table accent book
  addBox(0.36, 0.05, 0.26, 8.5, 0.56, -7.2, mats.graphite);

  [loungePlinth, loungeSofa, loungeBack, loungeChair, loungeTable].forEach((m) => {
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
  // 6. PRIVATE EXECUTIVE / CEO CABIN (Rear Center z ~ -10.2..-15.65)
  // ========================
  // Framed floor-to-ceiling architectural glass partitions with wide central entrance (x in [-2.1, 2.1])
  addGlassPartition(5.1, 0.12, -4.65, -10.2, 1.98);
  addGlassPartition(5.1, 0.12, 4.65, -10.2, 1.98);
  addBox(4.3, 0.1, 0.16, 0, 2.12, -10.2, mats.titanium);
  addGlassPartition(0.12, 5.6, -7.2, -13, 1.98);
  addGlassPartition(0.12, 5.6, 7.2, -13, 1.98);

  // Fluted Titanium & Graphite feature back wall with recessed soft LED cove strips
  const fluteGeo = track(new THREE.BoxGeometry(0.08, 1.98, 0.06));
  const fluteCoords = [];
  for (let i = 0; i < 20; i++) {
    const fx = -6.4 + i * 0.67;
    if (fx < -2.95 || fx > 2.15) {
      fluteCoords.push([fx, 1.56, -15.65]);
    }
  }
  const flutes = new THREE.InstancedMesh(fluteGeo, mats.titanium, fluteCoords.length);
  fluteCoords.forEach(([fx, fy, fz], idx) => {
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    flutes.setMatrixAt(idx, dummy.matrix);
  });
  flutes.instanceMatrix.needsUpdate = true;
  scene.add(flutes);

  // Center Graphite monolith backdrop + subtle integrated vertical/horizontal LED trim
  addBox(5.0, 2.02, 0.16, -0.4, 1.56, -15.66, mats.graphite);
  addBox(0.05, 1.88, 0.04, -2.92, 1.56, -15.56, mats.ceilingLight, false, false);
  addBox(0.05, 1.88, 0.04, 2.12, 1.56, -15.56, mats.ceilingLight, false, false);
  addBox(5.04, 0.06, 0.18, -0.4, 2.58, -15.65, mats.titanium);

  // Executive wall branding mounted above desk sightline
  const ceoWallTex = createSignTexture(
    "HETNARIYA.DEV",
    "EXECUTIVE SUITE · CEO CABIN",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const ceoWallMat = track(new THREE.MeshBasicMaterial({ map: ceoWallTex }));
  const ceoWallGeo = track(new THREE.PlaneGeometry(3.2, 0.78));
  const ceoWallSign = new THREE.Mesh(ceoWallGeo, ceoWallMat);
  ceoWallSign.position.set(-0.4, 2.05, -15.56);
  ceoWallSign.userData = { interactionType: "panel", panelId: "contact" };
  scene.add(ceoWallSign);
  panelMeshes.push(ceoWallSign);

  // Executive desk area rug (Graphite center with subtle Titanium outer trim, top y = 0.1975)
  addBox(4.9, 0.03, 3.5, -1.6, 0.175, -13.85, mats.titanium, false, true);
  addBox(4.66, 0.035, 3.26, -1.6, 0.18, -13.85, mats.loungeRug, false, true);

  // Luxury Open-Knee-Well Executive Desk ([-1.6, -13.55], desktop top y = 0.92, underside y = 0.84)
  const execDesk = addBox(4.14, 0.08, 1.48, -1.6, 0.88, -13.55, mats.iceSilver);
  addBox(4.16, 0.05, 1.5, -1.6, 0.835, -13.55, mats.titanium);
  addBox(0.96, 0.66, 1.36, -3.12, 0.5, -13.55, mats.graphite);
  addBox(0.96, 0.66, 1.36, -0.08, 0.5, -13.55, mats.graphite);
  addBox(2.2, 0.62, 0.08, -1.6, 0.51, -12.93, mats.graphite);
  addBox(1.5, 0.1, 0.04, -1.6, 0.64, -12.88, mats.titanium);

  // Matte Graphite desk pad + Keyboard + Ergonomic Mouse positioned under CEO hands (z = -13.84)
  addBox(1.38, 0.016, 0.58, -1.6, 0.928, -13.78, mats.graphiteMatte);
  addBox(0.54, 0.024, 0.17, -1.68, 0.948, -13.84, mats.graphite);
  addBox(0.5, 0.01, 0.13, -1.68, 0.962, -13.84, mats.iceSilverMatte);
  addBox(0.08, 0.026, 0.13, -1.24, 0.948, -13.84, mats.titanium);

  // Grouped Executive Monitors facing CEO (-Z) with flush stands on desk y = 0.92
  const execMonFootGeo = track(new THREE.BoxGeometry(0.28, 0.022, 0.2));
  const execMonNeckGeo = track(new THREE.BoxGeometry(0.075, 0.34, 0.055));
  const execMonBodyGeo = track(new THREE.BoxGeometry(0.88, 0.44, 0.04));
  const execMonSpineGeo = track(new THREE.BoxGeometry(0.24, 0.22, 0.02));
  const execMonScreenGeo = track(new THREE.BoxGeometry(0.82, 0.38, 0.012));

  const createExecMonitor = (mx, mz, rotY) => {
    const monGroup = new THREE.Group();
    monGroup.position.set(mx, 0.92, mz);
    monGroup.rotation.y = rotY;

    const foot = new THREE.Mesh(execMonFootGeo, mats.titanium);
    foot.position.set(0, 0.011, 0);
    const neck = new THREE.Mesh(execMonNeckGeo, mats.graphite);
    neck.position.set(0, 0.18, -0.02);
    const bezel = new THREE.Mesh(execMonBodyGeo, mats.monitorBody);
    bezel.position.set(0, 0.36, 0.015);
    bezel.castShadow = quality.shadows;
    const spine = new THREE.Mesh(execMonSpineGeo, mats.titanium);
    spine.position.set(0, 0.35, -0.012);
    const screen = new THREE.Mesh(execMonScreenGeo, mats.screenGlow);
    screen.position.set(0, 0.36, 0.036);

    [foot, neck, bezel, spine].forEach((m) => {
      m.userData = { interactionType: "panel", panelId: "contact" };
    });
    monGroup.add(foot, neck, bezel, spine, screen);
    scene.add(monGroup);
    return bezel;
  };

  const execMonitorLeft = createExecMonitor(-2.1, -13.32, Math.PI - 0.22);
  const execMonitorRight = createExecMonitor(-1.1, -13.32, Math.PI + 0.22);

  // Grouped Hinged Executive Laptop on right wing cleanly separated from Right Monitor
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.05, 0.92, -13.52);
  laptopGroup.rotation.y = Math.PI + 0.36;

  const laptopBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.018, 0.28)),
    mats.titanium,
  );
  laptopBase.position.set(0, 0.009, 0);
  const laptopKeys = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.006, 0.14)),
    mats.graphite,
  );
  laptopKeys.position.set(0, 0.02, -0.025);
  const laptopTrackpad = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.12, 0.004, 0.075)),
    mats.iceSilverMatte,
  );
  laptopTrackpad.position.set(0, 0.019, 0.085);

  const laptopHinge = new THREE.Group();
  laptopHinge.position.set(0, 0.018, -0.135);
  laptopHinge.rotation.x = -0.26;

  const laptopLidShell = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.27, 0.014)),
    mats.graphite,
  );
  laptopLidShell.position.set(0, 0.135, 0);
  const laptopDisplay = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.38, 0.23, 0.008)),
    mats.screenGlow,
  );
  laptopDisplay.position.set(0, 0.135, 0.008);

  laptopHinge.add(laptopLidShell, laptopDisplay);
  laptopGroup.add(laptopBase, laptopKeys, laptopTrackpad, laptopHinge);
  scene.add(laptopGroup);

  // Minimalist desk lamp & executive mug/notebook flush on desk left wing (y = 0.92)
  addBox(0.18, 0.025, 0.18, -3.18, 0.9325, -13.38, mats.graphite);
  addBox(0.045, 0.36, 0.045, -3.21, 1.12, -13.41, mats.titanium);
  addBox(0.28, 0.035, 0.11, -3.09, 1.31, -13.36, mats.graphite);
  addBox(0.26, 0.022, 0.34, -2.84, 0.931, -13.78, mats.graphite);
  addBox(0.09, 0.1, 0.09, -3.12, 0.97, -13.84, mats.iceSilver);

  // Premium High-Back Executive Leather Chair (tucked cleanly under open knee-well, seat top y = 0.56)
  addBox(0.68, 0.11, 0.62, -1.6, 0.505, -14.42, mats.executiveLeather);
  addBox(0.62, 0.84, 0.11, -1.6, 0.98, -14.74, mats.executiveLeather);
  addBox(0.42, 0.18, 0.1, -1.6, 1.48, -14.72, mats.titanium);
  addBox(0.09, 0.22, 0.46, -1.96, 0.68, -14.42, mats.titanium);
  addBox(0.09, 0.22, 0.46, -1.24, 0.68, -14.42, mats.titanium);
  addBox(0.1, 0.28, 0.1, -1.6, 0.35, -14.42, mats.titanium);
  addBox(0.6, 0.05, 0.6, -1.6, 0.22, -14.42, mats.graphite);

  // Luxury CEO Waiting / Visitor Lounge Corner (Right side x ~ +1.8..+5.8)
  addBox(3.7, 0.05, 2.9, 3.6, 0.185, -13.2, mats.loungeRug, false, true);

  // Modern 2-seat Ice Silver executive sofa facing +Z toward cabin entrance
  addBox(2.55, 0.14, 0.92, 3.55, 0.23, -14.05, mats.graphite);
  const execSofa = addBox(2.42, 0.25, 0.82, 3.55, 0.42, -14.0, mats.loungeSofa);
  addBox(2.5, 0.48, 0.2, 3.55, 0.68, -14.42, mats.loungeChair);
  addBox(0.2, 0.42, 0.88, 2.34, 0.5, -14.02, mats.titanium);
  addBox(0.2, 0.42, 0.88, 4.76, 0.5, -14.02, mats.titanium);
  addBox(0.38, 0.24, 0.14, 2.85, 0.6, -14.24, mats.graphite);
  addBox(0.38, 0.24, 0.14, 4.25, 0.6, -14.24, mats.graphite);

  // Paired Accent Lounge Chair angled toward coffee table
  const execAccentChair = addBox(0.88, 0.36, 0.86, 5.45, 0.37, -12.6, mats.loungeChair);
  execAccentChair.rotation.y = -0.35;
  const execAccentBack = addBox(0.86, 0.44, 0.18, 5.76, 0.66, -12.72, mats.graphite);
  execAccentBack.rotation.y = -0.35;

  // Modern Frosted Glass & Titanium Executive Coffee Table + Minimal Decor
  const execTable = addBox(1.55, 0.07, 0.85, 3.55, 0.5, -12.45, mats.glass, false, false);
  addBox(1.5, 0.05, 0.8, 3.55, 0.44, -12.45, mats.titanium);
  addBox(0.1, 0.26, 0.1, 2.95, 0.31, -12.45, mats.graphite);
  addBox(0.1, 0.26, 0.1, 4.15, 0.31, -12.45, mats.graphite);
  addBox(0.38, 0.05, 0.28, 3.35, 0.56, -12.42, mats.graphite);
  addBox(0.16, 0.16, 0.16, 3.9, 0.6, -12.48, mats.iceSilver);

  [execDesk, execMonitorLeft, execMonitorRight, execSofa, execTable].forEach((m) => {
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

  // Suspended Modern Linear Ceiling LED Lights
  const beamCoords = [
    [0, 3.35, 5.4],
    [0, 3.35, -1.5],
    [0, 3.35, -8.2],
    [0, 3.35, -13.2],
    [-8.0, 3.35, -2.0],
    [8.2, 3.35, -2.0],
  ];
  const beamHousingGeo = track(new THREE.BoxGeometry(2.75, 0.09, 0.34));
  const beamDiffuserGeo = track(new THREE.BoxGeometry(2.6, 0.04, 0.24));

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
  beamCoords.forEach(([bx, by, bz], idx) => {
    dummy.position.set(bx, by + 0.03, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beamHousings.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(bx, by - 0.01, bz);
    dummy.updateMatrix();
    beamDiffusers.setMatrixAt(idx, dummy.matrix);
  });
  beamHousings.instanceMatrix.needsUpdate = true;
  beamDiffusers.instanceMatrix.needsUpdate = true;
  scene.add(beamHousings, beamDiffusers);

  return {
    receptionMeshes,
    panelMeshes,
    projectKiosks,
    kioskCoords,
  };
}
