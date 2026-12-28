import * as THREE from "three";
import { ELEVATOR_CONFIG, ELEVATOR_FLOORS } from "./elevatorConfig";

/**
 * Builds the 3D Titanium Graphite Elevator Cabin, sliding doors, interactive wall
 * button panel, live CanvasTexture floor indicators, and the safe Phase 3 Landing
 * Platform for Floors 2–10 (shown behind closed doors when upper floors are selected).
 */
export function buildElevatorAssembly(scene, ctx, quality, collisionSystem) {
  const { mats, track } = ctx;
  const interactiveMeshes = [];

  // ========================
  // 1. LIVE FLOOR DISPLAY CANVAS TEXTURE (Exterior Header + Interior Cabin Display)
  // ========================
  const displayCanvas = document.createElement("canvas");
  displayCanvas.width = 512;
  displayCanvas.height = 160;
  const dCtx = displayCanvas.getContext("2d");
  const displayTex = track(new THREE.CanvasTexture(displayCanvas));
  displayTex.colorSpace = THREE.SRGBColorSpace;

  let lastDisplayKey = "";
  const updateFloorDisplay = (floorNumber, direction = "", statusText = "") => {
    const info =
      ELEVATOR_FLOORS.find((f) => f.floor === floorNumber) || ELEVATOR_FLOORS[0];
    const key = `${floorNumber}|${direction}|${statusText}`;
    if (key === lastDisplayKey || !dCtx) return;
    lastDisplayKey = key;

    dCtx.fillStyle = "#1c2026";
    dCtx.fillRect(0, 0, 512, 160);
    dCtx.strokeStyle = "#89939d";
    dCtx.lineWidth = 4;
    dCtx.strokeRect(8, 8, 496, 144);

    // Arrow + big numeric floor badge
    dCtx.fillStyle = "#dce1e5";
    dCtx.textAlign = "left";
    dCtx.textBaseline = "middle";
    dCtx.font = "bold 62px Arial, sans-serif";
    const arrow = direction === "up" ? "▲ " : direction === "down" ? "▼ " : "";
    dCtx.fillText(`${arrow}${info.code}`, 28, 82);

    // Floor title & sub-status
    dCtx.font = "bold 24px Arial, sans-serif";
    dCtx.fillText(info.title.toUpperCase(), 196, 60);
    dCtx.fillStyle = "#89939d";
    dCtx.font = "600 18px Arial, sans-serif";
    dCtx.fillText(statusText || info.statusLabel, 196, 102);

    displayTex.needsUpdate = true;
  };

  updateFloorDisplay(1, "", "Grand Reception");
  const displayMat = track(new THREE.MeshBasicMaterial({ map: displayTex }));

  // ========================
  // 2. LIVE LANDING PLACARD CANVAS TEXTURE (Floors 2–10 Safe Placeholder)
  // ========================
  const landingCanvas = document.createElement("canvas");
  landingCanvas.width = 768;
  landingCanvas.height = 256;
  const lCtx = landingCanvas.getContext("2d");
  const landingTex = track(new THREE.CanvasTexture(landingCanvas));
  landingTex.colorSpace = THREE.SRGBColorSpace;

  let lastLandingFloor = -1;
  const updateLandingPlacard = (floorNumber) => {
    if (floorNumber === lastLandingFloor || !lCtx) return;
    lastLandingFloor = floorNumber;
    const info =
      ELEVATOR_FLOORS.find((f) => f.floor === floorNumber) || ELEVATOR_FLOORS[0];

    lCtx.fillStyle = "#252930";
    lCtx.fillRect(0, 0, 768, 256);
    lCtx.strokeStyle = "#89939d";
    lCtx.lineWidth = 6;
    lCtx.strokeRect(10, 10, 748, 236);

    lCtx.fillStyle = "#89939d";
    lCtx.textAlign = "center";
    lCtx.textBaseline = "middle";
    lCtx.font = "bold 24px Arial, sans-serif";
    lCtx.fillText(`HETNARIYA.DEV · FLOOR ${info.code}`, 384, 58);

    lCtx.fillStyle = "#dce1e5";
    lCtx.font = "bold 46px Arial, sans-serif";
    lCtx.fillText(info.title.toUpperCase(), 384, 122);

    lCtx.fillStyle = "#b8c0c8";
    lCtx.font = "600 22px Arial, sans-serif";
    lCtx.fillText(info.subtitle, 384, 184);

    landingTex.needsUpdate = true;
  };
  updateLandingPlacard(5);

  // ========================
  // 3. SHARED ELEVATOR PORTAL FRAME, SLIDING DOORS & CABIN INTERIOR
  // ========================
  const cabinGroup = new THREE.Group();
  const f1Pose = ELEVATOR_CONFIG.floor1Pose;
  cabinGroup.position.set(f1Pose.origin.x, f1Pose.origin.y, f1Pose.origin.z);
  cabinGroup.rotation.y = f1Pose.rotY;
  scene.add(cabinGroup);

  const addCabinBox = (w, h, d, x, y, z, mat, parent = cabinGroup) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  const portalZ = ELEVATOR_CONFIG.portalZ; // -6.55

  // Upper-floor dark flanking portal wall wings (hidden on Floor 1 luxury lobby)
  const upperPortalWingsGroup = new THREE.Group();
  upperPortalWingsGroup.visible = false;
  cabinGroup.add(upperPortalWingsGroup);

  addCabinBox(5.1, 3.9, 0.46, -3.9, 2.02, portalZ - 0.12, mats.graphiteMatte, upperPortalWingsGroup);
  addCabinBox(5.1, 3.9, 0.46, 3.9, 2.02, portalZ - 0.12, mats.graphiteMatte, upperPortalWingsGroup);
  // Header above Elevator Doorway (y = 2.68..3.97)
  addCabinBox(3.1, 1.32, 0.48, 0, 3.31, portalZ - 0.12, mats.graphiteMatte, upperPortalWingsGroup);
  // Brushed Titanium Door Jamb & Architrave
  addCabinBox(0.18, 2.7, 0.24, -1.26, 1.43, portalZ + 0.04, mats.titanium);
  addCabinBox(0.18, 2.7, 0.24, 1.26, 1.43, portalZ + 0.04, mats.titanium);
  addCabinBox(2.72, 0.18, 0.24, 0, 2.76, portalZ + 0.04, mats.titanium);

  // Exterior Digital Floor Display above Elevator Doors
  const extDisplay = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.35, 0.72)),
    displayMat,
  );
  extDisplay.position.set(0, 3.32, portalZ + 0.14);
  extDisplay.userData = { interactionType: "elevator_call" };
  cabinGroup.add(extDisplay);
  interactiveMeshes.push(extDisplay);

  // Exterior Call Panel (Right Door Jamb)
  const callPlate = addCabinBox(0.24, 0.48, 0.08, 1.56, 1.34, portalZ + 0.12, mats.graphite);
  const callBtn = addCabinBox(0.1, 0.1, 0.05, 1.56, 1.34, portalZ + 0.17, mats.iceSilver);
  callPlate.userData = { interactionType: "elevator_call" };
  callBtn.userData = { interactionType: "elevator_call" };
  interactiveMeshes.push(callPlate, callBtn);

  // Animated Dual Sliding Brushed-Titanium Doors
  const doorHeight = 2.56;
  const buildSlidingDoor = (initX) => {
    const group = new THREE.Group();
    group.position.set(initX, 0.08, portalZ - 0.02);

    const panel = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.16, doorHeight, 0.08)),
      mats.iceSilverMatte,
    );
    panel.position.y = doorHeight / 2;
    const trim = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.1, 0.1)),
      mats.titanium,
    );
    trim.position.y = 0.08;
    const verticalSeam = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, doorHeight, 0.1)),
      mats.graphite,
    );
    verticalSeam.position.set(initX < 0 ? 0.56 : -0.56, doorHeight / 2, 0);

    [panel, trim, verticalSeam].forEach((m) => {
      m.userData = { interactionType: "elevator_call" };
      interactiveMeshes.push(m);
    });
    group.add(panel, trim, verticalSeam);
    cabinGroup.add(group);
    return group;
  };

  const leftDoor = buildSlidingDoor(-0.58);
  const rightDoor = buildSlidingDoor(0.58);

  // Cabin Interior Shell (x in [-1.55, 1.55], z in [-9.08, -6.62], height 2.86m)
  const cabinRoomGroup = new THREE.Group();
  cabinGroup.add(cabinRoomGroup);

  // Polished dark Charcoal cabin floor flush with 0.11m marble
  addCabinBox(3.12, 0.08, 2.55, 0, 0.06, -7.85, mats.graphite, cabinRoomGroup);
  addCabinBox(2.8, 0.02, 2.24, 0, 0.105, -7.85, mats.titanium, cabinRoomGroup);

  // Graphite fluted side/back interior cabin walls + brushed Titanium pilasters
  addCabinBox(0.14, 2.84, 2.55, -1.55, 1.5, -7.85, mats.graphite, cabinRoomGroup);
  addCabinBox(0.14, 2.84, 2.55, 1.55, 1.5, -7.85, mats.graphite, cabinRoomGroup);
  addCabinBox(3.16, 2.84, 0.16, 0, 1.5, -9.12, mats.graphite, cabinRoomGroup);

  // Mirror-finish Titanium Graphite rear inlay accent panel + Ice Silver handrails
  addCabinBox(1.8, 2.1, 0.04, 0, 1.48, -9.02, mats.titanium, cabinRoomGroup);
  addCabinBox(2.5, 0.07, 0.08, 0, 0.98, -8.95, mats.iceSilver, cabinRoomGroup);
  addCabinBox(0.08, 0.07, 2.05, -1.42, 0.98, -7.85, mats.iceSilver, cabinRoomGroup);
  addCabinBox(0.08, 0.07, 1.9, 1.42, 0.98, -7.85, mats.iceSilver, cabinRoomGroup);

  // Interior Ceiling + Recessed Coffered LED Lighting
  addCabinBox(3.16, 0.12, 2.58, 0, 2.88, -7.85, mats.graphiteMatte, cabinRoomGroup);
  const cabinLedBar1 = addCabinBox(2.2, 0.05, 0.22, 0, 2.8, -7.35, mats.ceilingLight, cabinRoomGroup);
  const cabinLedBar2 = addCabinBox(2.2, 0.05, 0.22, 0, 2.8, -8.35, mats.ceilingLight, cabinRoomGroup);

  // Lightweight non-shadow cabin PointLight (modulates subtly during travel)
  const cabinLight = new THREE.PointLight(0xeef2f6, quality.tier === "low" ? 10 : 16, 6.5, 1.6);
  cabinLight.position.set(0, 2.58, -7.85);
  cabinGroup.add(cabinLight);

  // Interior Overhead Digital Floor Display facing inside cabin (-Z) above doors
  const intDisplay = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.55, 0.46)),
    displayMat,
  );
  intDisplay.position.set(0, 2.52, portalZ - 0.15);
  intDisplay.rotation.y = Math.PI;
  cabinGroup.add(intDisplay);

  // Interactive 3D Button Control Panel inside right cabin wall (facing -X)
  const panelBackplate = addCabinBox(0.08, 0.92, 0.46, 1.45, 1.34, -7.38, mats.titanium, cabinRoomGroup);
  addCabinBox(0.04, 0.84, 0.38, 1.42, 1.34, -7.38, mats.graphiteMatte, cabinRoomGroup);
  const btnGeo = track(new THREE.BoxGeometry(0.04, 0.06, 0.06));
  const cabinBtnMeshes = [];
  for (let b = 0; b < 10; b++) {
    const col = b % 2;
    const row = Math.floor(b / 2);
    const btnMesh = new THREE.Mesh(btnGeo, mats.iceSilverMatte);
    btnMesh.position.set(1.4, 1.08 + row * 0.125, -7.48 + col * 0.18);
    btnMesh.userData = { interactionType: "elevator_panel", floorNumber: b + 1 };
    cabinRoomGroup.add(btnMesh);
    cabinBtnMeshes.push(btnMesh);
    interactiveMeshes.push(btnMesh);
  }
  panelBackplate.userData = { interactionType: "elevator_panel" };
  interactiveMeshes.push(panelBackplate);

  // Visual-only Close-Door & Call icons at bottom of cabin faceplate
  addCabinBox(0.04, 0.05, 0.08, 1.4, 0.96, -7.48, mats.titanium, cabinRoomGroup);
  addCabinBox(0.04, 0.05, 0.08, 1.4, 0.96, -7.28, mats.graphite, cabinRoomGroup);

  // ========================
  // 4. SAFE UPPER FLOOR LANDING PLATFORM (Floors 2–10 Placeholder Vestibule)
  // Visible ONLY when activeFloor > 1 while doors close/arrive
  // ========================
  // 4. FLOOR 5 MAIN PORTFOLIO OFFICE ENTRANCE VESTIBULE
  // Shown ONLY when activeFloor === 5; leads directly into existing 7-Zone Office
  // ========================
  const landingGroup = new THREE.Group();
  landingGroup.visible = false;
  scene.add(landingGroup);

  const addLandingBox = (w, h, d, x, y, z, mat) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = quality.shadows;
    landingGroup.add(mesh);
    return mesh;
  };

  // Porcelain Floor 5 landing deck + illuminated threshold extending past Office doorway
  addLandingBox(12.6, 0.08, 6.5, 0, 0.06, -3.3, mats.interiorFloor);
  addLandingBox(4.0, 0.08, 1.5, 0, 0.06, 0.55, mats.graphiteMatte);
  addLandingBox(6.8, 0.025, 4.0, 0, 0.11, -4.4, mats.loungeRug);
  // Threshold walkway runner leading straight from elevator (-4.4) to Office doorway (-0.15)
  addLandingBox(2.4, 0.022, 3.2, 0, 0.108, -1.5, mats.corridorRunner);

  // Graphite side walls
  addLandingBox(0.32, 3.9, 6.5, -6.35, 2.02, -3.3, mats.graphite);
  addLandingBox(0.32, 3.9, 6.5, 6.35, 2.02, -3.3, mats.graphite);

  // Split South Glazed Partition Wings leaving center doorway opening (x in [-1.3, 1.3])
  addLandingBox(4.95, 1.15, 0.24, -3.82, 0.65, -0.15, mats.graphite);
  addLandingBox(4.95, 2.1, 0.12, -3.82, 2.25, -0.15, mats.glass);
  addLandingBox(4.95, 0.16, 0.3, -3.82, 1.25, -0.15, mats.titanium);

  addLandingBox(4.95, 1.15, 0.24, 3.82, 0.65, -0.15, mats.graphite);
  addLandingBox(4.95, 2.1, 0.12, 3.82, 2.25, -0.15, mats.glass);
  addLandingBox(4.95, 0.16, 0.3, 3.82, 1.25, -0.15, mats.titanium);

  // Titanium Graphite Office Entrance Doorway Frame (z = -0.15)
  addLandingBox(0.22, 2.75, 0.28, -1.32, 1.45, -0.15, mats.titanium);
  addLandingBox(0.22, 2.75, 0.28, 1.32, 1.45, -0.15, mats.titanium);
  addLandingBox(2.9, 1.25, 0.28, 0, 3.4, -0.15, mats.graphite);
  addLandingBox(2.86, 0.18, 0.32, 0, 2.8, -0.15, mats.titanium);

  // Enclosed Vestibule Depth Alcove behind Glass Doors (z = -0.15 .. +1.25)
  addLandingBox(0.28, 3.9, 1.5, -1.95, 2.02, 0.55, mats.graphiteMatte);
  addLandingBox(0.28, 3.9, 1.5, 1.95, 2.02, 0.55, mats.graphiteMatte);
  addLandingBox(4.1, 3.9, 0.2, 0, 2.02, 1.25, mats.iceSilverMatte);
  addLandingBox(2.0, 0.05, 0.22, 0, 3.85, 0.55, mats.ceilingLight);

  // Coffered Floor 5 ceiling
  addLandingBox(12.8, 0.12, 6.6, 0, 4.02, -3.3, mats.graphiteMatte);
  addLandingBox(4.8, 0.05, 0.26, 0, 3.94, -3.8, mats.ceilingLight);
  addLandingBox(3.6, 0.05, 0.24, 0, 3.94, -1.3, mats.ceilingLight);

  // Floor 5 Overhead Office Portal Sign + Clickable Glass Sliding Doors
  const floor5PortalMeshes = [];
  const portalHeaderTex = ctx.createSignTexture(
    "MAIN PORTFOLIO OFFICE",
    "ENTER 7-ZONE 3D CAMPUS · FLOOR 05",
    "#252930",
    "#dce1e5",
    "#89939d",
  );
  if (portalHeaderTex) {
    track(portalHeaderTex);
    const portalHeaderMat = track(new THREE.MeshBasicMaterial({ map: portalHeaderTex }));
    const portalHeaderPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.55, 0.8)),
      portalHeaderMat,
    );
    portalHeaderPlane.position.set(0, 3.38, -0.31);
    portalHeaderPlane.rotation.y = Math.PI;
    portalHeaderPlane.userData = { interactionType: "open_office_route" };
    landingGroup.add(portalHeaderPlane);
    floor5PortalMeshes.push(portalHeaderPlane);
  }

  const buildOfficePortalDoor = (initX) => {
    const dGroup = new THREE.Group();
    dGroup.position.set(initX, 0.08, -0.15);
    const glassLeaf = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 2.58, 0.07)),
      mats.glass,
    );
    glassLeaf.position.y = 1.29;
    const frameEdge = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.08, 2.6, 0.09)),
      mats.titanium,
    );
    frameEdge.position.set(initX < 0 ? 0.56 : -0.56, 1.3, 0);
    const kickPlate = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.16, 0.09)),
      mats.graphite,
    );
    kickPlate.position.y = 0.08;
    [glassLeaf, frameEdge, kickPlate].forEach((m) => {
      m.userData = { interactionType: "open_office_route" };
      floor5PortalMeshes.push(m);
    });
    dGroup.add(glassLeaf, frameEdge, kickPlate);
    landingGroup.add(dGroup);
    return dGroup;
  };
  const floor5LeftDoor = buildOfficePortalDoor(-0.59);
  const floor5RightDoor = buildOfficePortalDoor(0.59);

  // Backlit Upper Floor Destination Plaque (left wall, also triggers Office entrance)
  const placardBacking = addLandingBox(0.18, 2.5, 4.8, -6.08, 1.65, -3.4, mats.graphiteMatte);
  const landingPlacardMat = track(new THREE.MeshBasicMaterial({ map: landingTex }));
  const landingPlacard = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.4, 1.5)),
    landingPlacardMat,
  );
  landingPlacard.position.set(-5.96, 1.85, -3.4);
  landingPlacard.rotation.y = Math.PI / 2;
  landingGroup.add(landingPlacard);

  placardBacking.userData = { interactionType: "open_office_route" };
  landingPlacard.userData = { interactionType: "open_office_route" };
  floor5PortalMeshes.push(placardBacking, landingPlacard);

  // Minimalist Waiting Bench on Upper Landing
  addLandingBox(2.4, 0.36, 0.72, 4.2, 0.28, -3.6, mats.loungeSofa);
  addLandingBox(2.5, 0.14, 0.78, 4.2, 0.12, -3.6, mats.graphite);

  // ========================
  // 5. REGISTER ELEVATOR & CABIN COLLIDERS
  // ========================
  if (collisionSystem) {
    // Upper-floor elevator portal walls & cabin ("elevatorUpper", active on Floors 2-10)
    collisionSystem.addBox(-6.5, -1.22, portalZ - 0.38, portalZ + 0.18, "elev-wall-left", "elevatorUpper");
    collisionSystem.addBox(1.22, 6.5, portalZ - 0.38, portalZ + 0.18, "elev-wall-right", "elevatorUpper");
    collisionSystem.addBox(-1.9, -1.38, -9.2, portalZ, "cabin-wall-left", "elevatorUpper");
    collisionSystem.addBox(1.38, 1.9, -9.2, portalZ, "cabin-wall-right", "elevatorUpper");
    collisionSystem.addBox(-1.8, 1.8, -9.5, -8.88, "cabin-wall-rear", "elevatorUpper");
    collisionSystem.addElevatorDoorBox(-1.25, 1.25, portalZ - 0.22, portalZ + 0.22, "elevatorUpper");

    // Floor 1 relocated elevator portal & cabin on visitor's LEFT (West alcove bay x = -8.85, z = -2.0)
    const f1x = f1Pose.portalX; // -8.85
    const f1z = f1Pose.portalZ; // -2.0
    collisionSystem.addBox(f1x - 0.38, f1x + 0.18, f1z - 3.85, f1z - 1.22, "f1-elev-wall-north", "floor1");
    collisionSystem.addBox(f1x - 0.38, f1x + 0.18, f1z + 1.22, f1z + 2.65, "f1-elev-wall-south", "floor1");
    collisionSystem.addBox(-11.55, f1x, f1z - 1.9, f1z - 1.38, "f1-cabin-wall-north", "floor1");
    collisionSystem.addBox(-11.55, f1x, f1z + 1.38, f1z + 1.9, "f1-cabin-wall-south", "floor1");
    collisionSystem.addBox(-11.8, -11.18, f1z - 1.8, f1z + 1.8, "f1-cabin-wall-rear", "floor1");
    collisionSystem.addElevatorDoorBox(f1x - 0.22, f1x + 0.22, f1z - 1.25, f1z + 1.25, "floor1");

    // Floor 5 landing perimeter + doorway flanks (active ONLY on Floor 5)
    collisionSystem.addBox(-6.6, -6.0, -6.7, 0.2, "upper-wall-left", "upperLanding");
    collisionSystem.addBox(6.0, 6.6, -6.7, 0.2, "upper-wall-right", "upperLanding");
    collisionSystem.addBox(-6.6, -1.28, -0.4, 0.35, "upper-rail-south-left", "upperLanding");
    collisionSystem.addBox(1.28, 6.6, -0.4, 0.35, "upper-rail-south-right", "upperLanding");
    collisionSystem.addBox(-2.2, 2.2, 0.55, 1.35, "floor5-portal-backstop", "upperLanding");
    collisionSystem.addBox(2.9, 5.5, -4.1, -3.1, "upper-bench", "upperLanding");

    // 3D Camera Occluders for Upper Elevator Portal & Cabin
    collisionSystem.addCameraBox(-6.5, -1.22, 0, 4.05, portalZ - 0.38, portalZ + 0.18, "cam-elev-wall-l", "elevatorUpper");
    collisionSystem.addCameraBox(1.22, 6.5, 0, 4.05, portalZ - 0.38, portalZ + 0.18, "cam-elev-wall-r", "elevatorUpper");
    collisionSystem.addCameraBox(-1.4, 1.4, 2.66, 4.05, portalZ - 0.38, portalZ + 0.18, "cam-elev-header", "elevatorUpper");
    collisionSystem.addElevatorDoorCameraBox(-1.25, 1.25, 0, 2.68, portalZ - 0.2, portalZ + 0.2, "elevatorUpper");

    collisionSystem.addCameraBox(-1.8, -1.45, 0, 3.0, -9.2, portalZ, "cam-cabin-wall-l", "elevatorUpper");
    collisionSystem.addCameraBox(1.45, 1.8, 0, 3.0, -9.2, portalZ, "cam-cabin-wall-r", "elevatorUpper");
    collisionSystem.addCameraBox(-1.8, 1.8, 0, 3.0, -9.5, -8.98, "cam-cabin-rear", "elevatorUpper");
    collisionSystem.addCameraBox(-1.8, 1.8, 2.78, 3.1, -9.3, portalZ, "cam-cabin-ceil", "elevatorUpper");

    // 3D Camera Occluders for Floor 1 Relocated Elevator Portal & Cabin
    collisionSystem.addCameraBox(f1x - 0.38, f1x + 0.18, 0, 4.25, f1z - 3.85, f1z - 1.22, "cam-f1-elev-wall-n", "floor1");
    collisionSystem.addCameraBox(f1x - 0.38, f1x + 0.18, 0, 4.25, f1z + 1.22, f1z + 2.65, "cam-f1-elev-wall-s", "floor1");
    collisionSystem.addCameraBox(f1x - 0.38, f1x + 0.18, 2.66, 4.25, f1z - 1.4, f1z + 1.4, "cam-f1-elev-header", "floor1");
    collisionSystem.addCameraBox(-10.5, f1x + 0.1, 0, 4.25, f1z + 2.45, f1z + 2.8, "cam-f1-elev-ret-s", "floor1");
    collisionSystem.addCameraBox(-10.5, f1x + 0.1, 0, 4.25, f1z - 3.95, f1z - 3.65, "cam-f1-elev-ret-n", "floor1");
    collisionSystem.addElevatorDoorCameraBox(f1x - 0.2, f1x + 0.2, 0, 2.68, f1z - 1.25, f1z + 1.25, "floor1");

    collisionSystem.addCameraBox(-11.55, f1x, 0, 3.0, f1z - 1.8, f1z - 1.45, "cam-f1-cabin-n", "floor1");
    collisionSystem.addCameraBox(-11.55, f1x, 0, 3.0, f1z + 1.45, f1z + 1.8, "cam-f1-cabin-s", "floor1");
    collisionSystem.addCameraBox(-11.8, -11.28, 0, 3.0, f1z - 1.8, f1z + 1.8, "cam-f1-cabin-rear", "floor1");
    collisionSystem.addCameraBox(-11.6, f1x, 2.78, 3.1, f1z - 1.8, f1z + 1.8, "cam-f1-cabin-ceil", "floor1");

    collisionSystem.addCameraBox(-6.6, 6.6, 3.9, 4.25, -6.8, 1.4, "cam-fl5-ceiling", "upperLanding");
    collisionSystem.addCameraBox(-6.6, -6.15, 0, 4.1, -6.7, 0.2, "cam-fl5-wall-l", "upperLanding");
    collisionSystem.addCameraBox(6.15, 6.6, 0, 4.1, -6.7, 0.2, "cam-fl5-wall-r", "upperLanding");
    collisionSystem.addCameraBox(-6.6, -1.28, 0, 3.45, -0.32, 0.05, "cam-fl5-south-l", "upperLanding");
    collisionSystem.addCameraBox(1.28, 6.6, 0, 3.45, -0.32, 0.05, "cam-fl5-south-r", "upperLanding");
    collisionSystem.addCameraBox(-1.35, 1.35, 0, 2.8, -0.25, -0.05, "cam-fl5-doors", "upperLanding");
    collisionSystem.addCameraBox(-1.45, 1.45, 2.75, 4.1, -0.32, 0.05, "cam-fl5-door-header", "upperLanding");
    collisionSystem.addCameraBox(-2.15, -1.8, 0, 4.1, -0.2, 1.35, "cam-fl5-vest-l", "upperLanding");
    collisionSystem.addCameraBox(1.8, 2.15, 0, 4.1, -0.2, 1.35, "cam-fl5-vest-r", "upperLanding");
    collisionSystem.addCameraBox(-2.2, 2.2, 0, 4.1, 1.1, 1.45, "cam-fl5-vest-back", "upperLanding");
  }

  return {
    cabinGroup,
    upperPortalWingsGroup,
    landingGroup,
    leftDoor,
    rightDoor,
    floor5LeftDoor,
    floor5RightDoor,
    cabinLight,
    cabinLedBar1,
    cabinLedBar2,
    cabinBtnMeshes,
    updateFloorDisplay,
    updateLandingPlacard,
    interactiveMeshes,
    floor5PortalMeshes,
  };
}
