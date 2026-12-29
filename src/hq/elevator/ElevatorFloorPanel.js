import * as THREE from "three";
import { ELEVATOR_CONFIG, ELEVATOR_FLOORS } from "./elevatorConfig";
import {
  createLuxuryFurnitureFactory,
  createRoundedSlabGeometry,
} from "../../shared/furniture/createLuxuryFurniture";
import {
  animateAmbientHuman,
  createHumanRigFactory,
} from "../../shared/characters/createRealisticHuman";

/**
 * Abstract contemporary executive gallery artwork texture in Floor 05's strict
 * Monochrome Black & Grey palette (#17191D, #252930, #353B44, #555D68, #AEB5BE).
 */
function createFloor5AbstractArtTexture(track) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 448;
  const c = canvas.getContext("2d");
  if (!c) return null;

  // Matte architectural canvas gradient
  const bg = c.createLinearGradient(0, 0, 768, 448);
  bg.addColorStop(0, "#1c1f24");
  bg.addColorStop(0.5, "#252930");
  bg.addColorStop(1, "#17191d");
  c.fillStyle = bg;
  c.fillRect(0, 0, 768, 448);

  // Subtle woven linen grain
  c.fillStyle = "rgba(255,255,255,0.018)";
  for (let y = 0; y < 448; y += 6) {
    c.fillRect(0, y, 768, 1);
  }

  // Deep graphite & matte slate structural forms
  c.fillStyle = "#353b44";
  c.fillRect(58, 46, 224, 356);

  c.fillStyle = "#17191d";
  c.beginPath();
  c.arc(270, 240, 146, -Math.PI * 0.5, Math.PI * 0.5);
  c.closePath();
  c.fill();

  // Overlapping architectural light-grey monolith & arch relief
  c.fillStyle = "#555d68";
  c.beginPath();
  c.roundRect(298, 72, 168, 304, [84, 84, 0, 0]);
  c.fill();

  const orb = c.createRadialGradient(545, 190, 16, 545, 190, 145);
  orb.addColorStop(0, "#e2e6ea");
  orb.addColorStop(0.55, "#aeb5be");
  orb.addColorStop(1, "rgba(174, 181, 190, 0.08)");
  c.fillStyle = orb;
  c.beginPath();
  c.arc(545, 190, 140, 0, Math.PI * 2);
  c.fill();

  // Crisp silver architectural linework & geometric balance anchors
  c.strokeStyle = "#aeb5be";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(48, 344);
  c.lineTo(712, 344);
  c.stroke();

  c.strokeStyle = "rgba(226, 230, 234, 0.45)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(382, 224, 132, Math.PI * 0.15, Math.PI * 1.35);
  c.stroke();

  // Crisp white/silver sculptural accent bar
  c.fillStyle = "#e6eaef";
  c.fillRect(496, 128, 18, 228);

  c.fillStyle = "#17191d";
  c.fillRect(536, 272, 142, 92);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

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
    dCtx.fillText(info.title.toUpperCase(), 196, 60, 290);
    dCtx.fillStyle = "#89939d";
    dCtx.font = "600 18px Arial, sans-serif";
    dCtx.fillText(statusText || info.statusLabel, 196, 102, 290);

    displayTex.needsUpdate = true;
  };

  updateFloorDisplay(1, "", "Grand Reception");
  const displayMat = track(new THREE.MeshBasicMaterial({ map: displayTex }));

  // Retained as a safe no-op hook for ElevatorController calls
  const updateLandingPlacard = () => {};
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
  // 4. FLOOR 5 MAIN PORTFOLIO OFFICE LUXURY LOBBY & TRANSPARENT ENTRANCE
  // Strictly Monochrome Luxury Palette:
  // Matte Black (#17191D), Charcoal (#252930), Graphite (#353B44),
  // Slate Grey (#555D68), Soft Light Grey (#AEB5BE)
  // Shown when activeFloor === 5; looks straight into live 7-Zone Office
  // ========================
  const landingGroup = new THREE.Group();
  landingGroup.visible = false;
  scene.add(landingGroup);

  const f5Furniture = createLuxuryFurnitureFactory(quality, track);
  const f5BlackMat = f5Furniture.makeMetalMat(0x17191d, 0.42, 0.72);
  const f5CharcoalMat = track(
    new THREE.MeshStandardMaterial({ color: 0x252930, roughness: 0.56, metalness: 0.24 }),
  );
  const f5GraphiteMat = f5Furniture.makeMetalMat(0x353b44, 0.38, 0.62);
  const f5SilverMat = f5Furniture.makeMetalMat(0xaeb5be, 0.28, 0.84);
  const f5CharcoalUpholstery = f5Furniture.makeFabricMat(0x252930, 0x17191d, 0.84);
  const f5GraphiteUpholstery = f5Furniture.makeFabricMat(0x353b44, 0x252930, 0.82);
  const f5SlatePillowMat = f5Furniture.makeFabricMat(0x555d68, 0x353b44, 0.8);
  const f5LightGreyPillowMat = f5Furniture.makeFabricMat(0xaeb5be, 0x89919b, 0.76);
  const f5BlackMarbleMat = f5Furniture.makeMarbleMat(0x1b1e23, 0x353b44, 0.22);
  const f5RugMat = f5Furniture.makeFabricMat(0x252930, 0x17191d, 0.92);
  const f5RunnerMat = f5Furniture.makeFabricMat(0x2b3038, 0x1d2127, 0.88);
  const f5GlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.05,
      metalness: 0.14,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const f5FloorMat = f5Furniture.makeMarbleMat(0x525862, 0x393e47, 0.56);

  const addLandingBox = (w, h, d, x, y, z, mat, cast = false) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows);
    landingGroup.add(mesh);
    return mesh;
  };

  // Floor 05 Honed Architectural Slate Deck + Graphite Threshold (flush up to z = -0.15)
  addLandingBox(12.6, 0.08, 6.4, 0, 0.06, -3.35, f5FloorMat);
  addLandingBox(12.6, 0.02, 0.24, 0, 0.095, -0.15, f5BlackMat);

  // Dark Charcoal Corridor Runner leading directly from Elevator (-6.2) to Glass Entrance (-0.3)
  addLandingBox(2.46, 0.018, 5.7, 0, 0.109, -3.2, f5RunnerMat);
  addLandingBox(0.06, 0.02, 5.7, -1.26, 0.11, -3.2, f5GraphiteMat);
  addLandingBox(0.06, 0.02, 5.7, 1.26, 0.11, -3.2, f5GraphiteMat);

  // East Wing Luxury Lounge Woven Charcoal Area Rug (framed by Slate border)
  addLandingBox(4.1, 0.014, 4.35, 4.18, 0.106, -3.38, f5GraphiteMat);
  addLandingBox(3.92, 0.022, 4.18, 4.18, 0.112, -3.38, f5RugMat);

  // Side Architectural Charcoal Walls & Fluted Matte Black Wall Relief
  addLandingBox(0.32, 3.96, 6.4, -6.35, 2.02, -3.35, f5CharcoalMat);
  addLandingBox(0.32, 3.96, 6.4, 6.35, 2.02, -3.35, f5CharcoalMat);
  addLandingBox(12.6, 0.14, 0.1, -0.0, 0.17, -6.48, f5BlackMat);
  addLandingBox(0.1, 0.14, 6.35, -6.16, 0.17, -3.35, f5BlackMat);
  addLandingBox(0.1, 0.14, 6.35, 6.16, 0.17, -3.35, f5BlackMat);

  // Architectural vertical fluted slats on West Wall flanking the Gallery Artwork Zone
  for (let i = 0; i < 6; i += 1) {
    addLandingBox(0.07, 3.65, 0.12, -6.16, 2.0, -6.05 + i * 0.24, f5BlackMat);
    addLandingBox(0.07, 3.65, 0.12, -6.16, 2.0, -1.7 + i * 0.24, f5BlackMat);
  }
  // Matte Graphite Gallery Panel backing on West Wall (-X)
  addLandingBox(0.06, 3.3, 2.95, -6.17, 2.0, -3.35, f5GraphiteMat);

  // East Wall (+X) Feature Panel behind Sofa + Fluted Matte Black Bays
  addLandingBox(0.06, 3.45, 3.35, 6.17, 2.0, -3.28, f5GraphiteMat);
  addLandingBox(0.08, 3.45, 0.05, 6.15, 2.0, -4.96, f5SilverMat);
  addLandingBox(0.08, 3.45, 0.05, 6.15, 2.0, -1.6, f5SilverMat);
  for (let i = 0; i < 5; i += 1) {
    addLandingBox(0.07, 3.65, 0.12, 6.16, 2.0, -6.08 + i * 0.22, f5BlackMat);
    addLandingBox(0.07, 3.65, 0.12, 6.16, 2.0, -1.42 + i * 0.22, f5BlackMat);
  }

  // Split South Crystal-Clear Glass Partition Wings (z = -0.15) revealing the live 7-Zone Office
  [-3.82, 3.82].forEach((wingX) => {
    // Sleek low 0.42m Matte Black dado + Graphite cap so Interior Reception & Lounge are clear down low
    addLandingBox(4.95, 0.4, 0.22, wingX, 0.3, -0.15, f5BlackMat);
    addLandingBox(4.95, 0.06, 0.26, wingX, 0.53, -0.15, f5GraphiteMat);
    const wingGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.95, 2.92, 0.06)),
      f5GlassMat,
    );
    wingGlass.position.set(wingX, 2.02, -0.15);
    wingGlass.renderOrder = 2;
    landingGroup.add(wingGlass);
    // Clean upper transom rail at y = 3.50
    addLandingBox(4.95, 0.14, 0.24, wingX, 3.54, -0.15, f5GraphiteMat);
    addLandingBox(4.95, 0.44, 0.24, wingX, 3.82, -0.15, f5CharcoalMat);
  });

  // Slender Matte Black Architectural Glass Mullions along South Glass Facade
  [-6.16, -4.62, -2.96, 2.96, 4.62, 6.16].forEach((mx) => {
    addLandingBox(0.08, 3.05, 0.14, mx, 2.02, -0.15, f5BlackMat);
  });

  // Matte Black & Graphite Office Entrance Doorway Frame + Overhead Pocket Track (z = -0.15 .. -0.24)
  addLandingBox(0.18, 2.78, 0.24, -1.31, 1.46, -0.15, f5BlackMat);
  addLandingBox(0.18, 2.78, 0.24, 1.31, 1.46, -0.15, f5BlackMat);
  addLandingBox(2.8, 0.1, 0.28, 0, 2.8, -0.15, f5GraphiteMat);
  addLandingBox(2.84, 1.2, 0.24, 0, 3.45, -0.15, f5CharcoalMat);
  addLandingBox(5.1, 0.075, 0.12, 0, 2.76, -0.24, f5BlackMat);

  // Coffered Architectural Ceiling + Recessed Lights + Suspended Monochrome Linear Pendant
  addLandingBox(12.8, 0.12, 6.5, 0, 4.02, -3.35, f5CharcoalMat);
  addLandingBox(4.6, 0.05, 0.24, 0, 3.94, -4.4, mats.ceilingLight);
  addLandingBox(3.4, 0.05, 0.22, 0, 3.94, -1.55, mats.ceilingLight);

  // Suspended Minimalist Matte Black Linear Pendant over East Lounge Seating
  addLandingBox(0.2, 0.06, 2.5, 4.18, 3.52, -3.3, f5BlackMat);
  addLandingBox(0.12, 0.025, 2.38, 4.18, 3.485, -3.3, mats.ceilingLight);
  addLandingBox(0.025, 0.48, 0.025, 4.18, 3.78, -4.3, f5GraphiteMat);
  addLandingBox(0.025, 0.48, 0.025, 4.18, 3.78, -2.3, f5GraphiteMat);

  // Balanced Warm-Neutral Interior Illumination so Black/Grey Luxury Furniture Sculpting Shines
  const f5CenterLight = new THREE.PointLight(
    0xfaf7f2,
    quality.tier === "low" ? 18 : 16,
    13,
    1.35,
  );
  f5CenterLight.position.set(0, 3.28, -2.4);
  landingGroup.add(f5CenterLight);

  if (quality.tier !== "low") {
    const f5LoungeLight = new THREE.PointLight(0xf6f3ec, 15, 11, 1.35);
    f5LoungeLight.position.set(3.85, 3.12, -3.35);
    const f5ArtLight = new THREE.PointLight(0xfaf8f5, 11, 8, 1.45);
    f5ArtLight.position.set(-4.35, 3.05, -3.35);
    landingGroup.add(f5LoungeLight, f5ArtLight);
  }

  // Floor 5 Overhead Office Portal Sign (Positioned cleanly below Top HUD) + Glass Sliding Doors
  const floor5PortalMeshes = [];
  const portalHeaderTex = ctx.createSignTexture(
    "MAIN PORTFOLIO OFFICE",
    "ENTER 7-ZONE 3D CAMPUS · FLOOR 05",
    "#17191d",
    "#aeb5be",
    "#555d68",
  );
  if (portalHeaderTex) {
    track(portalHeaderTex);
    const portalHeaderMat = track(new THREE.MeshBasicMaterial({ map: portalHeaderTex }));
    const portalHeaderPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.38, 0.48)),
      portalHeaderMat,
    );
    portalHeaderPlane.position.set(0, 3.08, -0.29);
    portalHeaderPlane.rotation.y = Math.PI;
    portalHeaderPlane.userData = { interactionType: "open_office_route" };
    landingGroup.add(portalHeaderPlane);
    floor5PortalMeshes.push(portalHeaderPlane);
  }

  const buildOfficePortalDoor = (initX) => {
    const dGroup = new THREE.Group();
    // Pocket-tracked just inside the lobby mullions so sliding doors never clip sidelight frames
    dGroup.position.set(initX, 0.08, -0.24);
    const glassLeaf = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 2.68, 0.05)),
      f5GlassMat,
    );
    glassLeaf.position.y = 1.38;
    glassLeaf.renderOrder = 3;

    // Ultra-slim Matte Black perimeter door stiles (clear center seam so interior RECEPTION isn't split)
    const outerStile = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.055, 2.7, 0.075)),
      f5BlackMat,
    );
    outerStile.position.set(initX < 0 ? -0.565 : 0.565, 1.39, 0);

    const kickPlate = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.09, 0.075)),
      f5BlackMat,
    );
    kickPlate.position.y = 0.045;

    const topRail = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.07, 0.075)),
      f5BlackMat,
    );
    topRail.position.y = 2.72;

    const handleBar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 10)),
      f5SilverMat,
    );
    handleBar.position.set(initX < 0 ? 0.45 : -0.45, 1.18, -0.045);

    const handleBarInt = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 10)),
      f5SilverMat,
    );
    handleBarInt.position.set(initX < 0 ? 0.45 : -0.45, 1.18, 0.045);

    [glassLeaf, outerStile, kickPlate, topRail, handleBar, handleBarInt].forEach((m) => {
      m.userData = { interactionType: "open_office_route" };
      floor5PortalMeshes.push(m);
    });
    dGroup.add(glassLeaf, outerStile, kickPlate, topRail, handleBar, handleBarInt);
    landingGroup.add(dGroup);
    return dGroup;
  };
  const floor5LeftDoor = buildOfficePortalDoor(-0.59);
  const floor5RightDoor = buildOfficePortalDoor(0.59);

  // ========================
  // EAST WALL (+X): SINGLE RELOCATED FRAMED EXECUTIVE ARTWORK ABOVE SOFA
  // ========================
  const artGroup = new THREE.Group();
  artGroup.position.set(6.13, 2.22, -3.28);
  artGroup.rotation.y = -Math.PI / 2;
  landingGroup.add(artGroup);

  const outerFrame = new THREE.Mesh(
    track(createRoundedSlabGeometry(2.58, 1.54, 0.08, 0.04, 0.012, 3, 1)),
    f5BlackMat,
  );
  outerFrame.rotation.x = Math.PI / 2;
  outerFrame.castShadow = Boolean(quality.shadows);
  artGroup.add(outerFrame);

  const innerBezel = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.42, 1.38, 0.05)),
    f5SilverMat,
  );
  innerBezel.position.z = 0.022;
  artGroup.add(innerBezel);

  const artTex = createFloor5AbstractArtTexture(track);
  if (artTex) {
    const artCanvasMat = track(
      new THREE.MeshStandardMaterial({
        map: artTex,
        roughness: 0.56,
        metalness: 0.08,
      }),
    );
    const artCanvasMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.32, 1.28)),
      artCanvasMat,
    );
    artCanvasMesh.position.z = 0.052;
    artGroup.add(artCanvasMesh);
  }

  // Gallery Picture Light Fixture centered above the framed abstract painting
  const picBarStem = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.1, 0.06, 0.24)),
    f5BlackMat,
  );
  picBarStem.position.set(0, 0.89, 0.12);
  const picBarTube = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.14, 0.045, 0.08)),
    f5GraphiteMat,
  );
  picBarTube.position.set(0, 0.89, 0.24);
  const picBarGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.02, 0.015, 0.04)),
    mats.ceilingLight,
  );
  picBarGlow.position.set(0, 0.865, 0.24);
  artGroup.add(picBarStem, picBarTube, picBarGlow);

  // ========================
  // WEST WING (-X): ARCHITECTURAL FLOOR 05 LUXURY RECEPTION COUNTER & CONCIERGE
  // ========================
  const recBackdropSignTex = ctx.createSignTexture(
    "HETNARIYA.DEV",
    "FLOOR 05 · MAIN PORTFOLIO RECEPTION",
    "#17191d",
    "#aeb5be",
    "#555d68",
  );
  if (recBackdropSignTex) {
    track(recBackdropSignTex);
    const recBackdropPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.45, 0.58)),
      track(new THREE.MeshBasicMaterial({ map: recBackdropSignTex })),
    );
    recBackdropPlane.position.set(-6.12, 2.38, -3.35);
    recBackdropPlane.rotation.y = Math.PI / 2;
    recBackdropPlane.userData = { interactionType: "reception" };
    landingGroup.add(recBackdropPlane);
    floor5PortalMeshes.push(recBackdropPlane);
  }

  // Architectural Matte Charcoal & Slate Floor 05 Reception Counter (rotY = +PI/2 facing +X walkway)
  const f5RecGroup = new THREE.Group();
  f5RecGroup.position.set(-4.02, 0.1, -3.35);
  f5RecGroup.rotation.y = Math.PI / 2;
  landingGroup.add(f5RecGroup);

  const recW = 3.16;
  const recD = 0.92;
  const recBodyGeo = track(
    createRoundedSlabGeometry(recW, recD, 0.78, 0.42, 0.025, 8, 2),
  );
  const recBaseGeo = track(
    createRoundedSlabGeometry(recW - 0.12, recD - 0.1, 0.08, 0.38, 0.015, 6, 1),
  );
  const recTopGeo = track(
    createRoundedSlabGeometry(recW + 0.08, recD + 0.08, 0.07, 0.45, 0.022, 8, 2),
  );
  const recTrimGeo = track(
    createRoundedSlabGeometry(recW + 0.02, recD + 0.02, 0.028, 0.43, 0.01, 6, 1),
  );

  const recBaseMesh = new THREE.Mesh(recBaseGeo, f5BlackMat);
  recBaseMesh.position.y = 0.04;
  const recBodyMesh = new THREE.Mesh(recBodyGeo, f5CharcoalMat);
  recBodyMesh.position.y = 0.44;
  recBodyMesh.castShadow = Boolean(quality.shadows);
  recBodyMesh.receiveShadow = Boolean(quality.shadows);
  const recTrimMesh = new THREE.Mesh(recTrimGeo, f5SilverMat);
  recTrimMesh.position.y = 0.84;
  const recTopMesh = new THREE.Mesh(recTopGeo, f5BlackMarbleMat);
  recTopMesh.position.y = 0.89;
  recTopMesh.castShadow = Boolean(quality.shadows);
  recTopMesh.receiveShadow = Boolean(quality.shadows);
  f5RecGroup.add(recBaseMesh, recBodyMesh, recTrimMesh, recTopMesh);

  // Architectural Rounded Arch Niche Reliefs on Reception Front Facade (Floor 01 Inspiration in Graphite)
  const f5NicheMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.62, metalness: 0.18 }),
  );
  const f5ArchBackingGeo = track(new THREE.BoxGeometry(0.46, 0.42, 0.04));
  const f5ArchCrownGeo = track(
    new THREE.CylinderGeometry(0.23, 0.23, 0.04, 16, 1, false, 0, Math.PI),
  );
  const f5ArchTrimGeo = track(new THREE.TorusGeometry(0.24, 0.014, 6, 18, Math.PI));
  [-0.96, -0.38].forEach((nx) => {
    const nicheBack = new THREE.Mesh(f5ArchBackingGeo, f5NicheMat);
    nicheBack.position.set(nx, 0.29, recD * 0.5 - 0.01);
    const nicheCrown = new THREE.Mesh(f5ArchCrownGeo, f5NicheMat);
    nicheCrown.rotation.set(-Math.PI / 2, 0, 0);
    nicheCrown.position.set(nx, 0.5, recD * 0.5 - 0.01);
    const nicheTrim = new THREE.Mesh(f5ArchTrimGeo, f5SilverMat);
    nicheTrim.position.set(nx, 0.5, recD * 0.5 + 0.012);
    f5RecGroup.add(nicheBack, nicheCrown, nicheTrim);
  });

  // Front Desk HETNARIYA.DEV Engraving Plaque & Monitor Setup
  const f5DeskSignTex = ctx.createSignTexture(
    "RECEPTION",
    "HETNARIYA.DEV · FLOOR 05",
    "#17191d",
    "#dfe5ec",
    "#6b7280",
  );
  if (f5DeskSignTex) {
    track(f5DeskSignTex);
    const f5DeskPlaque = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.18, 0.34)),
      track(new THREE.MeshBasicMaterial({ map: f5DeskSignTex })),
    );
    f5DeskPlaque.position.set(0.56, 0.46, recD * 0.5 + 0.014);
    f5RecGroup.add(f5DeskPlaque);
  }

  // Slim Executive Monitor (offset slightly South/Left so Receptionist sightline stays 100% open) & Accessories
  const recBlotter = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.86, 0.014, 0.42)),
    f5BlackMat,
  );
  recBlotter.position.set(0.24, 0.935, -0.02);
  const recMonBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.016, 0.14)),
    f5SilverMat,
  );
  recMonBase.position.set(-0.84, 0.937, 0.12);
  const recMonStem = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.055, 0.16, 0.045)),
    f5GraphiteMat,
  );
  recMonStem.position.set(-0.84, 1.015, 0.14);
  const recMonPanel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.68, 0.36, 0.028)),
    f5BlackMat,
  );
  recMonPanel.position.set(-0.84, 1.17, 0.12);
  recMonPanel.rotation.y = -0.34;
  const recMonGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.63, 0.31, 0.01)),
    mats.screenGlow,
  );
  recMonGlow.position.set(-0.84, 1.17, 0.105);
  recMonGlow.rotation.y = -0.34;
  const recLaptop = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.02, 0.25)),
    f5SilverMat,
  );
  recLaptop.position.set(0.24, 0.945, -0.02);
  f5RecGroup.add(recBlotter, recMonBase, recMonStem, recMonPanel, recMonGlow, recLaptop);

  [recBodyMesh, recTopMesh, recMonPanel].forEach((m) => {
    m.userData = { interactionType: "reception" };
    floor5PortalMeshes.push(m);
  });

  // Suspended Matte Black Linear Pendant above Floor 05 Reception Counter
  addLandingBox(0.2, 0.055, 2.35, -4.02, 3.38, -3.35, f5BlackMat);
  addLandingBox(0.12, 0.024, 2.24, -4.02, 3.345, -3.35, mats.ceilingLight);
  addLandingBox(0.025, 0.62, 0.025, -4.02, 3.7, -4.25, f5GraphiteMat);
  addLandingBox(0.025, 0.62, 0.025, -4.02, 3.7, -2.45, f5GraphiteMat);

  // Dark Ergonomic Executive Chair Behind Floor 05 Reception Counter
  f5Furniture.buildExecutiveChair({
    x: -4.98,
    y: 0.1,
    z: -3.35,
    rotY: Math.PI / 2,
    outerMat: f5BlackMat,
    cushionMat: f5GraphiteUpholstery,
    metalMat: f5SilverMat,
    highBack: false,
    parent: landingGroup,
  });

  // Articulated Floor 05 Concierge Receptionist (Unique appearance from Floor 01 & Office)
  const f5HumanFactory = createHumanRigFactory(quality, track);
  const f5Receptionist = f5HumanFactory.createHuman({
    x: -4.95,
    y: 0.1,
    z: -3.35,
    rotY: Math.PI / 2,
    gender: "female",
    heightScale: 0.97,
    jawWidth: 0.93,
    faceTone: 0xe3b99b,
    lipColor: 0xb96c60,
    hairColor: 0x241c18,
    eyeColor: 0x3b312a,
    hairStyle: "classicBun",
    hasBlazer: true,
    hasBadge: true,
    shirtMat: f5HumanFactory.makeMat(0x282d35, { roughness: 0.58, cloth: true }),
    pantsMat: f5HumanFactory.makeMat(0x1b1f25, { roughness: 0.72, cloth: true }),
    beltTone: "dark",
    seated: true,
    seatedY: 0.615,
    idlePhase: 1.4,
    interactionType: "reception",
    role: "receptionist",
  });
  landingGroup.add(f5Receptionist.root);
  f5Receptionist.interactiveParts.forEach((m) => {
    m.userData = { interactionType: "reception" };
    floor5PortalMeshes.push(m);
  });

  // ========================
  // EAST WING (+X): BLACK + GREY LUXURY EXECUTIVE LOUNGE FURNITURE
  // ========================
  // 1. Sculpted 3-Seater Charcoal Curved Sofa facing center walkway
  const { primaryMesh: f5SofaMesh } = f5Furniture.buildCurvedLoungeSofa({
    x: 5.05,
    y: 0.1,
    z: -3.28,
    rotY: -Math.PI / 2,
    upholsteryMat: f5CharcoalUpholstery,
    baseMat: f5BlackMat,
    pillowMats: [f5CharcoalUpholstery, f5GraphiteUpholstery, f5CharcoalUpholstery],
    seatWidth: 2.38,
    seatDepth: 0.88,
    pillowCount: 3,
    parent: landingGroup,
  });
  if (f5SofaMesh) {
    f5SofaMesh.userData = { interactionType: "seat", seatId: "f5-lobby-sofa" };
    floor5PortalMeshes.push(f5SofaMesh);
  }

  // 2. Matte Black Marble Luxury Coffee Table positioned cleanly to preserve clear sitting walkway
  f5Furniture.buildLuxuryCoffeeTable({
    x: 3.12,
    y: 0.1,
    z: -3.28,
    rotY: Math.PI / 2,
    width: 1.38,
    depth: 0.8,
    height: 0.38,
    topMat: f5BlackMarbleMat,
    baseMat: f5BlackMat,
    woodMat: f5GraphiteMat,
    accentMat: f5SilverMat,
    withDecor: true,
    parent: landingGroup,
  });

  // 3. Dark Graphite Rounded Lounge Armchair angling cleanly toward Coffee Table & Sofa
  const { primaryMesh: f5ArmchairMesh } = f5Furniture.buildRoundedArmchair({
    x: 3.38,
    y: 0.1,
    z: -4.82,
    rotY: -2.78,
    upholsteryMat: f5GraphiteUpholstery,
    baseMat: f5BlackMat,
    pillowMat: f5SlatePillowMat,
    parent: landingGroup,
  });
  if (f5ArmchairMesh) {
    f5ArmchairMesh.userData = { interactionType: "seat", seatId: "f5-lobby-chair" };
    floor5PortalMeshes.push(f5ArmchairMesh);
  }

  // 4. Matte Black Round Side Table + Monochrome Ceramic Vessel
  f5Furniture.buildLuxuryCoffeeTable({
    x: 5.2,
    y: 0.1,
    z: -5.04,
    width: 0.56,
    depth: 0.56,
    height: 0.52,
    round: true,
    topMat: f5BlackMarbleMat,
    baseMat: f5BlackMat,
    woodMat: f5GraphiteMat,
    withDecor: false,
    parent: landingGroup,
  });
  const sideTableVase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.065, 0.095, 0.24, 14)),
    f5SlatePillowMat,
  );
  sideTableVase.position.set(5.2, 0.74, -5.04);
  landingGroup.add(sideTableVase);

  // 5. Minimalist Matte Black & Soft Silver Architectural Floor Lamp
  const floorLamp = new THREE.Group();
  floorLamp.position.set(5.48, 0.1, -1.62);
  const lampBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16)),
    f5BlackMat,
  );
  lampBase.position.y = 0.02;
  const lampPole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.02, 1.56, 10)),
    f5GraphiteMat,
  );
  lampPole.position.y = 0.8;
  const lampCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 10)),
    f5SilverMat,
  );
  lampCollar.position.y = 1.58;
  const lampShade = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 18, 1, true)),
    f5CharcoalUpholstery,
  );
  lampShade.position.y = 1.66;
  const lampDiffuser = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.13, 0.19, 0.18, 14)),
    mats.lampGlow,
  );
  lampDiffuser.position.y = 1.64;
  floorLamp.add(lampBase, lampPole, lampCollar, lampShade, lampDiffuser);
  landingGroup.add(floorLamp);

  // Seated pose calibration for Floor 05 Lobby Concierge Receptionist (zero clipping/floating)
  f5Receptionist.leftLegPivot.rotation.x = -1.48;
  f5Receptionist.rightLegPivot.rotation.x = -1.48;
  f5Receptionist.leftKneePivot.rotation.x = 1.46;
  f5Receptionist.rightKneePivot.rotation.x = 1.46;
  f5Receptionist.bodyPivot.position.y = f5Receptionist.seatedY;

  const updateFloor5Landing = (elapsed, dt, visitorPos, reducedMotion) => {
    animateAmbientHuman(f5Receptionist, elapsed, dt, visitorPos, reducedMotion, {
      greetRadius: 4.5,
    });
    if (f5Receptionist.greetWeight < 0.12) {
      f5Receptionist.leftArmPivot.rotation.x += (-0.42 - f5Receptionist.leftArmPivot.rotation.x) * Math.min(1, dt * 6);
      f5Receptionist.leftForearmPivot.rotation.x += (-0.72 - f5Receptionist.leftForearmPivot.rotation.x) * Math.min(1, dt * 6);
      f5Receptionist.rightArmPivot.rotation.x += (-0.42 - f5Receptionist.rightArmPivot.rotation.x) * Math.min(1, dt * 6);
      f5Receptionist.rightForearmPivot.rotation.x += (-0.72 - f5Receptionist.rightForearmPivot.rotation.x) * Math.min(1, dt * 6);
    }
  };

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

    // Floor 5 landing perimeter + luxury lounge colliders (active ONLY on Floor 5)
    collisionSystem.addBox(-6.6, -5.98, -6.7, 0.2, "upper-wall-left", "upperLanding");
    collisionSystem.addBox(5.98, 6.6, -6.7, 0.2, "upper-wall-right", "upperLanding");
    collisionSystem.addBox(-6.6, -1.28, -0.4, 0.35, "upper-rail-south-left", "upperLanding");
    collisionSystem.addBox(1.28, 6.6, -0.4, 0.35, "upper-rail-south-right", "upperLanding");
    collisionSystem.addFloor5DoorBox(-1.26, 1.26, -0.32, 0.08);
    collisionSystem.addBox(4.56, 5.54, -4.48, -2.08, "upper-lounge-sofa", "upperLanding");
    collisionSystem.addBox(2.72, 3.52, -3.98, -2.58, "upper-coffee-table", "upperLanding");
    collisionSystem.addBox(2.94, 3.82, -5.26, -4.38, "upper-armchair", "upperLanding");
    collisionSystem.addBox(4.82, 5.58, -5.42, -4.66, "upper-side-table", "upperLanding");
    collisionSystem.addBox(5.05, 5.88, -2.05, -1.2, "upper-floor-lamp", "upperLanding");
    collisionSystem.addBox(-4.56, -3.44, -5.06, -1.64, "upper-reception-desk", "upperLanding");
    collisionSystem.addBox(-5.58, -4.48, -3.9, -2.8, "upper-reception-chair", "upperLanding");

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

    collisionSystem.addCameraBox(-6.6, 6.6, 3.9, 4.25, -6.8, 0.2, "cam-fl5-ceiling", "upperLanding");
    collisionSystem.addCameraBox(-6.6, -6.12, 0, 4.1, -6.7, 0.2, "cam-fl5-wall-l", "upperLanding");
    collisionSystem.addCameraBox(6.12, 6.6, 0, 4.1, -6.7, 0.2, "cam-fl5-wall-r", "upperLanding");
    collisionSystem.addCameraBox(-6.6, -1.28, 0, 3.95, -0.32, 0.05, "cam-fl5-south-l", "upperLanding");
    collisionSystem.addCameraBox(1.28, 6.6, 0, 3.95, -0.32, 0.05, "cam-fl5-south-r", "upperLanding");
    collisionSystem.addFloor5DoorCameraBox(-1.35, 1.35, 0, 2.85, -0.28, 0.05);
    collisionSystem.addCameraBox(-1.45, 1.45, 2.8, 4.1, -0.32, 0.05, "cam-fl5-door-header", "upperLanding");
    collisionSystem.addCameraBox(-4.56, -3.44, 0, 1.25, -5.06, -1.64, "cam-f5-rec-desk", "upperLanding");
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
    updateFloor5Landing,
    interactiveMeshes,
    floor5PortalMeshes,
  };
}
