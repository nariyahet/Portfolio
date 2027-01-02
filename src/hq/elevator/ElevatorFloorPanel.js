import * as THREE from "three";
import { ELEVATOR_CONFIG, ELEVATOR_FLOORS } from "./elevatorConfig";
import {
  createLuxuryFurnitureFactory,
  createRoundedSlabGeometry,
} from "../../shared/furniture/createLuxuryFurniture";
import { createWarmOfficeMaterials } from "../../office/scene/createWarmOfficeMaterials";
import { createScreenTextureBank } from "../../office/scene/createScreenTextures";
import {
  animateAmbientHuman,
  createHumanRigFactory,
} from "../../shared/characters/createRealisticHuman";
import { buildLuxuryElevatorCabin } from "./buildLuxuryElevatorCabin";

/**
 * Abstract contemporary executive gallery artwork texture in Floor 05's warm luxury
 * palette: Deep Charcoal (#16171B), Espresso Walnut (#4A2E1B), Warm Ivory (#EAE0D0),
 * Champagne Gold (#C5A477), and Subtle Bronze (#8E6947).
 */
function createFloor5AbstractArtTexture(track) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 448;
  const c = canvas.getContext("2d");
  if (!c) return null;

  // Matte espresso-charcoal architectural canvas gradient
  const bg = c.createLinearGradient(0, 0, 768, 448);
  bg.addColorStop(0, "#1d1a18");
  bg.addColorStop(0.5, "#28221e");
  bg.addColorStop(1, "#161514");
  c.fillStyle = bg;
  c.fillRect(0, 0, 768, 448);

  // Subtle woven linen grain
  c.fillStyle = "rgba(234, 224, 208, 0.024)";
  for (let y = 0; y < 448; y += 6) {
    c.fillRect(0, y, 768, 1);
  }

  // Deep espresso walnut & warm ivory structural composition
  c.fillStyle = "#3f2b1d";
  c.fillRect(58, 46, 224, 356);

  c.fillStyle = "#161514";
  c.beginPath();
  c.arc(270, 240, 146, -Math.PI * 0.5, Math.PI * 0.5);
  c.closePath();
  c.fill();

  // Overlapping warm ivory monolith & arch relief
  c.fillStyle = "#ded2c1";
  c.beginPath();
  c.roundRect(298, 72, 168, 304, [84, 84, 0, 0]);
  c.fill();

  const orb = c.createRadialGradient(545, 190, 16, 545, 190, 145);
  orb.addColorStop(0, "#f2e5d2");
  orb.addColorStop(0.55, "#c5a477");
  orb.addColorStop(1, "rgba(197, 164, 119, 0.08)");
  c.fillStyle = orb;
  c.beginPath();
  c.arc(545, 190, 140, 0, Math.PI * 2);
  c.fill();

  // Champagne-gold architectural linework & geometric balance anchors
  c.strokeStyle = "#c5a477";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(48, 344);
  c.lineTo(712, 344);
  c.stroke();

  c.strokeStyle = "rgba(242, 229, 210, 0.55)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(382, 224, 132, Math.PI * 0.15, Math.PI * 1.35);
  c.stroke();

  // Brushed champagne sculptural accent bar & deep bronze block
  c.fillStyle = "#c5a477";
  c.fillRect(496, 128, 18, 228);

  c.fillStyle = "#5c3f2b";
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

    dCtx.fillStyle = "#171513";
    dCtx.fillRect(0, 0, 512, 160);
    dCtx.strokeStyle = "#c7af88";
    dCtx.lineWidth = 4;
    dCtx.strokeRect(8, 8, 496, 144);

    // Arrow + big numeric floor badge
    dCtx.fillStyle = "#f2e4cc";
    dCtx.textAlign = "left";
    dCtx.textBaseline = "middle";
    dCtx.font = "bold 62px Arial, sans-serif";
    const arrow = direction === "up" ? "▲ " : direction === "down" ? "▼ " : "";
    dCtx.fillText(`${arrow}${info.code}`, 28, 82);

    // Floor title & sub-status
    dCtx.font = "bold 24px Arial, sans-serif";
    dCtx.fillText(info.title.toUpperCase(), 196, 60, 290);
    dCtx.fillStyle = "#c7af88";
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
  // 3. SHARED LUXURY ELEVATOR CABIN INTERIOR, SLIDING DOORS & COP
  // ========================
  const cabinGroup = new THREE.Group();
  const f1Pose = ELEVATOR_CONFIG.floor1Pose;
  cabinGroup.position.set(f1Pose.origin.x, f1Pose.origin.y, f1Pose.origin.z);
  cabinGroup.rotation.y = f1Pose.rotY;
  scene.add(cabinGroup);

  const {
    upperPortalWingsGroup,
    leftDoor,
    rightDoor,
    cabinLight,
    cabinLedBar1,
    cabinLedBar2,
    cabinBtnMeshes,
    updatePanelHighlight,
  } = buildLuxuryElevatorCabin({
    cabinGroup,
    mats,
    track,
    quality,
    displayMat,
    interactiveMeshes,
  });

  const portalZ = ELEVATOR_CONFIG.portalZ; // -6.55

  // ========================
  // 4. FLOOR 5 MAIN PORTFOLIO OFFICE LUXURY LOBBY & TRANSPARENT ENTRANCE
  // Unified Warm Luxury Palette matching Main Portfolio Office:
  // Matte Black (#16171B), Espresso Walnut (#3D281C / #5D3E2A),
  // Warm Ivory (#EAE0D0), Champagne Gold (#C5A477), Subtle Bronze (#6E523A)
  // Shown when activeFloor === 5; looks straight into live 7-Zone Office
  // ========================
  const landingGroup = new THREE.Group();
  landingGroup.visible = false;
  scene.add(landingGroup);

  const f5Furniture = createLuxuryFurnitureFactory(quality, track);
  const f5WarmMats = createWarmOfficeMaterials(track, f5Furniture);
  const f5Screens = createScreenTextureBank(track);
  const f5BlackMat = f5Furniture.makeMetalMat(0x16171b, 0.4, 0.72);
  const f5WalnutBodyMat = f5WarmMats.walnut;
  const f5DarkWalnutMat = f5WarmMats.darkOak;
  const f5BronzeMat = f5WarmMats.bronzeFrame;
  const f5ChampagneMat = f5WarmMats.champagneGold;
  const f5IvoryWallMat = f5WarmMats.ivoryWall;
  const f5CreamCeilingMat = f5WarmMats.creamCeiling;
  const f5CreamMarbleMat = f5Furniture.makeMarbleMat(0xf0e7db, 0xcab9a3, 0.18);
  const f5DarkMarbleMat = f5Furniture.makeMarbleMat(0x211c19, 0x4b3b2f, 0.22);
  const f5RugMat = f5WarmMats.wovenRug;
  const f5RunnerMat = f5WarmMats.walkwayCarpet;
  const f5GlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4eee6,
      roughness: 0.05,
      metalness: 0.12,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const f5FloorMat = f5WarmMats.floorTile;
  const f5NicheMat = track(
    new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.62, metalness: 0.14 }),
  );
  const f5CeramicBronzeMat = f5Furniture.makeMetalMat(0x8e6947, 0.36, 0.48);
  const f5LinenShadeMat = f5Furniture.makeFabricMat(0xf3ece1, 0xd8cbb8, 0.86);

  const addLandingBox = (w, h, d, x, y, z, mat, cast = false) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows);
    landingGroup.add(mesh);
    return mesh;
  };

  // Floor 05 Warm Travertine Deck + Espresso & Champagne Threshold (flush up to z = -0.15)
  addLandingBox(12.6, 0.08, 6.4, 0, 0.06, -3.35, f5FloorMat);
  addLandingBox(12.6, 0.02, 0.24, 0, 0.095, -0.15, f5BlackMat);

  // Tailored Warm Charcoal Corridor Runner bordered in Champagne Gold (Elevator -6.2 -> Glass Entrance -0.3)
  addLandingBox(2.46, 0.018, 5.7, 0, 0.109, -3.2, f5RunnerMat);
  addLandingBox(0.06, 0.02, 5.7, -1.26, 0.11, -3.2, f5ChampagneMat);
  addLandingBox(0.06, 0.02, 5.7, 1.26, 0.11, -3.2, f5ChampagneMat);

  // East Wing Luxury Lounge Woven Sand-Ivory Area Rug framed in Dark Espresso Walnut
  addLandingBox(4.1, 0.014, 4.35, 4.18, 0.106, -3.38, f5DarkWalnutMat);
  addLandingBox(3.92, 0.022, 4.18, 4.18, 0.112, -3.38, f5RugMat);

  // Side Warm Ivory Plaster Walls + Matte Black Plinth Baseboards
  addLandingBox(0.32, 3.96, 6.4, -6.35, 2.02, -3.35, f5IvoryWallMat);
  addLandingBox(0.32, 3.96, 6.4, 6.35, 2.02, -3.35, f5IvoryWallMat);
  addLandingBox(12.6, 0.14, 0.1, -0.0, 0.17, -6.48, f5BlackMat);
  addLandingBox(0.1, 0.14, 6.35, -6.16, 0.17, -3.35, f5BlackMat);
  addLandingBox(0.1, 0.14, 6.35, 6.16, 0.17, -3.35, f5BlackMat);

  // Architectural Vertical Walnut Fluted Slats + Espresso Backing Panel behind West Reception (-X)
  for (let i = 0; i < 6; i += 1) {
    addLandingBox(0.07, 3.65, 0.12, -6.16, 2.0, -6.05 + i * 0.24, f5DarkWalnutMat);
    addLandingBox(0.07, 3.65, 0.12, -6.16, 2.0, -1.7 + i * 0.24, f5DarkWalnutMat);
  }
  addLandingBox(0.06, 3.3, 2.95, -6.17, 2.0, -3.35, f5WalnutBodyMat);
  addLandingBox(0.08, 3.3, 0.05, -6.15, 2.0, -4.83, f5ChampagneMat);
  addLandingBox(0.08, 3.3, 0.05, -6.15, 2.0, -1.87, f5ChampagneMat);

  // East Wall (+X) Walnut Feature Panel behind Sofa framed in Champagne Gold + Walnut Fluted Bays
  addLandingBox(0.06, 3.45, 3.35, 6.17, 2.0, -3.28, f5WalnutBodyMat);
  addLandingBox(0.08, 3.45, 0.05, 6.15, 2.0, -4.96, f5ChampagneMat);
  addLandingBox(0.08, 3.45, 0.05, 6.15, 2.0, -1.6, f5ChampagneMat);
  for (let i = 0; i < 5; i += 1) {
    addLandingBox(0.07, 3.65, 0.12, 6.16, 2.0, -6.08 + i * 0.22, f5DarkWalnutMat);
    addLandingBox(0.07, 3.65, 0.12, 6.16, 2.0, -1.42 + i * 0.22, f5DarkWalnutMat);
  }

  // Split South Crystal-Clear Glass Partition Wings (z = -0.15) revealing the live 7-Zone Office
  [-3.82, 3.82].forEach((wingX) => {
    addLandingBox(4.95, 0.4, 0.22, wingX, 0.3, -0.15, f5DarkWalnutMat);
    addLandingBox(4.95, 0.06, 0.26, wingX, 0.53, -0.15, f5BronzeMat);
    const wingGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.95, 2.92, 0.06)),
      f5GlassMat,
    );
    wingGlass.position.set(wingX, 2.02, -0.15);
    wingGlass.renderOrder = 2;
    landingGroup.add(wingGlass);
    // Clean upper transom rail & warm ivory fascia at y = 3.50..4.04
    addLandingBox(4.95, 0.14, 0.24, wingX, 3.54, -0.15, f5BronzeMat);
    addLandingBox(4.95, 0.44, 0.24, wingX, 3.82, -0.15, f5IvoryWallMat);
  });

  // Slender Warm Bronze Architectural Glass Mullions along South Glass Facade
  [-6.16, -4.62, -2.96, 2.96, 4.62, 6.16].forEach((mx) => {
    addLandingBox(0.08, 3.05, 0.14, mx, 2.02, -0.15, f5BronzeMat);
  });

  // Espresso & Warm Bronze Office Entrance Doorway Frame + Overhead Pocket Track (z = -0.15 .. -0.24)
  addLandingBox(0.18, 2.78, 0.24, -1.31, 1.46, -0.15, f5BronzeMat);
  addLandingBox(0.18, 2.78, 0.24, 1.31, 1.46, -0.15, f5BronzeMat);
  addLandingBox(2.8, 0.1, 0.28, 0, 2.8, -0.15, f5ChampagneMat);
  addLandingBox(2.84, 1.2, 0.24, 0, 3.45, -0.15, f5IvoryWallMat);
  addLandingBox(5.1, 0.075, 0.12, 0, 2.76, -0.24, f5BronzeMat);

  // Coffered Warm Cream Ceiling + Recessed Lights + Suspended Matte Black & Champagne Linear Pendants
  addLandingBox(12.8, 0.12, 6.5, 0, 4.02, -3.35, f5CreamCeilingMat);
  addLandingBox(4.6, 0.05, 0.24, 0, 3.94, -4.4, mats.ceilingLight);
  addLandingBox(3.4, 0.05, 0.22, 0, 3.94, -1.55, mats.ceilingLight);

  // Suspended Minimalist Matte Black & Champagne-Gold Linear Pendant over East Lounge Seating
  addLandingBox(0.2, 0.06, 2.5, 4.18, 3.52, -3.3, f5BlackMat);
  addLandingBox(0.12, 0.025, 2.38, 4.18, 3.485, -3.3, mats.ceilingLight);
  addLandingBox(0.025, 0.48, 0.025, 4.18, 3.78, -4.3, f5ChampagneMat);
  addLandingBox(0.025, 0.48, 0.025, 4.18, 3.78, -2.3, f5ChampagneMat);

  // Balanced Warm Interior Illumination matching Main Portfolio Office
  const f5CenterLight = new THREE.PointLight(
    0xfff3e2,
    quality.tier === "low" ? 18 : 16,
    13,
    1.35,
  );
  f5CenterLight.position.set(0, 3.28, -2.4);
  landingGroup.add(f5CenterLight);

  if (quality.tier !== "low") {
    const f5LoungeLight = new THREE.PointLight(0xffedd4, 15, 11, 1.35);
    f5LoungeLight.position.set(3.85, 3.12, -3.35);
    const f5ArtLight = new THREE.PointLight(0xfff1dc, 11, 8, 1.45);
    f5ArtLight.position.set(-4.35, 3.05, -3.35);
    landingGroup.add(f5LoungeLight, f5ArtLight);
  }

  // Floor 5 Overhead Office Portal Sign (Matte Black + Warm Ivory + Champagne Gold) + Glass Sliding Doors
  const floor5PortalMeshes = [];
  const portalHeaderTex = ctx.createSignTexture(
    "MAIN PORTFOLIO OFFICE",
    "ENTER 7-ZONE 3D CAMPUS · FLOOR 05",
    "#15161a",
    "#f3ece1",
    "#c5a477",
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
    dGroup.position.set(initX, 0.08, -0.24);
    const glassLeaf = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 2.68, 0.05)),
      f5GlassMat,
    );
    glassLeaf.position.y = 1.38;
    glassLeaf.renderOrder = 3;

    // Warm Bronze perimeter door stiles & Champagne Gold pull bars (matches Main Office glass doors)
    const outerStile = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.055, 2.7, 0.075)),
      f5BronzeMat,
    );
    outerStile.position.set(initX < 0 ? -0.565 : 0.565, 1.39, 0);

    const kickPlate = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.09, 0.075)),
      f5BronzeMat,
    );
    kickPlate.position.y = 0.045;

    const topRail = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.18, 0.07, 0.075)),
      f5BronzeMat,
    );
    topRail.position.y = 2.72;

    const handleBar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 10)),
      f5ChampagneMat,
    );
    handleBar.position.set(initX < 0 ? 0.45 : -0.45, 1.18, -0.045);

    const handleBarInt = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 10)),
      f5ChampagneMat,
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
  // EAST WALL (+X): FRAMED EXECUTIVE GALLERY ARTWORK ABOVE SOFA
  // ========================
  const artGroup = new THREE.Group();
  artGroup.position.set(6.13, 2.22, -3.28);
  artGroup.rotation.y = -Math.PI / 2;
  landingGroup.add(artGroup);

  const outerFrame = new THREE.Mesh(
    track(createRoundedSlabGeometry(2.58, 1.54, 0.08, 0.04, 0.012, 3, 1)),
    f5DarkWalnutMat,
  );
  outerFrame.rotation.x = Math.PI / 2;
  outerFrame.castShadow = Boolean(quality.shadows);
  artGroup.add(outerFrame);

  const innerBezel = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.42, 1.38, 0.05)),
    f5ChampagneMat,
  );
  innerBezel.position.z = 0.022;
  artGroup.add(innerBezel);

  const artTex = createFloor5AbstractArtTexture(track);
  if (artTex) {
    const artCanvasMat = track(
      new THREE.MeshStandardMaterial({
        map: artTex,
        roughness: 0.54,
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

  // Gallery Picture Light Fixture centered above the framed abstract artwork
  const picBarStem = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.1, 0.06, 0.24)),
    f5BlackMat,
  );
  picBarStem.position.set(0, 0.89, 0.12);
  const picBarTube = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.14, 0.045, 0.08)),
    f5ChampagneMat,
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
    "#15161a",
    "#f3ece1",
    "#c5a477",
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

  // Architectural Espresso Walnut & Cream Marble Reception Counter (rotY = +PI/2 facing +X walkway)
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
  const recBodyMesh = new THREE.Mesh(recBodyGeo, f5WalnutBodyMat);
  recBodyMesh.position.y = 0.44;
  recBodyMesh.castShadow = Boolean(quality.shadows);
  recBodyMesh.receiveShadow = Boolean(quality.shadows);
  const recTrimMesh = new THREE.Mesh(recTrimGeo, f5ChampagneMat);
  recTrimMesh.position.y = 0.84;
  const recTopMesh = new THREE.Mesh(recTopGeo, f5CreamMarbleMat);
  recTopMesh.position.y = 0.89;
  recTopMesh.castShadow = Boolean(quality.shadows);
  recTopMesh.receiveShadow = Boolean(quality.shadows);
  f5RecGroup.add(recBaseMesh, recBodyMesh, recTrimMesh, recTopMesh);

  // Architectural Rounded Arch Niche Reliefs framed in Champagne Gold on Counter Front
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
    const nicheTrim = new THREE.Mesh(f5ArchTrimGeo, f5ChampagneMat);
    nicheTrim.position.set(nx, 0.5, recD * 0.5 + 0.012);
    f5RecGroup.add(nicheBack, nicheCrown, nicheTrim);
  });

  // Front Desk Matte-Black & Champagne-Gold Engraving Plaque
  const f5DeskSignTex = ctx.createSignTexture(
    "RECEPTION",
    "HETNARIYA.DEV · FLOOR 05",
    "#15161a",
    "#f3ece1",
    "#c5a477",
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

  // Complete Executive Reception Workstation Setup:
  // - Off-center Monitor w/ active Visitor Check-In Dark UI (keeps Receptionist sightline 100% open)
  // - Centered Dark Leather Desk Pad + Slim Wireless Keyboard & Sculpted Mouse facing Receptionist
  // - Articulated Open Laptop w/ Analytics UI + Notebook & Brass Pen Cup
  const recBlotter = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.84, 0.012, 0.44)),
    f5BlackMat,
  );
  recBlotter.position.set(0.08, 0.931, -0.06);

  const recKbdChassis = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.38, 0.012, 0.13)),
    f5ChampagneMat,
  );
  recKbdChassis.position.set(0.08, 0.942, -0.1);
  const recKbdKeys = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.35, 0.006, 0.105)),
    f5NicheMat,
  );
  recKbdKeys.position.set(0.08, 0.949, -0.1);

  const recMouseBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.06, 0.014, 0.098)),
    f5BlackMat,
  );
  recMouseBase.position.set(-0.22, 0.943, -0.1);
  const recMouseWheel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.012, 0.006, 0.022)),
    f5ChampagneMat,
  );
  recMouseWheel.position.set(-0.22, 0.951, -0.075);

  const recMonGroup = new THREE.Group();
  recMonGroup.position.set(-0.84, 0.925, 0.08);
  recMonGroup.rotation.y = -0.34;
  const recMonBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.014, 0.15)),
    f5ChampagneMat,
  );
  recMonBase.position.set(0, 0.007, 0);
  const recMonStem = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.05, 0.17, 0.036)),
    f5BronzeMat,
  );
  recMonStem.position.set(0, 0.095, 0.02);
  const recMonPanel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.68, 0.37, 0.026)),
    f5BlackMat,
  );
  recMonPanel.position.set(0, 0.255, 0);
  const recMonScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.63, 0.33)),
    f5Screens.receptionMat,
  );
  recMonScreen.position.set(0, 0.255, -0.015);
  recMonScreen.rotation.y = Math.PI;
  const recMonRearBadge = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 14)),
    f5ChampagneMat,
  );
  recMonRearBadge.rotation.x = Math.PI / 2;
  recMonRearBadge.position.set(0, 0.27, 0.015);
  recMonGroup.add(recMonBase, recMonStem, recMonPanel, recMonScreen, recMonRearBadge);

  // Articulated Open Laptop on North Wing of Reception Desk facing Receptionist
  const recLapGroup = new THREE.Group();
  recLapGroup.position.set(0.7, 0.925, 0.02);
  recLapGroup.rotation.y = Math.PI + 0.34;
  const recLapBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.34, 0.014, 0.23)),
    f5ChampagneMat,
  );
  recLapBase.position.y = 0.007;
  const recLapKeys = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.004, 0.11)),
    f5BlackMat,
  );
  recLapKeys.position.set(0, 0.015, 0.02);
  const recLapHinge = new THREE.Group();
  recLapHinge.position.set(0, 0.014, -0.105);
  recLapHinge.rotation.x = -0.26;
  const recLapLid = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.34, 0.21, 0.012)),
    f5BronzeMat,
  );
  recLapLid.position.set(0, 0.105, 0);
  const recLapScr = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.3, 0.18)),
    f5Screens.devScreenMats[5],
  );
  recLapScr.position.set(0, 0.105, 0.007);
  recLapHinge.add(recLapLid, recLapScr);
  recLapGroup.add(recLapBase, recLapKeys, recLapHinge);

  // Subtle Executive Desk Organizer: Champagne Pen Cup & Cream Notebook
  const recPenCup = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.038, 0.034, 0.095, 12)),
    f5ChampagneMat,
  );
  recPenCup.position.set(1.12, 0.973, 0.06);
  const recNotebook = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.2, 0.016, 0.26)),
    f5LinenShadeMat,
  );
  recNotebook.position.set(1.08, 0.933, -0.16);

  f5RecGroup.add(
    recBlotter,
    recKbdChassis,
    recKbdKeys,
    recMouseBase,
    recMouseWheel,
    recMonGroup,
    recLapGroup,
    recPenCup,
    recNotebook,
  );

  [recBodyMesh, recTopMesh, recMonPanel, recMonScreen, recLapLid, recLapScr].forEach((m) => {
    m.userData = { interactionType: "reception" };
    floor5PortalMeshes.push(m);
  });

  // Suspended Matte Black & Champagne-Gold Linear Pendant above Floor 05 Reception Counter
  addLandingBox(0.2, 0.055, 2.35, -4.02, 3.38, -3.35, f5BlackMat);
  addLandingBox(0.12, 0.024, 2.24, -4.02, 3.345, -3.35, mats.ceilingLight);
  addLandingBox(0.025, 0.62, 0.025, -4.02, 3.7, -4.25, f5ChampagneMat);
  addLandingBox(0.025, 0.62, 0.025, -4.02, 3.7, -2.45, f5ChampagneMat);

  // Shared Walnut & Warm Cream Executive Chair behind Reception Counter (matches Main Office family)
  f5Furniture.buildWalnutCreamChair({
    x: -4.98,
    y: 0.1,
    z: -3.35,
    rotY: Math.PI / 2,
    highBack: false,
    parent: landingGroup,
  });

  // Articulated Floor 05 Concierge Receptionist (Unique appearance from Floor 01 & Office)
  const f5HumanFactory = createHumanRigFactory(quality, track);
  const f5Receptionist = f5HumanFactory.createHuman({
    x: -4.94,
    y: 0.1,
    z: -3.35,
    rotY: Math.PI / 2,
    gender: "female",
    heightScale: 0.97,
    jawWidth: 0.93,
    faceTone: 0xe6be9e,
    lipColor: 0xc26e63,
    hairColor: 0x221a16,
    eyeColor: 0x352820,
    hairStyle: "classicBun",
    hasBlazer: true,
    hasBadge: true,
    shirtMat: f5HumanFactory.makeMat(0x23262e, { roughness: 0.74, cloth: true }),
    pantsMat: f5HumanFactory.makeMat(0x181a20, { roughness: 0.78, cloth: true }),
    beltTone: "dark",
    seated: true,
    standingY: 0.8,
    seatedY: 0.545,
    idlePhase: 1.4,
    interactionType: "reception",
    role: "receptionist",
  });
  f5Receptionist.floorY = 0.1;
  landingGroup.add(f5Receptionist.root);
  f5Receptionist.interactiveParts.forEach((m) => {
    m.userData = { interactionType: "reception" };
    floor5PortalMeshes.push(m);
  });

  // ========================
  // EAST WING (+X): UNIFIED MAIN OFFICE LUXURY LOUNGE FURNITURE
  // 3-Seater Executive Sofa + Symmetrical One-Seater Luxury Sofas (zero office chairs in lounge)
  // ========================
  // 1. Sculpted 3-Seater Executive Sofa facing center walkway
  const { primaryMesh: f5SofaMesh } = f5Furniture.buildLuxuryExecutiveSofa({
    x: 5.05,
    y: 0.1,
    z: -3.28,
    rotY: -Math.PI / 2,
    seatWidth: 2.38,
    seatDepth: 0.88,
    parent: landingGroup,
  });
  if (f5SofaMesh) {
    f5SofaMesh.userData = { interactionType: "seat", seatId: "f5-lobby-sofa" };
    floor5PortalMeshes.push(f5SofaMesh);
  }

  // 2. Warm Cream Ivory Marble & Espresso Walnut Coffee Table
  f5Furniture.buildLuxuryCoffeeTable({
    x: 3.12,
    y: 0.1,
    z: -3.28,
    rotY: Math.PI / 2,
    width: 1.38,
    depth: 0.8,
    height: 0.38,
    topMat: f5CreamMarbleMat,
    baseMat: f5BlackMat,
    woodMat: f5WalnutBodyMat,
    accentMat: f5ChampagneMat,
    withDecor: true,
    parent: landingGroup,
  });

  // 3. Symmetrical Luxury One-Seater Sofas Flanking Both Sides of the Lounge Seating Grouping
  const { primaryMesh: f5OneSeaterNorth } = f5Furniture.buildLuxuryExecutiveSofa({
    x: 3.55,
    y: 0.1,
    z: -5.08,
    rotY: -0.18,
    seatWidth: 1.06,
    seatDepth: 0.88,
    oneSeater: true,
    parent: landingGroup,
  });
  if (f5OneSeaterNorth) {
    f5OneSeaterNorth.userData = { interactionType: "seat", seatId: "f5-lobby-chair" };
    floor5PortalMeshes.push(f5OneSeaterNorth);
  }

  const { primaryMesh: f5OneSeaterSouth } = f5Furniture.buildLuxuryExecutiveSofa({
    x: 3.55,
    y: 0.1,
    z: -1.48,
    rotY: Math.PI + 0.18,
    seatWidth: 1.06,
    seatDepth: 0.88,
    oneSeater: true,
    parent: landingGroup,
  });
  if (f5OneSeaterSouth) {
    f5OneSeaterSouth.userData = { interactionType: "seat", seatId: "f5-lobby-chair-s" };
    floor5PortalMeshes.push(f5OneSeaterSouth);
  }

  // 4. Espresso & Cream Marble Round Side Table + Architectural Design Books & Brass Sphere
  f5Furniture.buildLuxuryCoffeeTable({
    x: 5.2,
    y: 0.1,
    z: -5.04,
    width: 0.56,
    depth: 0.56,
    height: 0.52,
    round: true,
    topMat: f5CreamMarbleMat,
    baseMat: f5BlackMat,
    woodMat: f5WalnutBodyMat,
    accentMat: f5ChampagneMat,
    withDecor: false,
    parent: landingGroup,
  });
  const bookBottom = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.032, 0.18)),
    f5DarkWalnutMat,
  );
  bookBottom.position.set(5.2, 0.638, -5.04);
  bookBottom.rotation.y = 0.22;
  const bookTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.2, 0.026, 0.15)),
    f5LinenShadeMat,
  );
  bookTop.position.set(5.2, 0.667, -5.04);
  bookTop.rotation.y = -0.14;
  const decoSphere = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.052, 14, 12)),
    f5ChampagneMat,
  );
  decoSphere.position.set(5.21, 0.728, -5.03);
  landingGroup.add(bookBottom, bookTop, decoSphere);

  // 5. Minimalist Dark Marble, Bronze & Champagne-Gold Architectural Floor Lamp
  const floorLamp = new THREE.Group();
  floorLamp.position.set(5.48, 0.1, -1.62);
  const lampBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16)),
    f5DarkMarbleMat,
  );
  lampBase.position.y = 0.02;
  const lampPole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.02, 1.56, 10)),
    f5BronzeMat,
  );
  lampPole.position.y = 0.8;
  const lampCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 10)),
    f5ChampagneMat,
  );
  lampCollar.position.y = 1.58;
  const lampShade = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 18, 1, true)),
    f5LinenShadeMat,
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

  const updateFloor5Landing = (elapsed, dt, visitorPos, reducedMotion, options = {}) => {
    if (!options?.externalReceptionistControl) {
      f5Receptionist.root.position.y = f5Receptionist.floorY ?? 0.1;
      animateAmbientHuman(f5Receptionist, elapsed, dt, visitorPos, reducedMotion, {
        greetRadius: 4.5,
      });
      if (f5Receptionist.greetWeight < 0.12) {
        f5Receptionist.leftArmPivot.rotation.x += (-0.42 - f5Receptionist.leftArmPivot.rotation.x) * Math.min(1, dt * 6);
        f5Receptionist.leftForearmPivot.rotation.x += (-0.72 - f5Receptionist.leftForearmPivot.rotation.x) * Math.min(1, dt * 6);
        f5Receptionist.rightArmPivot.rotation.x += (-0.42 - f5Receptionist.rightArmPivot.rotation.x) * Math.min(1, dt * 6);
        f5Receptionist.rightForearmPivot.rotation.x += (-0.72 - f5Receptionist.rightForearmPivot.rotation.x) * Math.min(1, dt * 6);
      }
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
    collisionSystem.addBox(2.96, 4.14, -5.56, -4.6, "upper-armchair", "upperLanding");
    collisionSystem.addBox(2.96, 4.14, -1.96, -1.0, "upper-armchair-s", "upperLanding");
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

  const syncFloorDisplay = (floorNumber, direction = "", statusText = "", targetFloor = null, isMoving = false) => {
    updateFloorDisplay(floorNumber, direction, statusText);
    updatePanelHighlight?.(floorNumber, targetFloor, isMoving);
  };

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
    updateFloorDisplay: syncFloorDisplay,
    updatePanelHighlight,
    updateLandingPlacard,
    f5Receptionist,
    updateFloor5Landing,
    interactiveMeshes,
    floor5PortalMeshes,
  };
}
