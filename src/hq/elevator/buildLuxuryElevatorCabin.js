import * as THREE from "three";
import { ELEVATOR_CONFIG } from "./elevatorConfig";
import {
  createLuxuryFurnitureFactory,
  createRoundedSlabGeometry,
} from "../../shared/furniture/createLuxuryFurniture";

function createBrushedChampagneTexture(track, baseHex = "#c7b089") {
  if (typeof document === "undefined") return { map: null, bumpMap: null };
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const c = canvas.getContext("2d");

  const bump = document.createElement("canvas");
  bump.width = 128;
  bump.height = 128;
  const b = bump.getContext("2d");
  if (!c || !b) return { map: null, bumpMap: null };

  c.fillStyle = baseHex;
  c.fillRect(0, 0, 128, 128);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 128, 128);

  // Fine vertical architectural brushed-metal grain
  for (let x = 0; x < 128; x += 2) {
    c.fillStyle = x % 4 === 0 ? "rgba(255,255,255,0.045)" : "rgba(40,28,14,0.045)";
    c.fillRect(x, 0, 1, 128);
    b.fillStyle = x % 4 === 0 ? "#8a8a8a" : "#767676";
    b.fillRect(x, 0, 1, 128);
  }

  const map = track(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.needsUpdate = true;

  const bumpMap = track(new THREE.CanvasTexture(bump));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createLuxuryMirrorTexture(track) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const c = canvas.getContext("2d");
  if (!c) return null;

  // Warm interior reflected champagne-bronze glass depth (lightweight, zero render-target cost)
  const bg = c.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, "#756144");
  bg.addColorStop(0.45, "#a68e67");
  bg.addColorStop(0.75, "#5d4c34");
  bg.addColorStop(1, "#3b2e1e");
  c.fillStyle = bg;
  c.fillRect(0, 0, 256, 256);

  // Soft reflected ceiling warm glow highlight near top edge
  const glow = c.createRadialGradient(128, 38, 8, 128, 56, 120);
  glow.addColorStop(0, "rgba(255, 240, 212, 0.55)");
  glow.addColorStop(0.6, "rgba(232, 204, 158, 0.18)");
  glow.addColorStop(1, "rgba(180, 148, 100, 0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, 256, 256);

  // Subtle architectural glass sheen diagonal streak
  c.save();
  c.translate(128, 128);
  c.rotate(-Math.PI / 5);
  const streak = c.createLinearGradient(-45, 0, 45, 0);
  streak.addColorStop(0, "rgba(255,255,255,0)");
  streak.addColorStop(0.5, "rgba(255,248,232,0.16)");
  streak.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = streak;
  c.fillRect(-45, -180, 90, 360);
  c.restore();

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBeigeMarbleFloorTexture(track) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.fillStyle = "#d9c8ae";
  c.fillRect(0, 0, 512, 512);

  // Soft natural warm stone mottling
  for (let i = 0; i < 14; i += 1) {
    const gx = (i * 97) % 512;
    const gy = (i * 151) % 512;
    const r = 70 + (i % 4) * 35;
    const grad = c.createRadialGradient(gx, gy, 8, gx, gy, r);
    grad.addColorStop(0, i % 2 === 0 ? "rgba(232, 220, 200, 0.32)" : "rgba(182, 160, 128, 0.22)");
    grad.addColorStop(1, "rgba(217, 200, 174, 0)");
    c.fillStyle = grad;
    c.fillRect(0, 0, 512, 512);
  }

  // Organic delicate beige/taupe travertine veins
  c.strokeStyle = "rgba(154, 132, 102, 0.24)";
  c.lineWidth = 1.6;
  for (let v = 0; v < 7; v += 1) {
    c.beginPath();
    c.moveTo(0, 48 + v * 68);
    c.bezierCurveTo(170, 28 + v * 72, 330, 82 + v * 60, 512, 54 + v * 66);
    c.stroke();
  }

  // Clean large-format architectural tile grout seams
  c.strokeStyle = "rgba(138, 118, 92, 0.36)";
  c.lineWidth = 2;
  [170, 342].forEach((pos) => {
    c.beginPath();
    c.moveTo(pos, 0);
    c.lineTo(pos, 512);
    c.stroke();
    c.beginPath();
    c.moveTo(0, pos);
    c.lineTo(512, pos);
    c.stroke();
  });

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCopButtonTexture(track, floorNum) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.fillStyle = "#1c1916";
  c.fillRect(0, 0, 64, 64);

  c.strokeStyle = "#d9c29c";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(32, 32, 27, 0, Math.PI * 2);
  c.stroke();

  c.fillStyle = "#f4e6cf";
  c.font = "bold 26px Arial, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(String(floorNum).padStart(2, "0"), 32, 33);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCopFaceplateTexture(track) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 768;
  const c = canvas.getContext("2d");
  if (!c) return null;

  // Anodized dark bronze-black background
  c.fillStyle = "#161515";
  c.fillRect(0, 0, 256, 768);

  c.strokeStyle = "#b8965e";
  c.lineWidth = 4;
  c.strokeRect(8, 8, 240, 752);

  // Subtle floor number labels beside tactile buttons (5 rows x 2 cols from bottom 01 up to 10)
  // Layout mirrors cabinBtnMeshes positions
  c.fillStyle = "#d9c29c";
  c.font = "bold 20px Arial, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let b = 0; b < 10; b += 1) {
    const col = b % 2;
    const row = Math.floor(b / 2); // 0 bottom .. 4 top
    const px = col === 0 ? 78 : 178;
    const py = 548 - row * 72;
    c.strokeStyle = "rgba(217, 194, 156, 0.48)";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(px, py, 22, 0, Math.PI * 2);
    c.stroke();
    c.fillText(String(b + 1).padStart(2, "0"), px, py + 1);
  }

  // Bottom illuminated tactile rings matching reference COP (Green Door + Warm Orange Call/Emergency)
  c.strokeStyle = "#4ade80";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(78, 668, 22, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = "#4ade80";
  c.font = "bold 16px Arial, sans-serif";
  c.fillText("◀▶", 78, 668);

  c.strokeStyle = "#fb923c";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(178, 668, 22, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = "#fb923c";
  c.fillText("🔔", 178, 669);

  // Subtle divider line above utility controls
  c.fillStyle = "rgba(184, 150, 94, 0.35)";
  c.fillRect(36, 614, 184, 2);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the Luxury Champagne-Gold, Warm Bronze, Walnut & Beige Marble Elevator Cabin
 * (Ref Image architectural styling), preserving every doorway, button, light, and
 * animation handle expected by ElevatorController.
 */
export function buildLuxuryElevatorCabin({
  cabinGroup,
  mats,
  track,
  quality,
  displayMat,
  interactiveMeshes,
}) {
  const portalZ = ELEVATOR_CONFIG.portalZ; // -6.55
  const furniture = createLuxuryFurnitureFactory(quality, track);

  // ========================
  // 1. LUXURY PBR MATERIALS (Champagne-Gold, Warm Bronze, Walnut, Beige Stone, Ivory)
  // ========================
  const { map: champMap, bumpMap: champBump } = createBrushedChampagneTexture(track, "#c7af88");
  const champagneWallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcfb993,
      map: champMap,
      bumpMap: champBump,
      bumpScale: 0.004,
      roughness: 0.42,
      metalness: 0.62,
    }),
  );

  const champagneDoorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbb48c,
      map: champMap,
      bumpMap: champBump,
      bumpScale: 0.003,
      roughness: 0.36,
      metalness: 0.72,
    }),
  );

  const satinBrassMat = furniture.makeMetalMat(0xb8965e, 0.32, 0.82);
  const warmBronzeMat = furniture.makeMetalMat(0x6e5034, 0.38, 0.74);
  const shadowSeamMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b2c1d, roughness: 0.56, metalness: 0.45 }),
  );
  const walnutAccentMat = furniture.makeWoodMat(0x4b2f1c, 0x2c190d, 0.44);
  const ivoryCeilingMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1e8da, roughness: 0.72, metalness: 0.04 }),
  );

  const stoneTex = createBeigeMarbleFloorTexture(track);
  const beigeMarbleFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe3d4be,
      map: stoneTex,
      roughness: 0.36,
      metalness: 0.06,
    }),
  );

  const warmCoveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: 0xffcd85,
      emissiveIntensity: 1.45,
      roughness: 0.3,
    }),
  );

  const mirrorTex = createLuxuryMirrorTexture(track);
  const mirrorGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe8d9be,
      map: mirrorTex,
      roughness: 0.14,
      metalness: 0.88,
    }),
  );

  const copBodyMat = furniture.makeMetalMat(0x161515, 0.3, 0.58);
  const copFaceTex = createCopFaceplateTexture(track);
  const copFaceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: copFaceTex,
      roughness: 0.34,
      metalness: 0.35,
    }),
  );
  const btnCapMat = furniture.makeMetalMat(0x2d2822, 0.28, 0.8);

  const addBox = (w, h, d, x, y, z, mat, parent = cabinGroup) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  // ========================
  // 2. UPPER-FLOOR PORTAL FLANKING WALLS & CHAMPAGNE DOOR JAMBS / SLIDING DOORS
  // ========================
  const upperPortalWingsGroup = new THREE.Group();
  upperPortalWingsGroup.visible = false;
  cabinGroup.add(upperPortalWingsGroup);

  addBox(5.1, 3.9, 0.46, -3.9, 2.02, portalZ - 0.12, mats.graphiteMatte, upperPortalWingsGroup);
  addBox(5.1, 3.9, 0.46, 3.9, 2.02, portalZ - 0.12, mats.graphiteMatte, upperPortalWingsGroup);
  addBox(3.1, 1.32, 0.48, 0, 3.31, portalZ - 0.12, mats.graphiteMatte, upperPortalWingsGroup);

  // Warm Satin Brass & Bronze Portal Architrave Frame
  addBox(0.18, 2.7, 0.24, -1.26, 1.43, portalZ + 0.04, satinBrassMat);
  addBox(0.18, 2.7, 0.24, 1.26, 1.43, portalZ + 0.04, satinBrassMat);
  addBox(2.72, 0.18, 0.24, 0, 2.76, portalZ + 0.04, satinBrassMat);

  // Exterior Digital Floor Display above Elevator Doors
  const extDisplay = new THREE.Mesh(track(new THREE.PlaneGeometry(2.35, 0.72)), displayMat);
  extDisplay.position.set(0, 3.32, portalZ + 0.14);
  extDisplay.userData = { interactionType: "elevator_call" };
  cabinGroup.add(extDisplay);
  interactiveMeshes.push(extDisplay);

  // Exterior Call Panel (Right Door Jamb)
  const callPlate = addBox(0.24, 0.48, 0.08, 1.56, 1.34, portalZ + 0.12, warmBronzeMat);
  const callBtn = addBox(0.1, 0.1, 0.05, 1.56, 1.34, portalZ + 0.17, satinBrassMat);
  callPlate.userData = { interactionType: "elevator_call" };
  callBtn.userData = { interactionType: "elevator_call" };
  interactiveMeshes.push(callPlate, callBtn);

  // Animated Dual Sliding Brushed Champagne-Gold Doors w/ Satin Brass Kickplates
  const doorHeight = 2.56;
  const buildSlidingDoor = (initX) => {
    const group = new THREE.Group();
    group.position.set(initX, 0.08, portalZ - 0.02);

    const panel = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.22, doorHeight, 0.09)),
      champagneDoorMat,
    );
    panel.position.y = doorHeight / 2;

    const kick = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.24, 0.11, 0.105)),
      satinBrassMat,
    );
    kick.position.y = 0.075;

    const verticalSeam = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, doorHeight, 0.105)),
      warmBronzeMat,
    );
    verticalSeam.position.set(initX < 0 ? 0.59 : -0.59, doorHeight / 2, 0);

    [panel, kick, verticalSeam].forEach((m) => {
      m.userData = { interactionType: "elevator_call" };
      interactiveMeshes.push(m);
    });
    group.add(panel, kick, verticalSeam);
    cabinGroup.add(group);
    return group;
  };

  const leftDoor = buildSlidingDoor(-0.6);
  const rightDoor = buildSlidingDoor(0.6);

  // ========================
  // 3. CABIN INTERIOR ARCHITECTURE (x in [-1.52..+1.52], z in [-9.06..-6.58])
  // ========================
  const cabinRoomGroup = new THREE.Group();
  cabinGroup.add(cabinRoomGroup);

  // Floor: Structural dark subfloor + Premium Beige Travertine Stone Tile Slab (y = 0.105)
  addBox(3.12, 0.08, 2.55, 0, 0.06, -7.85, warmBronzeMat, cabinRoomGroup);
  addBox(2.92, 0.02, 2.42, 0, 0.105, -7.84, beigeMarbleFloorMat, cabinRoomGroup);

  // Exterior structural backing walls (keeps zero light leaks)
  addBox(0.08, 2.86, 2.55, -1.56, 1.5, -7.85, warmBronzeMat, cabinRoomGroup);
  addBox(0.08, 2.86, 2.55, 1.56, 1.5, -7.85, warmBronzeMat, cabinRoomGroup);
  addBox(3.16, 2.86, 0.08, 0, 1.5, -9.12, warmBronzeMat, cabinRoomGroup);

  // Rear Wall (z = -9.04): 3 Crisp Champagne-Gold Architectural Panels + Shadow-Gap Reveals
  addBox(0.92, 2.66, 0.045, -0.99, 1.49, -9.04, champagneWallMat, cabinRoomGroup);
  addBox(1.02, 2.66, 0.045, 0, 1.49, -9.04, champagneWallMat, cabinRoomGroup);
  addBox(0.92, 2.66, 0.045, 0.99, 1.49, -9.04, champagneWallMat, cabinRoomGroup);
  addBox(0.03, 2.68, 0.03, -0.52, 1.49, -9.045, shadowSeamMat, cabinRoomGroup);
  addBox(0.03, 2.68, 0.03, 0.52, 1.49, -9.045, shadowSeamMat, cabinRoomGroup);

  // Left Wall (x = -1.49): 3 Brushed Champagne-Gold Vertical Panels + Shadow Reveals
  addBox(0.045, 2.66, 0.78, -1.49, 1.49, -8.62, champagneWallMat, cabinRoomGroup);
  addBox(0.045, 2.66, 0.78, -1.49, 1.49, -7.81, champagneWallMat, cabinRoomGroup);
  addBox(0.045, 2.66, 0.76, -1.49, 1.49, -7.01, champagneWallMat, cabinRoomGroup);
  addBox(0.03, 2.68, 0.03, -1.495, 1.49, -8.215, shadowSeamMat, cabinRoomGroup);
  addBox(0.03, 2.68, 0.03, -1.495, 1.49, -7.405, shadowSeamMat, cabinRoomGroup);

  // Right Wall (x = +1.49): Brushed Champagne Panels + Dark Walnut Feature Column behind Control Panel
  addBox(0.045, 2.66, 1.18, 1.49, 1.49, -8.42, champagneWallMat, cabinRoomGroup);
  // Rich Dark Walnut Accent Panel housing the COP (z in [-7.80..-7.26], full height)
  addBox(0.052, 2.66, 0.52, 1.486, 1.49, -7.53, walnutAccentMat, cabinRoomGroup);
  addBox(0.03, 2.68, 0.024, 1.482, 1.49, -7.8, shadowSeamMat, cabinRoomGroup);
  addBox(0.03, 2.68, 0.024, 1.482, 1.49, -7.26, shadowSeamMat, cabinRoomGroup);
  // Front right champagne panel to portal
  addBox(0.045, 2.66, 0.62, 1.49, 1.49, -6.94, champagneWallMat, cabinRoomGroup);

  // Interior Front Portal Champagne Surround (sealed jambs + pocket baffle eliminate door light seams)
  addBox(0.4, 2.74, 0.14, -1.32, 1.49, -6.6, champagneWallMat, cabinRoomGroup);
  addBox(0.4, 2.74, 0.14, 1.32, 1.49, -6.6, champagneWallMat, cabinRoomGroup);
  addBox(0.08, 2.74, 0.16, -1.5, 1.49, -6.61, warmBronzeMat, cabinRoomGroup);
  addBox(0.08, 2.74, 0.16, 1.5, 1.49, -6.61, warmBronzeMat, cabinRoomGroup);
  addBox(3.12, 0.3, 0.15, 0, 2.73, -6.6, champagneWallMat, cabinRoomGroup);

  // Continuous Satin Brass Baseboard Skirting along Left, Rear & Right Walls (y = 0.165)
  addBox(2.96, 0.12, 0.045, 0, 0.165, -9.015, satinBrassMat, cabinRoomGroup);
  addBox(0.045, 0.12, 2.4, -1.465, 0.165, -7.83, satinBrassMat, cabinRoomGroup);
  addBox(0.045, 0.12, 2.4, 1.465, 0.165, -7.83, satinBrassMat, cabinRoomGroup);

  // ========================
  // 4. RECESSED IVORY COFFERED CEILING WITH WARM INDIRECT LED COVE LIGHTING
  // ========================
  const outerCeffY = 2.83;
  // Smooth warm ivory perimeter soffit framing central recessed tray (x in [-1.05..1.05], z in [-8.65..-7.02])
  addBox(3.04, 0.08, 0.44, 0, outerCeffY, -8.86, ivoryCeilingMat, cabinRoomGroup);
  addBox(3.04, 0.08, 0.42, 0, outerCeffY, -6.81, ivoryCeilingMat, cabinRoomGroup);
  addBox(0.46, 0.08, 1.66, -1.28, outerCeffY, -7.83, ivoryCeilingMat, cabinRoomGroup);
  addBox(0.46, 0.08, 1.66, 1.28, outerCeffY, -7.83, ivoryCeilingMat, cabinRoomGroup);

  // Upper recessed ceiling dome/tray panel & thin warm bronze inner trim border
  addBox(2.36, 0.08, 1.88, 0, 2.94, -7.83, ivoryCeilingMat, cabinRoomGroup);
  addBox(2.14, 0.03, 0.04, 0, 2.815, -8.65, satinBrassMat, cabinRoomGroup);
  addBox(2.14, 0.03, 0.04, 0, 2.815, -7.01, satinBrassMat, cabinRoomGroup);
  addBox(0.04, 0.03, 1.64, -1.05, 2.815, -7.83, satinBrassMat, cabinRoomGroup);
  addBox(0.04, 0.03, 1.64, 1.05, 2.815, -7.83, satinBrassMat, cabinRoomGroup);

  // Warm hidden LED cove glow strips along all 4 sides of the recessed coffer
  const cabinLedBar1 = addBox(2.04, 0.035, 0.055, 0, 2.87, -8.63, warmCoveMat, cabinRoomGroup);
  const cabinLedBar2 = addBox(2.04, 0.035, 0.055, 0, 2.87, -7.03, warmCoveMat, cabinRoomGroup);
  addBox(0.055, 0.035, 1.56, -1.03, 2.87, -7.83, warmCoveMat, cabinRoomGroup);
  addBox(0.055, 0.035, 1.56, 1.03, 2.87, -7.83, warmCoveMat, cabinRoomGroup);

  // Balanced Warm 2800K Interior Light (even illumination without washed-out glare)
  const cabinLight = new THREE.PointLight(
    0xffe6c4,
    quality.tier === "low" ? 11 : 14,
    7.2,
    1.5,
  );
  cabinLight.position.set(0, 2.66, -7.83);
  cabinGroup.add(cabinLight);

  // ========================
  // 5. REAR CIRCULAR MIRROR W/ SLIM BRUSHED-GOLD FRAME
  // ========================
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(0, 1.72, -9.005);
  cabinRoomGroup.add(mirrorGroup);

  const mirrorRadius = 0.56;
  const mirrorFrame = new THREE.Mesh(
    track(new THREE.TorusGeometry(mirrorRadius, 0.022, 12, 40)),
    satinBrassMat,
  );
  const mirrorInnerShadow = new THREE.Mesh(
    track(new THREE.TorusGeometry(mirrorRadius - 0.018, 0.008, 8, 36)),
    shadowSeamMat,
  );
  const mirrorDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(mirrorRadius - 0.015, 36)),
    mirrorGlassMat,
  );
  mirrorDisc.position.z = 0.006;
  mirrorGroup.add(mirrorFrame, mirrorInnerShadow, mirrorDisc);

  // ========================
  // 6. ELEGANT HORIZONTAL CHAMPAGNE-BRASS HANDRAILS (REAR WALL + SIDE WALL)
  // ========================
  const buildHandrail = (length, x, y, z, rotY = 0) => {
    const railGroup = new THREE.Group();
    railGroup.position.set(x, y, z);
    railGroup.rotation.y = rotY;

    const standoff = 0.085;
    const halfSpan = length * 0.5 - 0.04;

    // Main horizontal brushed brass bar
    const mainBar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.024, 0.024, length - 0.08, 12)),
      satinBrassMat,
    );
    mainBar.rotation.z = Math.PI / 2;
    mainBar.position.z = standoff;

    // Left/Right curved return elbows & cylindrical wall mounting rosettes
    const capGeo = track(new THREE.SphereGeometry(0.024, 10, 8));
    const armGeo = track(new THREE.CylinderGeometry(0.02, 0.02, standoff, 10));
    const rosetteGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 12));

    [-1, 1].forEach((side) => {
      const ex = side * halfSpan;
      const cap = new THREE.Mesh(capGeo, satinBrassMat);
      cap.position.set(ex, 0, standoff);

      const arm = new THREE.Mesh(armGeo, satinBrassMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(ex, 0, standoff * 0.5);

      const rosette = new THREE.Mesh(rosetteGeo, satinBrassMat);
      rosette.rotation.x = Math.PI / 2;
      rosette.position.set(ex, 0, 0.008);

      railGroup.add(cap, arm, rosette);
    });

    railGroup.add(mainBar);
    cabinRoomGroup.add(railGroup);
    return railGroup;
  };

  // Rear handrail below mirror + Right-side handrail along champagne & walnut bay
  buildHandrail(2.05, 0, 0.96, -9.01, 0);
  buildHandrail(1.88, 1.46, 0.96, -7.85, -Math.PI / 2);

  // ========================
  // 7. INTERIOR OVERHEAD DIGITAL DISPLAY + PREMIUM CONTROL OPERATING PANEL (COP)
  // ========================
  const intDisplay = new THREE.Mesh(track(new THREE.PlaneGeometry(1.55, 0.44)), displayMat);
  intDisplay.position.set(0, 2.52, portalZ - 0.14);
  intDisplay.rotation.y = Math.PI;
  cabinGroup.add(intDisplay);

  // Dark Metallic & Satin-Brass Vertical Control Panel on Walnut Accent Column (x = +1.45, z = -7.53)
  const copGroup = new THREE.Group();
  copGroup.position.set(1.455, 1.62, -7.53);
  copGroup.rotation.y = -Math.PI / 2;
  cabinRoomGroup.add(copGroup);

  const copHousingGeo = track(createRoundedSlabGeometry(0.4, 1.18, 0.036, 0.06, 0.01, 6, 1));
  const copHousing = new THREE.Mesh(copHousingGeo, copBodyMat);
  copHousing.rotation.x = Math.PI / 2;
  copHousing.userData = { interactionType: "elevator_panel" };

  const copTrimGeo = track(createRoundedSlabGeometry(0.42, 1.2, 0.022, 0.065, 0.006, 6, 1));
  const copTrim = new THREE.Mesh(copTrimGeo, satinBrassMat);
  copTrim.rotation.x = Math.PI / 2;
  copTrim.position.z = -0.008;

  const copFace = new THREE.Mesh(track(new THREE.PlaneGeometry(0.36, 1.12)), copFaceMat);
  copFace.position.z = 0.02;
  copFace.userData = { interactionType: "elevator_panel" };

  // Compact synchronized top digital floor indicator embedded cleanly inside COP top section
  const copMiniDisplay = new THREE.Mesh(track(new THREE.PlaneGeometry(0.3, 0.1)), displayMat);
  copMiniDisplay.position.set(0, 0.43, 0.022);
  copMiniDisplay.userData = { interactionType: "elevator_panel" };

  copGroup.add(copTrim, copHousing, copFace, copMiniDisplay);
  interactiveMeshes.push(copHousing, copFace, copMiniDisplay);

  // Tactile Cylindrical Floor Selection Buttons (Floors 01–10 mapped cleanly on COP faceplate)
  const btnCapGeo = track(new THREE.CylinderGeometry(0.03, 0.03, 0.016, 14));
  const btnSideMat = btnCapMat;
  const cabinBtnMeshes = [];
  for (let b = 0; b < 10; b += 1) {
    const col = b % 2;
    const row = Math.floor(b / 2); // 0 bottom .. 4 top
    const bx = col === 0 ? -0.072 : 0.072;
    const by = -0.235 + row * 0.105;

    const btnTex = createCopButtonTexture(track, b + 1);
    const faceMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: btnTex,
        emissive: new THREE.Color(0xc9a362),
        emissiveIntensity: b === 0 ? 0.5 : 0.06,
        roughness: 0.3,
        metalness: 0.25,
      }),
    );

    const btnMesh = new THREE.Mesh(btnCapGeo, [btnSideMat, faceMat, btnSideMat]);
    btnMesh.rotation.x = Math.PI / 2;
    btnMesh.position.set(bx, by, 0.024);
    btnMesh.userData = { interactionType: "elevator_panel", floorNumber: b + 1, faceMat };
    copGroup.add(btnMesh);
    cabinBtnMeshes.push(btnMesh);
    interactiveMeshes.push(btnMesh);
  }

  const updatePanelHighlight = (currentFloor, targetFloor = null, isMoving = false) => {
    cabinBtnMeshes.forEach((btnMesh) => {
      const f = btnMesh.userData.floorNumber;
      const mat = btnMesh.userData.faceMat;
      if (!mat) return;
      if (isMoving && f === targetFloor) {
        mat.emissive.setHex(0xffe099);
        mat.emissiveIntensity = 1.05;
      } else if (f === currentFloor) {
        mat.emissive.setHex(0xd4a964);
        mat.emissiveIntensity = 0.62;
      } else {
        mat.emissive.setHex(0xc9a362);
        mat.emissiveIntensity = 0.08;
      }
    });
  };

  return {
    upperPortalWingsGroup,
    leftDoor,
    rightDoor,
    cabinLight,
    cabinLedBar1,
    cabinLedBar2,
    cabinBtnMeshes,
    updatePanelHighlight,
  };
}
