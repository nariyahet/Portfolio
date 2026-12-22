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

  // Cutaway interior compound floor & central corridor runner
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
      mats.darkWood,
    );
    stand.position.y = 0.41;
    stand.castShadow = quality.shadows;
    stand.userData = { interactionType: "panel", panelId };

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

    group.add(stand, frame, screen);
    scene.add(group);
    panelMeshes.push(stand, frame, screen);
  };

  addBox(27.5, 0.16, 29.5, 0, 0.08, -1, mats.interiorFloor, false, true);
  addBox(4.2, 0.18, 26.5, 0, 0.09, -0.5, mats.corridorRunner, false, true);

  // Courtyard glass lobby front partitions (framing entrance corridor)
  addBox(9.2, 1.9, 0.12, -8.5, 1.05, 9.6, mats.glass, false, false);
  addBox(9.2, 1.9, 0.12, 8.5, 1.05, 9.6, mats.glass, false, false);
  addBox(9.2, 0.22, 0.2, -8.5, 0.25, 9.6, mats.wallTrim);
  addBox(9.2, 0.22, 0.2, 8.5, 0.25, 9.6, mats.wallTrim);

  // Interior glass dividers separating corridor from Skills (left) and Projects (right)
  addBox(0.12, 1.85, 12.2, -3.4, 1.02, -0.8, mats.glass, false, false);
  addBox(0.12, 1.85, 12.2, 3.4, 1.02, -0.8, mats.glass, false, false);
  addBox(10.2, 1.85, 0.12, -8.5, 1.02, -9.8, mats.glass, false, false);
  addBox(10.2, 1.85, 0.12, 8.5, 1.02, -9.8, mats.glass, false, false);

  // ========================
  // 1. RECEPTION AREA (z ~ 5..8)
  // ========================
  const receptionGroup = new THREE.Group();
  scene.add(receptionGroup);

  const deskGeo = track(new THREE.BoxGeometry(4.6, 1.05, 1.25));
  const receptionDesk = new THREE.Mesh(deskGeo, mats.wood);
  receptionDesk.position.set(0, 0.68, 5.4);
  receptionDesk.castShadow = quality.shadows;
  receptionDesk.receiveShadow = quality.shadows;
  receptionDesk.userData = { interactionType: "reception" };
  receptionGroup.add(receptionDesk);

  // Reception countertop overhang
  const counterGeo = track(new THREE.BoxGeometry(4.8, 0.12, 1.4));
  const counterTop = new THREE.Mesh(counterGeo, mats.wallTrim);
  counterTop.position.set(0, 1.24, 5.4);
  counterTop.userData = { interactionType: "reception" };
  receptionGroup.add(counterTop);

  // Reception signage on front face
  const receptionSignTex = createSignTexture(
    "RECEPTION",
    "CLICK FOR ASSISTANCE",
    "#c5ebe0",
    "#0f766e",
    "#14b8a6",
  );
  const receptionSignMat = track(
    new THREE.MeshBasicMaterial({ map: receptionSignTex }),
  );
  const recSignGeo = track(new THREE.PlaneGeometry(2.1, 0.65));
  const recSign = new THREE.Mesh(recSignGeo, receptionSignMat);
  recSign.position.set(0, 0.72, 6.04);
  recSign.userData = { interactionType: "reception" };
  receptionGroup.add(recSign);

  // Reception desktop monitor & receptionist chair behind desk
  const recMonitor = addBox(0.85, 0.52, 0.08, -0.5, 1.62, 5.15, mats.monitorBody);
  recMonitor.userData = { interactionType: "reception" };
  addBox(0.14, 0.25, 0.12, -0.5, 1.38, 5.15, mats.darkMetal);

  addBox(0.58, 0.1, 0.54, 0.35, 0.52, 4.18, mats.chairFabric);
  addBox(0.54, 0.6, 0.1, 0.35, 0.85, 3.92, mats.chairFabric);
  addBox(0.12, 0.32, 0.12, 0.35, 0.32, 4.18, mats.darkMetal);

  // ========================
  // 2. WORKSTATION AREA (Skills Left Wing — InstancedMesh)
  // ========================
  const stationPositions = [
    [-9.8, 2.2],
    [-6.2, 2.2],
    [-9.8, -2.5],
    [-6.2, -2.5],
    [-9.8, -6.5],
    [-6.2, -6.5],
  ];

  const wsDeskGeo = track(new THREE.BoxGeometry(2.5, 0.12, 1.15));
  const wsMonitorGeo = track(new THREE.BoxGeometry(0.95, 0.56, 0.07));
  const wsKeyboardGeo = track(new THREE.BoxGeometry(0.55, 0.04, 0.2));
  const wsChairSeatGeo = track(new THREE.BoxGeometry(0.56, 0.1, 0.54));
  const wsChairBackGeo = track(new THREE.BoxGeometry(0.52, 0.58, 0.09));

  const count = stationPositions.length;
  const wsDesks = new THREE.InstancedMesh(wsDeskGeo, mats.wood, count);
  const wsMonitors = new THREE.InstancedMesh(wsMonitorGeo, mats.monitorBody, count);
  const wsKeyboards = new THREE.InstancedMesh(wsKeyboardGeo, mats.darkMetal, count);
  const wsSeats = new THREE.InstancedMesh(wsChairSeatGeo, mats.chairFabric, count);
  const wsBacks = new THREE.InstancedMesh(wsChairBackGeo, mats.chairFabric, count);
  wsDesks.castShadow = quality.shadows;

  stationPositions.forEach(([wx, wz], idx) => {
    dummy.position.set(wx, 0.85, wz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    wsDesks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 1.24, wz - 0.34);
    dummy.updateMatrix();
    wsMonitors.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 0.93, wz + 0.08);
    dummy.updateMatrix();
    wsKeyboards.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 0.54, wz + 0.82);
    dummy.updateMatrix();
    wsSeats.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, 0.86, wz + 1.07);
    dummy.updateMatrix();
    wsBacks.setMatrixAt(idx, dummy.matrix);
  });

  // About Me interactive showcase in front-left atrium
  createZoneDisplayBoard(
    -7.4,
    6.4,
    0.45,
    "ABOUT ME",
    "HET NARIYA · FULL STACK DEV",
    "#0f172a",
    "#38bdf8",
    "#7c8cff",
    "about",
  );

  [wsDesks, wsMonitors, wsKeyboards, wsSeats, wsBacks].forEach((mesh) => {
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
  });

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
    "#1e1b4b",
    "#a78bfa",
    "#8b5cf6",
    "skills",
  );

  // Desk legs (minimal blocks under desks via InstancedMesh)
  const legGeo = track(new THREE.BoxGeometry(0.1, 0.72, 0.95));
  const wsLegs = new THREE.InstancedMesh(legGeo, mats.darkMetal, count * 2);
  stationPositions.forEach(([wx, wz], idx) => {
    dummy.position.set(wx - 1.12, 0.44, wz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    wsLegs.setMatrixAt(idx * 2, dummy.matrix);

    dummy.position.set(wx + 1.12, 0.44, wz);
    dummy.updateMatrix();
    wsLegs.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  wsLegs.instanceMatrix.needsUpdate = true;
  scene.add(wsLegs);

  // ========================
  // 3. PROJECTS SHOWCASE WING (Right Wing — 6 Interactive Project Kiosks)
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
  const kioskFrameGeo = track(new THREE.BoxGeometry(2.05, 1.24, 0.1));
  const kioskScreenGeo = track(new THREE.PlaneGeometry(1.9, 1.08));
  const kioskHighlightGeo = track(new THREE.RingGeometry(1.2, 1.38, 28));

  projects.slice(0, 6).forEach((project, idx) => {
    const [kx, kz] = kioskCoords[idx];
    const kioskGroup = new THREE.Group();
    kioskGroup.position.set(kx, 0.16, kz);

    const stand = new THREE.Mesh(kioskStandGeo, mats.darkWood);
    stand.position.y = 0.41;
    stand.castShadow = quality.shadows;
    stand.userData = { interactionType: "project", projectSlug: project.slug };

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
        color: 0x60a5fa,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
      }),
    );
    const highlight = new THREE.Mesh(kioskHighlightGeo, highlightMat);
    highlight.rotation.x = -Math.PI / 2;
    highlight.position.y = 0.03;

    kioskGroup.add(stand, frame, screen, highlight);
    scene.add(kioskGroup);

    projectKiosks.push({
      slug: project.slug,
      meshes: [stand, frame, screen],
      highlight,
      highlightMat,
    });
  });

  // ========================
  // 4. LOUNGE AREA (Mid-Right / Rear-Right)
  // ========================
  addBox(3.4, 0.1, 2.8, 8.6, 0.17, -7.8, mats.corridorRunner, false, true);
  // Green sofa
  const loungeSofa = addBox(2.8, 0.46, 0.95, 8.6, 0.4, -8.7, mats.loungeSofa);
  const loungeBack = addBox(2.8, 0.55, 0.22, 8.6, 0.72, -9.08, mats.loungeSofa);
  // Armchair
  const loungeChair = addBox(0.95, 0.46, 0.95, 11.1, 0.4, -7.6, mats.loungeSofa);
  // Coffee table
  const loungeTable = addBox(1.5, 0.36, 0.85, 8.6, 0.34, -7.2, mats.wood);

  [loungeSofa, loungeBack, loungeChair, loungeTable].forEach((m) => {
    m.userData = { interactionType: "panel", panelId: "services-experience" };
    panelMeshes.push(m);
  });

  createZoneDisplayBoard(
    12.2,
    -7.8,
    -Math.PI / 2,
    "SERVICES",
    "EXPERIENCE & COLLABORATION",
    "#1e1b4b",
    "#c084fc",
    "#a78bfa",
    "services-experience",
  );

  // ========================
  // 5. EXECUTIVE AREA (Rear Center Office z ~ -11..-15.5)
  // ========================
  // Executive glass front wall with central open doorway
  addBox(5.2, 2.0, 0.12, -4.6, 1.1, -10.2, mats.glass, false, false);
  addBox(5.2, 2.0, 0.12, 4.6, 1.1, -10.2, mats.glass, false, false);
  addBox(0.12, 2.0, 5.6, -7.2, 1.1, -13, mats.glass, false, false);
  addBox(0.12, 2.0, 5.6, 7.2, 1.1, -13, mats.glass, false, false);

  // Executive desk & leather chair
  const execDesk = addBox(3.6, 0.86, 1.45, -2.1, 0.59, -13.6, mats.darkWood);
  addBox(0.8, 0.55, 0.75, -2.1, 0.52, -14.7, mats.executiveLeather);
  addBox(0.75, 0.75, 0.14, -2.1, 1.0, -15.02, mats.executiveLeather);
  const execMonitor = addBox(0.95, 0.55, 0.08, -2.1, 1.32, -13.9, mats.monitorBody);

  // Executive meeting table + 4 chairs (right side of executive room)
  const execTable = addBox(2.8, 0.8, 1.5, 3.4, 0.56, -13.1, mats.wood);
  [execDesk, execMonitor, execTable].forEach((m) => {
    m.userData = { interactionType: "panel", panelId: "contact" };
    panelMeshes.push(m);
  });
  const meetingChairCoords = [
    [2.6, -12.0],
    [4.2, -12.0],
    [2.6, -14.2],
    [4.2, -14.2],
  ];
  meetingChairCoords.forEach(([cx, cz]) => {
    addBox(0.54, 0.45, 0.54, cx, 0.4, cz, mats.chairFabric);
  });

  // ========================
  // 6. INDOOR PLANTS & CEILING LIGHT BARS (InstancedMesh)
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
  const potGeo = track(new THREE.CylinderGeometry(0.28, 0.22, 0.52, 12));
  const leafBallGeo = track(new THREE.DodecahedronGeometry(0.46, 0));

  const pots = new THREE.InstancedMesh(potGeo, mats.plantPot, plantCoords.length);
  const leaves = new THREE.InstancedMesh(
    leafBallGeo,
    mats.foliageDark,
    plantCoords.length,
  );
  plantCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 0.42, pz);
    dummy.rotation.set(0, idx * 0.6, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pots.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 0.96, pz);
    dummy.updateMatrix();
    leaves.setMatrixAt(idx, dummy.matrix);
  });
  pots.instanceMatrix.needsUpdate = true;
  leaves.instanceMatrix.needsUpdate = true;
  scene.add(pots, leaves);

  // Subtle floating overhead ceiling light strips along cutaway beams
  const beamCoords = [
    [0, 3.3, 4],
    [0, 3.3, -2],
    [0, 3.3, -8],
    [-8.5, 3.3, -1],
    [8.5, 3.3, -1],
  ];
  const beamGeo = track(new THREE.BoxGeometry(2.6, 0.08, 0.28));
  const beams = new THREE.InstancedMesh(
    beamGeo,
    mats.ceilingLight,
    beamCoords.length,
  );
  beamCoords.forEach(([bx, by, bz], idx) => {
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beams.setMatrixAt(idx, dummy.matrix);
  });
  beams.instanceMatrix.needsUpdate = true;
  scene.add(beams);

  return {
    receptionMeshes: [receptionDesk, counterTop, recSign, recMonitor],
    panelMeshes,
    projectKiosks,
    kioskCoords,
  };
}
