import * as THREE from "three";
import { createReceptionistAvatar } from "./createReceptionistAvatar";

/**
 * Builds the Grand Floor 1 Titanium Graphite Luxury Reception Lobby
 * (x in [-10.5, 10.5], z in [-9.5, 5.85], height 4.4m) with marble floor,
 * curved reception desk, backlit HETNARIYA.DEV branding, waiting lounges,
 * directional signage, spacious Phase 3 Elevator Bank Alcove, and colliders.
 */
export function buildFloor1Lobby(scene, ctx, quality, collisionSystem) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();
  const interactiveMeshes = [];
  const lobbyGroup = new THREE.Group();
  scene.add(lobbyGroup);

  const createMarbleFloorTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const c = canvas.getContext("2d");
    if (!c) return null;

    c.fillStyle = "#d9dfe4";
    c.fillRect(0, 0, 256, 256);

    // Subtle alternating luxury stone slabs
    c.fillStyle = "#cfd6dc";
    c.fillRect(0, 0, 128, 128);
    c.fillRect(128, 128, 128, 128);

    // Subtle delicate marble veining (low-contrast architectural polish)
    c.strokeStyle = "rgba(137, 147, 157, 0.28)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(14, 30);
    c.quadraticCurveTo(64, 52, 118, 22);
    c.moveTo(138, 142);
    c.quadraticCurveTo(192, 185, 242, 160);
    c.stroke();

    // Fine Titanium grout seams
    c.strokeStyle = "#adb6bf";
    c.lineWidth = 2.5;
    c.strokeRect(0, 0, 128, 128);
    c.strokeRect(128, 0, 128, 128);
    c.strokeRect(0, 128, 128, 128);
    c.strokeRect(128, 128, 128, 128);

    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 7);
    tex.needsUpdate = true;
    return tex;
  };

  const addLobbyBox = (w, h, d, x, y, z, mat, cast = false, receive = true) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = quality.shadows && cast;
    mesh.receiveShadow = quality.shadows && receive;
    lobbyGroup.add(mesh);
    return mesh;
  };

  // ========================
  // 1. POLISHED MARBLE FLOOR, INLAYS & COFFERED LED CEILING
  // ========================
  const marbleTex = createMarbleFloorTexture();
  const marbleFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: marbleTex,
      roughness: 0.2,
      metalness: 0.14,
    }),
  );
  addLobbyBox(21.4, 0.08, 15.6, 0, 0.06, -1.8, marbleFloorMat, false, true);

  // Subtle Graphite & Titanium center ceremonial runner leading from entrance doors
  addLobbyBox(4.3, 0.02, 5.1, 0, 0.105, 3.1, mats.graphiteMatte, false, true);
  addLobbyBox(4.5, 0.015, 5.2, 0, 0.101, 3.1, mats.titanium, false, true);

  // Interior coffered Graphite ceiling soffit & recessed Ice Silver LED strips (y = 4.25)
  addLobbyBox(21.2, 0.12, 15.4, 0, 4.28, -1.8, mats.graphiteMatte, false, false);
  const ceilingLedGeo = track(new THREE.BoxGeometry(4.4, 0.05, 0.28));
  const ledCoords = [
    [0, 4.19, 3.4],
    [0, 4.19, 0.2],
    [-7.1, 4.19, 1.0],
    [7.1, 4.19, 1.0],
    [-3.0, 4.19, -6.2],
    [3.0, 4.19, -6.2],
  ];
  const ceilingLeds = new THREE.InstancedMesh(ceilingLedGeo, mats.ceilingLight, ledCoords.length);
  ledCoords.forEach(([lx, ly, lz], idx) => {
    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ceilingLeds.setMatrixAt(idx, dummy.matrix);
  });
  ceilingLeds.instanceMatrix.needsUpdate = true;
  lobbyGroup.add(ceilingLeds);

  // Efficient non-shadow interior illumination (safe for Intel UHD Graphics 630)
  const frontLobbyLight = new THREE.PointLight(0xeef2f6, quality.tier === "low" ? 18 : 26, 22, 1.5);
  frontLobbyLight.position.set(0, 3.55, 2.2);
  lobbyGroup.add(frontLobbyLight);

  if (quality.tier !== "low") {
    const rearLobbyLight = new THREE.PointLight(0xdce1e5, 20, 20, 1.5);
    rearLobbyLight.position.set(0, 3.55, -5.2);
    lobbyGroup.add(rearLobbyLight);
  }

  // Interior Graphite Wall Wainscoting & Titanium Pilasters along Left/Right Atrium Walls
  const pilasterGeo = track(new THREE.BoxGeometry(0.18, 3.9, 0.34));
  const pilasterCoords = [
    [-10.35, 3.5],
    [-10.35, 0.2],
    [-10.35, -3.4],
    [-10.35, -7.2],
    [10.35, 3.5],
    [10.35, 0.2],
    [10.35, -3.4],
    [10.35, -7.2],
  ];
  const pilasters = new THREE.InstancedMesh(pilasterGeo, mats.titanium, pilasterCoords.length);
  pilasterCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 2.05, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pilasters.setMatrixAt(idx, dummy.matrix);
  });
  pilasters.instanceMatrix.needsUpdate = true;
  lobbyGroup.add(pilasters);

  // ========================
  // 2. CURVED EXECUTIVE RECEPTION COUNTER & BACKLIT BRANDING WALL
  // ========================
  const receptionMeshes = [];
  const segBodyGeo = track(new THREE.BoxGeometry(0.84, 0.94, 0.92));
  const segPlinthGeo = track(new THREE.BoxGeometry(0.86, 0.14, 0.94));
  const segTopGeo = track(new THREE.BoxGeometry(0.92, 0.1, 1.12));
  const ribGeo = track(new THREE.BoxGeometry(0.06, 0.88, 0.06));
  const arcSegments = 9;
  const arcSpan = Math.PI * 0.72;

  for (let i = 0; i < arcSegments; i++) {
    const t = i / (arcSegments - 1) - 0.5;
    const angle = t * arcSpan;
    const rx = Math.sin(angle) * 2.85;
    const rz = -1.65 + Math.cos(angle) * 0.92;
    const rotY = -angle;

    const plinth = new THREE.Mesh(segPlinthGeo, mats.graphite);
    plinth.position.set(rx, 0.17, rz);
    plinth.rotation.y = rotY;

    const body = new THREE.Mesh(segBodyGeo, mats.titanium);
    body.position.set(rx, 0.69, rz);
    body.rotation.y = rotY;
    body.castShadow = quality.shadows;

    const top = new THREE.Mesh(segTopGeo, mats.iceSilver);
    top.position.set(rx, 1.2, rz);
    top.rotation.y = rotY;
    top.castShadow = quality.shadows;

    const rib = new THREE.Mesh(ribGeo, mats.graphite);
    rib.position.set(rx + Math.sin(angle) * 0.46, 0.69, rz + Math.cos(angle) * 0.46);
    rib.rotation.y = rotY;

    [plinth, body, top].forEach((m) => {
      m.userData = { interactionType: "receptionist" };
      receptionMeshes.push(m);
    });
    lobbyGroup.add(plinth, body, top, rib);
  }

  // Offset Reception Workstation Monitor on left wing (leaves center Receptionist clear)
  const recMonitor = addLobbyBox(0.84, 0.48, 0.05, -1.45, 1.54, -1.12, mats.monitorBody, true, false);
  recMonitor.rotation.y = 0.28;
  recMonitor.userData = { interactionType: "receptionist" };
  receptionMeshes.push(recMonitor);
  const recStand = addLobbyBox(0.14, 0.26, 0.1, -1.45, 1.32, -1.12, mats.titanium);
  recStand.rotation.y = 0.28;

  // Front Curved Reception Fascia Sign
  const recFrontTex = createSignTexture(
    "RECEPTION",
    "HET NARIYA HEADQUARTERS",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const recFrontMat = track(new THREE.MeshBasicMaterial({ map: recFrontTex }));
  const recFrontSign = new THREE.Mesh(track(new THREE.PlaneGeometry(2.35, 0.68)), recFrontMat);
  recFrontSign.position.set(0, 0.69, -0.22);
  recFrontSign.userData = { interactionType: "receptionist" };
  lobbyGroup.add(recFrontSign);
  receptionMeshes.push(recFrontSign);

  // Architectural Feature Wall behind Reception (x in [-3.5, +3.5], z = -3.6)
  // Wide side portals (x < -3.5 and x > 3.5) lead straight into Elevator Bank Alcove!
  addLobbyBox(7.0, 3.85, 0.56, 0, 2.02, -3.6, mats.graphite);
  addLobbyBox(7.1, 0.14, 0.64, 0, 3.96, -3.6, mats.titanium);
  addLobbyBox(0.06, 3.6, 0.04, -3.45, 2.0, -3.29, mats.ceilingLight, false, false);
  addLobbyBox(0.06, 3.6, 0.04, 3.45, 2.0, -3.29, mats.ceilingLight, false, false);

  // Backlit HETNARIYA.DEV Branding behind counter
  const brandBackTex = createSignTexture(
    "HETNARIYA.DEV",
    "CORPORATE HEADQUARTERS · FLOOR 1",
    "#252930",
    "#dce1e5",
    "#89939d",
  );
  const brandBackMat = track(new THREE.MeshBasicMaterial({ map: brandBackTex }));
  const brandBackdrop = addLobbyBox(4.8, 1.32, 0.08, 0, 2.48, -3.28, mats.ceilingLight, false, false);
  brandBackdrop.castShadow = false;
  const brandSign = new THREE.Mesh(track(new THREE.PlaneGeometry(4.65, 1.2)), brandBackMat);
  brandSign.position.set(0, 2.48, -3.23);
  brandSign.userData = { interactionType: "receptionist" };
  lobbyGroup.add(brandSign);
  receptionMeshes.push(brandSign);

  // Overhead Directional Elevator Signage flanking reception portals
  const dirTex = createSignTexture(
    "ELEVATORS  ↑",
    "FLOORS 1 – 10 · ACCESS BEHIND LOBBY",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const dirMat = track(new THREE.MeshBasicMaterial({ map: dirTex }));
  [-6.8, 6.8].forEach((dx) => {
    addLobbyBox(3.4, 0.72, 0.12, dx, 3.35, -3.5, mats.graphite);
    const dirSign = new THREE.Mesh(track(new THREE.PlaneGeometry(3.2, 0.62)), dirMat);
    dirSign.position.set(dx, 3.35, -3.43);
    lobbyGroup.add(dirSign);
  });

  // 3D Stylized Receptionist behind center curved counter
  const receptionist = createReceptionistAvatar(lobbyGroup, ctx, quality, {
    x: 0,
    y: 0.1,
    z: -1.95,
    rotY: 0,
  });

  interactiveMeshes.push(...receptionMeshes, ...receptionist.interactiveParts);

  // ========================
  // 3. LEFT & RIGHT LUXURY WAITING LOUNGES + DIRECTORY SIGNAGE
  // ========================
  const buildLoungeBay = (sideSign) => {
    const lx = sideSign * 7.25;
    // Soft Graphite & Titanium lounge rug
    addLobbyBox(4.3, 0.025, 5.4, lx, 0.11, 1.1, mats.titanium, false, true);
    addLobbyBox(4.06, 0.03, 5.16, lx, 0.115, 1.1, mats.loungeRug, false, true);

    // Tailored 2-Seat Ice Silver Waiting Sofa facing central avenue (-sideSign X)
    const sx = lx + sideSign * 1.15;
    addLobbyBox(0.92, 0.12, 2.6, sx, 0.18, 1.1, mats.graphite);
    addLobbyBox(0.82, 0.24, 2.46, sx, 0.36, 1.1, mats.loungeSofa, true, true);
    addLobbyBox(0.2, 0.46, 2.54, sx + sideSign * 0.4, 0.62, 1.1, mats.loungeChair);
    addLobbyBox(0.88, 0.4, 0.2, sx, 0.44, -0.18, mats.titanium);
    addLobbyBox(0.88, 0.4, 0.2, sx, 0.44, 2.38, mats.titanium);

    // Paired Executive Lounge Armchair at south end of rug
    const cx = lx - sideSign * 0.2;
    const cz = 3.15;
    addLobbyBox(0.95, 0.32, 0.92, cx, 0.28, cz, mats.loungeChair, true, true);
    addLobbyBox(0.92, 0.44, 0.18, cx, 0.56, cz + 0.38, mats.graphite);

    // Frosted Glass & Titanium Coffee Table + architectural book/vessel
    const tx = lx - sideSign * 0.45;
    const tz = 1.05;
    addLobbyBox(0.9, 0.06, 1.65, tx, 0.44, tz, mats.glass, false, false);
    addLobbyBox(0.86, 0.05, 1.6, tx, 0.38, tz, mats.titanium);
    addLobbyBox(0.1, 0.26, 0.1, tx, 0.25, tz - 0.58, mats.graphite);
    addLobbyBox(0.1, 0.26, 0.1, tx, 0.25, tz + 0.58, mats.graphite);
    addLobbyBox(0.32, 0.05, 0.42, tx, 0.5, tz - 0.15, mats.graphite);
    addLobbyBox(0.16, 0.16, 0.16, tx, 0.55, tz + 0.35, mats.iceSilver);
  };

  buildLoungeBay(-1); // Left lounge bay (x = -7.25)
  buildLoungeBay(1);  // Right lounge bay (x = +7.25)

  // Standing Floor Directory Pillar near Right Walkway
  addLobbyBox(0.14, 1.35, 0.14, 4.4, 0.78, 3.6, mats.titanium);
  addLobbyBox(0.65, 0.06, 0.45, 4.4, 0.13, 3.6, mats.graphite);
  const standBoard = addLobbyBox(1.25, 0.85, 0.08, 4.4, 1.65, 3.6, mats.graphite);
  standBoard.rotation.y = -0.35;
  const dirStandTex = createSignTexture(
    "DIRECTORY",
    "F1 RECEPTION · F5 OFFICE · F10 CEO",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const dirStandMat = track(new THREE.MeshBasicMaterial({ map: dirStandTex }));
  const dirStandFace = new THREE.Mesh(track(new THREE.PlaneGeometry(1.16, 0.76)), dirStandMat);
  dirStandFace.position.set(4.38, 1.65, 3.65);
  dirStandFace.rotation.y = -0.35;
  lobbyGroup.add(dirStandFace);

  // Indoor Architectural Planters (InstancedMesh — tucked beside corners leaving 1.8m wide side aisles)
  const indoorPlantCoords = [
    [-9.5, 4.8],
    [9.5, 4.8],
    [-3.75, -1.85],
    [3.75, -1.85],
    [-9.5, -8.3],
    [9.5, -8.3],
  ];
  const potGeo = track(new THREE.CylinderGeometry(0.32, 0.25, 0.58, 12));
  const rimGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 12));
  const leafLowGeo = track(new THREE.DodecahedronGeometry(0.48, 0));
  const leafHighGeo = track(new THREE.DodecahedronGeometry(0.34, 0));

  const pots = new THREE.InstancedMesh(potGeo, mats.plantPot, indoorPlantCoords.length);
  const rims = new THREE.InstancedMesh(rimGeo, mats.titanium, indoorPlantCoords.length);
  const leavesLow = new THREE.InstancedMesh(leafLowGeo, mats.foliageDark, indoorPlantCoords.length);
  const leavesHigh = new THREE.InstancedMesh(leafHighGeo, mats.foliage, indoorPlantCoords.length);

  indoorPlantCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 0.38, pz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pots.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 0.68, pz);
    dummy.updateMatrix();
    rims.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 0.98, pz);
    dummy.updateMatrix();
    leavesLow.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px + 0.05, 1.32, pz - 0.04);
    dummy.rotation.set(0.18, idx * 1.1, 0);
    dummy.updateMatrix();
    leavesHigh.setMatrixAt(idx, dummy.matrix);
  });
  [pots, rims, leavesLow, leavesHigh].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    lobbyGroup.add(m);
  });

  // ========================
  // 4. ELEVATOR BANK ALCOVE APPROACH (z = -6.55..-4.0 — Phase 3 Cabin Sits at z = -6.55)
  // ========================
  addLobbyBox(11.6, 0.025, 2.5, 0, 0.11, -5.25, mats.titanium, false, true);
  addLobbyBox(11.3, 0.03, 2.3, 0, 0.115, -5.25, mats.loungeRug, false, true);

  // Subtle architectural rear alcove wings & vertical LED accents flanking Elevator Portal
  addLobbyBox(4.2, 3.85, 0.45, -8.35, 2.02, -6.65, mats.graphiteMatte);
  addLobbyBox(4.2, 3.85, 0.45, 8.35, 2.02, -6.65, mats.graphiteMatte);
  addLobbyBox(0.06, 3.5, 0.04, -6.2, 1.9, -6.38, mats.ceilingLight, false, false);
  addLobbyBox(0.06, 3.5, 0.04, 6.2, 1.9, -6.38, mats.ceilingLight, false, false);

  // ========================
  // 5. REGISTER INTERIOR LOBBY COLLISION BOUNDARIES (Layer: "floor1")
  // ========================
  if (collisionSystem) {
    // Outer Ground Atrium Interior Perimeter (x in [-10.35, +10.35], z >= -6.4)
    collisionSystem.addBox(-11.4, -10.35, -10.4, 6.4, "lobby-wall-left", "floor1");
    collisionSystem.addBox(10.35, 11.4, -10.4, 6.4, "lobby-wall-right", "floor1");
    collisionSystem.addBox(-10.5, -6.2, -7.2, -6.3, "lobby-alcove-wing-left", "floor1");
    collisionSystem.addBox(6.2, 10.5, -7.2, -6.3, "lobby-alcove-wing-right", "floor1");

    // Curved Reception Counter + Receptionist behind desk
    collisionSystem.addBox(-3.35, 3.35, -2.25, -0.25, "reception-counter", "floor1");
    // Backlit Branding Feature Wall behind Reception (side aisles x < -3.5 & x > +3.5 open!)
    collisionSystem.addBox(-3.6, 3.6, -4.0, -3.25, "reception-feature-wall", "floor1");

    // Left & Right Waiting Lounges (sofas, tables, armchairs)
    collisionSystem.addBox(-9.2, -5.6, -0.45, 3.8, "lounge-left", "floor1");
    collisionSystem.addBox(5.6, 9.2, -0.45, 3.8, "lounge-right", "floor1");
    // Right Floor Directory pillar
    collisionSystem.addBox(3.75, 5.05, 3.1, 4.1, "floor-directory", "floor1");

    // Indoor Planter Pots
    indoorPlantCoords.forEach(([px, pz], idx) => {
      collisionSystem.addBox(px - 0.45, px + 0.45, pz - 0.45, pz + 0.45, `lobby-plant-${idx}`, "floor1");
    });

    // 3D Camera Occluders for Floor 1 Lobby (ceiling, perimeter walls, reception feature wall, counter, alcove wings)
    collisionSystem.addCameraBox(-10.6, 10.6, 4.15, 4.55, -9.6, 6.0, "cam-lobby-ceiling", "floor1");
    collisionSystem.addCameraBox(-11.6, -10.22, 0, 4.5, -10.4, 6.2, "cam-lobby-wall-l", "floor1");
    collisionSystem.addCameraBox(10.22, 11.6, 0, 4.5, -10.4, 6.2, "cam-lobby-wall-r", "floor1");
    collisionSystem.addCameraBox(-10.5, -6.2, 0, 4.05, -7.0, -6.3, "cam-lobby-alcove-l", "floor1");
    collisionSystem.addCameraBox(6.2, 10.5, 0, 4.05, -7.0, -6.3, "cam-lobby-alcove-r", "floor1");
    collisionSystem.addCameraBox(-3.6, 3.6, 0, 4.05, -3.95, -3.25, "cam-reception-feature-wall", "floor1");
    collisionSystem.addCameraBox(-3.35, 3.35, 0, 1.32, -2.25, -0.25, "cam-reception-counter", "floor1");
    collisionSystem.addCameraBox(-9.2, -5.6, 0, 0.95, -0.45, 3.8, "cam-lounge-left", "floor1");
    collisionSystem.addCameraBox(5.6, 9.2, 0, 0.95, -0.45, 3.8, "cam-lounge-right", "floor1");
  }

  return {
    lobbyGroup,
    receptionist,
    receptionMeshes,
    interactiveMeshes,
    receptionCenter: { x: 0, z: -0.2 },
    elevatorAlcoveCenter: { x: 0, z: -5.1 },
  };
}
