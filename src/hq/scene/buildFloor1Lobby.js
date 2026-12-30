import * as THREE from "three";
import { createReceptionistAvatar } from "./createReceptionistAvatar";
import { buildLuxuryWaitingLounges } from "./createLuxuryLoungeFurniture";
import { createLuxuryFurnitureFactory } from "../../shared/furniture/createLuxuryFurniture";
import { getElevatorPose } from "../elevator/elevatorConfig";

const PALETTE = {
  ivoryHex: "#E9DED0",
  sandHex: "#D5BBA5",
  terracottaHex: "#B97858",
  bronzeHex: "#9B6448",
  darkBrownHex: "#49352C",
  champagneHex: "#C5A477",
  ivory: 0xe9ded0,
  sand: 0xd5bba5,
  terracotta: 0xb97858,
  bronze: 0x9b6448,
  darkBrown: 0x49352c,
  champagne: 0xc5a477,
};

/**
 * Generates a subtle honed cream & sand-beige architectural marble floor texture
 * with delicate organic veining and fine bronze-sand grout joints.
 */
function createLuxuryMarbleTexture(track) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.fillStyle = "#E9DED0";
  c.fillRect(0, 0, 512, 512);

  // Subtle natural stone slab variation
  c.fillStyle = "#E3D6C6";
  c.fillRect(0, 0, 256, 256);
  c.fillRect(256, 256, 256, 256);

  c.fillStyle = "#ECE2D6";
  c.fillRect(256, 0, 256, 256);
  c.fillRect(0, 256, 256, 256);

  // Delicate warm stone veining (low contrast, natural architectural polish)
  c.strokeStyle = "rgba(181, 155, 132, 0.24)";
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(20, 64);
  c.bezierCurveTo(110, 108, 175, 42, 244, 88);
  c.moveTo(274, 312);
  c.bezierCurveTo(340, 368, 425, 290, 492, 344);
  c.moveTo(46, 396);
  c.bezierCurveTo(122, 354, 182, 432, 238, 384);
  c.moveTo(290, 136);
  c.bezierCurveTo(366, 94, 430, 172, 490, 120);
  c.stroke();

  c.strokeStyle = "rgba(155, 100, 72, 0.1)";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(14, 180);
  c.quadraticCurveTo(130, 150, 240, 205);
  c.moveTo(268, 422);
  c.quadraticCurveTo(380, 392, 496, 444);
  c.stroke();

  // Fine sand-beige grout seams
  c.strokeStyle = "#CCB7A2";
  c.lineWidth = 3;
  c.strokeRect(0, 0, 256, 256);
  c.strokeRect(256, 0, 256, 256);
  c.strokeRect(0, 256, 256, 256);
  c.strokeRect(256, 256, 256, 256);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the upper architectural ivory plaster wall panel texture with
 * fine geometric rounded-arch and capsule line grooving (matching Images 1-2).
 */
function createUpperArchPanelTexture(track, repeatX = 3) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.fillStyle = PALETTE.ivoryHex;
  c.fillRect(0, 0, 512, 256);

  // Subtle vertical plaster panel joints
  c.strokeStyle = "rgba(155, 100, 72, 0.28)";
  c.lineWidth = 2;
  const cols = 4;
  const colW = 512 / cols;
  for (let i = 0; i <= cols; i++) {
    c.beginPath();
    c.moveTo(i * colW, 0);
    c.lineTo(i * colW, 256);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(0, 128);
  c.lineTo(512, 128);
  c.stroke();

  // Alternating architectural arch & inverted-arch recessed line motifs
  c.strokeStyle = "rgba(155, 100, 72, 0.34)";
  c.lineWidth = 2;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * colW + 16;
      const y = row * 128 + 14;
      const w = colW - 32;
      const h = 100;
      const r = w * 0.44;
      c.beginPath();
      if ((row + col) % 2 === 0) {
        c.moveTo(x, y + h);
        c.lineTo(x, y + r);
        c.arc(x + w / 2, y + r, w / 2, Math.PI, 0, false);
        c.lineTo(x + w, y + h);
        c.closePath();
      } else {
        c.moveTo(x, y);
        c.lineTo(x + w, y);
        c.lineTo(x + w, y + h - r);
        c.arc(x + w / 2, y + h - r, w / 2, 0, Math.PI, false);
        c.closePath();
      }
      c.stroke();
    }
  }

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, 1);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp warm luxury branding signage on terracotta or ivory backing.
 */
function createLuxuryBrandTexture(
  track,
  mainText,
  subText,
  bgHex,
  textHex,
  subHex,
  accentHex,
  width = 1024,
  height = 256,
  withBorder = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (!c) return null;

  if (bgHex) {
    c.fillStyle = bgHex;
    c.fillRect(0, 0, width, height);
  } else {
    c.clearRect(0, 0, width, height);
  }

  if (withBorder) {
    c.strokeStyle = accentHex;
    c.lineWidth = Math.max(3, Math.round(height * 0.03));
    c.strokeRect(8, 8, width - 16, height - 16);
  }

  // Subtle decorative champagne-gold monogram mark above main wordmark when tall
  if (height >= 240) {
    const cx = width / 2;
    const cy = height * 0.25;
    c.strokeStyle = accentHex;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(cx, cy, 24, Math.PI, 0, false);
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, 13, 0, Math.PI * 2);
    c.stroke();
  }

  c.fillStyle = textHex;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const mainPx = Math.round(height * (height >= 240 ? 0.22 : 0.34));
  c.font = `700 ${mainPx}px "Georgia", "Segoe UI", serif`;
  c.fillText(mainText, width / 2, height >= 240 ? height * 0.56 : height * 0.42);

  if (subText) {
    c.fillStyle = subHex;
    const subPx = Math.round(height * (height >= 240 ? 0.095 : 0.16));
    c.font = `600 ${subPx}px "Segoe UI", Arial, sans-serif`;
    c.fillText(subText, width / 2, height >= 240 ? height * 0.78 : height * 0.74);
  }

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a smooth stadium/pill-shaped 2D footprint in XY (extruded to XZ).
 */
function createPillExtrudeGeometry(width, depth, height, curveSegments = 14) {
  const r = Math.min(depth / 2, width / 2);
  const straightHalf = Math.max(0.01, width / 2 - r);
  const shape = new THREE.Shape();
  shape.moveTo(-straightHalf, -r);
  shape.lineTo(straightHalf, -r);
  shape.absarc(straightHalf, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-straightHalf, r);
  shape.absarc(-straightHalf, 0, r, Math.PI / 2, Math.PI * 1.5, false);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Builds the Floor 1 Luxury Architectural Corporate Reception inspired by Images 1–2:
 * - Warm Ivory / Sand Beige / Terracotta / Warm Bronze / Champagne Gold palette
 * - Enlarged curved ivory & terracotta architectural reception desk with arch niches
 * - Terracotta fluted feature wall, U-shaped cream shelf niche & sculptural branding
 * - Luxury waiting lounges, coordinated sofas, travertine coffee tables & tropical plants
 * - Multi-ring champagne-gold chandelier, linear desk pendant & 2700K–3000K lighting
 * - Relocated Elevator Bank on the visitor's LEFT (-X West Wall)
 */
export function buildFloor1Lobby(scene, ctx, quality, collisionSystem) {
  const { mats, track } = ctx;
  const dummy = new THREE.Object3D();
  const interactiveMeshes = [];
  const lobbyGroup = new THREE.Group();
  scene.add(lobbyGroup);

  const isHighOrMedium = quality.tier !== "low";
  const f1Elev = getElevatorPose(1);

  // ========================
  // 0. WARM LUXURY PALETTE MATERIALS (Tracked for clean disposal)
  // ========================
  const marbleTex = createLuxuryMarbleTexture(track);
  const marbleFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: marbleTex,
      roughness: 0.36,
      metalness: 0.06,
      envMapIntensity: isHighOrMedium ? 0.85 : 0.4,
    }),
  );

  const ivoryStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.ivory,
      roughness: 0.54,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }),
  );

  const ivoryFabricMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.ivory,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const sandBeigeMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.sand,
      roughness: 0.72,
      metalness: 0.03,
    }),
  );

  const sandFabricMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.sand,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const terracottaPlasterMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.terracotta,
      roughness: 0.68,
      metalness: 0.04,
      envMapIntensity: 0.55,
    }),
  );

  const terracottaStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.terracotta,
      roughness: 0.44,
      metalness: 0.08,
      envMapIntensity: 0.75,
    }),
  );

  const warmBronzeMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.bronze,
      roughness: 0.34,
      metalness: 0.62,
      envMapIntensity: isHighOrMedium ? 1.25 : 0.65,
    }),
  );

  const champagneGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.champagne,
      roughness: 0.26,
      metalness: 0.74,
      envMapIntensity: isHighOrMedium ? 1.45 : 0.75,
    }),
  );

  const darkWarmBrownMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.darkBrown,
      roughness: 0.56,
      metalness: 0.14,
    }),
  );

  const warmCoveGlowMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffe4c2,
    }),
  );

  const chandelierGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff1dc,
      emissive: 0xffd29a,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.05,
    }),
  );

  const foliageDeepMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b593a,
      roughness: 0.62,
      metalness: 0.04,
    }),
  );

  const foliageLeafMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4c6e46,
      roughness: 0.58,
      metalness: 0.04,
    }),
  );

  const unitBoxGeo = track(new THREE.BoxGeometry(1, 1, 1));
  const addBox = (
    w,
    h,
    d,
    x,
    y,
    z,
    mat,
    cast = false,
    receive = true,
    parent = lobbyGroup,
  ) => {
    const mesh = new THREE.Mesh(unitBoxGeo, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    parent.add(mesh);
    return mesh;
  };

  // ========================
  // 1. CREAM MARBLE FLOOR, WOVEN RUNNERS & COFFERED ARCHITECTURAL CEILING
  // ========================
  addBox(21.4, 0.08, 15.6, 0, 0.06, -1.8, marbleFloorMat, false, true);

  // Subtle sand-beige floor border framing the central arrival promenade
  addBox(4.8, 0.015, 6.2, 0, 0.101, 2.35, sandBeigeMat, false, true);
  addBox(4.36, 0.02, 5.85, 0, 0.104, 2.35, ivoryFabricMat, false, true);
  addBox(4.86, 0.012, 0.05, 0, 0.102, -0.75, warmBronzeMat, false, false);

  // Dedicated sand-beige woven runner leading to relocated West Elevator Portal
  addBox(4.6, 0.018, 2.35, -6.5, 0.103, f1Elev.portalZ, sandFabricMat, false, true);
  addBox(4.35, 0.021, 2.05, -6.5, 0.105, f1Elev.portalZ, ivoryFabricMat, false, true);

  // Luxury Multi-Tier Ivory Coffered Ceiling (y = 4.25) with 2800K Perimeter Coves
  addBox(21.2, 0.12, 15.4, 0, 4.3, -1.8, ivoryStoneMat, false, false);
  // Central recessed coffer tray fascia framing the chandelier & arrival promenade
  addBox(12.6, 0.16, 0.45, 0, 4.2, 3.85, sandBeigeMat, false, false);
  addBox(12.6, 0.16, 0.45, 0, 4.2, -3.25, sandBeigeMat, false, false);
  addBox(0.45, 0.16, 7.55, -6.1, 4.2, 0.3, sandBeigeMat, false, false);
  addBox(0.45, 0.16, 7.55, 6.1, 4.2, 0.3, sandBeigeMat, false, false);

  // Warm 2800K recessed ceiling cove strips (InstancedMesh — minimal draw calls)
  const coveStripSpecs = [
    [0, 4.18, 3.6, 11.4, 0.12],
    [0, 4.18, -3.0, 11.4, 0.12],
    [-5.85, 4.18, 0.3, 0.12, 6.6],
    [5.85, 4.18, 0.3, 0.12, 6.6],
    [0, 4.18, -7.25, 16.5, 0.14],
    [-8.55, 4.18, -2.0, 0.14, 5.4],
  ];
  const coves = new THREE.InstancedMesh(unitBoxGeo, warmCoveGlowMat, coveStripSpecs.length);
  coveStripSpecs.forEach(([cx, cy, cz, cw, cd], idx) => {
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(cw, 0.045, cd);
    dummy.updateMatrix();
    coves.setMatrixAt(idx, dummy.matrix);
  });
  coves.instanceMatrix.needsUpdate = true;
  lobbyGroup.add(coves);

  // ========================
  // 2. WARM 2700K–3000K LIGHTING & ARCHITECTURAL CHANDELIER + DESK PENDANT
  // ========================
  // Budgeted non-shadow warm interior PointLights (safe for Intel UHD 630)
  const atriumWarmLight = new THREE.PointLight(
    0xffd9b0,
    quality.tier === "low" ? 13 : 16,
    24,
    1.5,
  );
  atriumWarmLight.position.set(0, 3.35, 0.6);
  lobbyGroup.add(atriumWarmLight);

  const receptionWashLight = new THREE.PointLight(
    0xffcf9e,
    quality.tier === "low" ? 12 : 15,
    19,
    1.45,
  );
  receptionWashLight.position.set(0, 3.15, -4.8);
  lobbyGroup.add(receptionWashLight);

  if (isHighOrMedium) {
    const elevatorWarmLight = new THREE.PointLight(0xffd7ad, 11, 14, 1.5);
    elevatorWarmLight.position.set(-6.0, 3.25, f1Elev.portalZ);
    lobbyGroup.add(elevatorWarmLight);
  }

  // Sculptural Multi-Ring Champagne Gold & Frosted Glass Chandelier (x = 0, z = +0.5)
  const chandelierGroup = new THREE.Group();
  chandelierGroup.position.set(0, 4.22, 0.5);
  lobbyGroup.add(chandelierGroup);

  const canopy = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.45, 0.5, 0.08, 24)),
    champagneGoldMat,
  );
  canopy.position.y = -0.02;
  chandelierGroup.add(canopy);

  const ringSpecs = [
    { radius: 1.45, tube: 0.032, dropY: -0.58, tiltX: 0.08, tiltZ: -0.05 },
    { radius: 0.96, tube: 0.028, dropY: -0.82, tiltX: -0.09, tiltZ: 0.07 },
    { radius: 0.52, tube: 0.024, dropY: -1.02, tiltX: 0.04, tiltZ: 0.04 },
  ];
  const rodGeo = track(new THREE.CylinderGeometry(0.008, 0.008, 1, 6));
  ringSpecs.forEach((spec, rIdx) => {
    const rGroup = new THREE.Group();
    rGroup.position.y = spec.dropY;
    rGroup.rotation.set(spec.tiltX, rIdx * 0.6, spec.tiltZ);

    const metalRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(spec.radius, spec.tube, 10, 42)),
      champagneGoldMat,
    );
    metalRing.rotation.x = Math.PI / 2;

    const glowRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(spec.radius, spec.tube * 0.68, 8, 42)),
      chandelierGlassMat,
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = -0.015;

    rGroup.add(metalRing, glowRing);
    chandelierGroup.add(rGroup);

    // Three ultra-thin champagne suspension wires up to ceiling canopy
    for (let s = 0; s < 3; s++) {
      const ang = (s / 3) * Math.PI * 2 + rIdx * 0.5;
      const wx = Math.cos(ang) * spec.radius * 0.96;
      const wz = Math.sin(ang) * spec.radius * 0.96;
      const len = Math.abs(spec.dropY);
      const wire = new THREE.Mesh(rodGeo, warmBronzeMat);
      wire.scale.set(1, len, 1);
      wire.position.set(wx, spec.dropY / 2, wz);
      chandelierGroup.add(wire);
    }
  });

  // Sleek Linear Champagne-Bronze Pendant Light Suspended Over Reception Desk (Images 1 & 2)
  const pendantGroup = new THREE.Group();
  pendantGroup.position.set(0, 3.16, -3.8);
  lobbyGroup.add(pendantGroup);
  addBox(5.2, 0.055, 0.075, 0, 0, 0, warmBronzeMat, false, false, pendantGroup);
  addBox(5.05, 0.025, 0.045, 0, -0.032, 0, chandelierGlassMat, false, false, pendantGroup);
  [-2.1, 2.1].forEach((px) => {
    const wire = new THREE.Mesh(rodGeo, warmBronzeMat);
    wire.scale.set(1, 1.08, 1);
    wire.position.set(px, 0.54, 0);
    pendantGroup.add(wire);
  });

  // ========================
  // 3. MAIN RECEPTION FEATURE WALL (Images 1 & 2: Upper Grooved Ivory + Lower Fluted Terracotta + Cream Niche)
  // ========================
  const wallZ = -7.65;

  // Full Rear Backing Wall (x in [-8.9, +10.35])
  addBox(19.25, 4.25, 0.36, 0.72, 2.14, wallZ - 0.2, ivoryStoneMat, false, true);

  // Upper Ivory Wall Zone with Delicate Geometric Arch Line Grooving (y = 2.94 .. 4.25)
  const upperWallTex = createUpperArchPanelTexture(track, 4);
  const upperWallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: upperWallTex,
      roughness: 0.78,
      metalness: 0.03,
    }),
  );
  const upperWallPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(19.1, 1.32)),
    upperWallMat,
  );
  upperWallPlane.position.set(0.72, 3.59, wallZ - 0.01);
  lobbyGroup.add(upperWallPlane);

  // Sculpted Terracotta Feature Wall Backdrop (x in [-6.8, +6.6], y = 0.08 .. 2.94)
  addBox(13.4, 2.86, 0.18, -0.1, 1.51, wallZ + 0.06, terracottaPlasterMat, false, true);
  // Curved Bullnose Outer Ends on Terracotta Feature Wall (matching Image 1 & 2)
  const wallCapGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 2.86, 14));
  [-6.8, 6.6].forEach((cx) => {
    const cap = new THREE.Mesh(wallCapGeo, terracottaPlasterMat);
    cap.position.set(cx, 1.51, wallZ + 0.08);
    lobbyGroup.add(cap);
  });
  // Top champagne-bronze ledge trim along terracotta wall crest
  addBox(13.6, 0.045, 0.24, -0.1, 2.95, wallZ + 0.08, champagneGoldMat, false, false);

  // Vertical Fluted Terracotta Columns & Stepped Architectural Fins (Images 1 & 2)
  const fluteXs = [-1.9, -1.25, -0.6, 0.05, 0.7, 5.15, 5.75, 6.3];
  const fluteGeo = track(new THREE.CylinderGeometry(0.13, 0.13, 2.82, 12, 1, false, -Math.PI / 2, Math.PI));
  const fluteInst = new THREE.InstancedMesh(fluteGeo, terracottaPlasterMat, fluteXs.length);
  const finInst = new THREE.InstancedMesh(unitBoxGeo, terracottaPlasterMat, fluteXs.length);
  fluteInst.castShadow = quality.shadows;
  fluteXs.forEach((fx, idx) => {
    dummy.position.set(fx, 1.5, wallZ + 0.17);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    fluteInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(fx + 0.28, 1.5, wallZ + 0.19);
    dummy.scale.set(0.09, 2.82, 0.16);
    dummy.updateMatrix();
    finInst.setMatrixAt(idx, dummy.matrix);
  });
  fluteInst.instanceMatrix.needsUpdate = true;
  finInst.instanceMatrix.needsUpdate = true;
  lobbyGroup.add(fluteInst, finInst);

  // U-Shaped Rounded Ivory Display Niche with Floating Shelves (Left Feature Wall, Image 2!)
  const nicheX = -4.25;
  const nicheW = 2.6;
  const nicheH = 2.15;
  // Cream recessed niche back & curved bottom
  addBox(nicheW, nicheH - 0.55, 0.14, nicheX, 1.92, wallZ + 0.14, ivoryStoneMat, false, true);
  const nicheBottomDisc = new THREE.Mesh(
    track(
      new THREE.CylinderGeometry(
        nicheW / 2,
        nicheW / 2,
        0.14,
        24,
        1,
        false,
        -Math.PI / 2,
        Math.PI,
      ),
    ),
    ivoryStoneMat,
  );
  nicheBottomDisc.rotation.set(Math.PI / 2, 0, 0);
  nicheBottomDisc.position.set(nicheX, 1.15, wallZ + 0.14);
  lobbyGroup.add(nicheBottomDisc);

  // Terracotta U-arch sculptural frame wrapping the cream niche
  const uRimRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(nicheW / 2 + 0.12, 0.12, 10, 26, Math.PI)),
    terracottaPlasterMat,
  );
  uRimRing.rotation.z = Math.PI;
  uRimRing.position.set(nicheX, 1.15, wallZ + 0.22);
  lobbyGroup.add(uRimRing);
  addBox(0.24, 1.78, 0.22, nicheX - nicheW / 2 - 0.12, 2.04, wallZ + 0.22, terracottaPlasterMat);
  addBox(0.24, 1.78, 0.22, nicheX + nicheW / 2 + 0.12, 2.04, wallZ + 0.22, terracottaPlasterMat);

  // 4 Minimalist Floating Ivory Shelves + Curated Decorative Vessels
  const shelfYs = [1.18, 1.62, 2.06, 2.5];
  const vesselCoords = [];
  shelfYs.forEach((sy, sIdx) => {
    const sw = sIdx === 0 ? 1.85 : 2.25;
    addBox(sw, 0.045, 0.26, nicheX, sy, wallZ + 0.26, ivoryStoneMat, true, true);
    addBox(sw, 0.015, 0.27, nicheX, sy - 0.025, wallZ + 0.26, champagneGoldMat, false, false);
    const count = 4;
    for (let k = 0; k < count; k++) {
      const vx = nicheX - sw * 0.36 + (k / (count - 1)) * sw * 0.72;
      vesselCoords.push({
        x: vx,
        y: sy + 0.12,
        z: wallZ + 0.27,
        h: 0.14 + ((sIdx + k) % 3) * 0.045,
        r: 0.048 + ((sIdx * 2 + k) % 2) * 0.016,
        tone: (sIdx + k) % 3,
      });
    }
  });

  const vesselGeo = track(new THREE.CylinderGeometry(1, 1.15, 1, 10));
  const vesselMats = [darkWarmBrownMat, champagneGoldMat, terracottaStoneMat];
  vesselMats.forEach((vMat, tIdx) => {
    const groupItems = vesselCoords.filter((v) => v.tone === tIdx);
    if (groupItems.length === 0) return;
    const inst = new THREE.InstancedMesh(vesselGeo, vMat, groupItems.length);
    groupItems.forEach((v, idx) => {
      dummy.position.set(v.x, v.y, v.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(v.r, v.h, v.r);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    lobbyGroup.add(inst);
  });

  // Elegant Sculptural HETNARIYA.DEV Branding on Right Terracotta Feature Wall (Image 1)
  const wallBrandTex = createLuxuryBrandTexture(
    track,
    "HETNARIYA.DEV",
    "CORPORATE HEADQUARTERS · FLOOR 01",
    null,
    "#FBF5EE",
    PALETTE.ivoryHex,
    PALETTE.champagneHex,
    1024,
    384,
    false,
  );
  const wallBrandMat = track(
    new THREE.MeshBasicMaterial({ map: wallBrandTex, transparent: true }),
  );
  const wallBrandSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.8, 1.42)),
    wallBrandMat,
  );
  wallBrandSign.position.set(2.85, 2.02, wallZ + 0.165);
  wallBrandSign.userData = { interactionType: "receptionist" };
  lobbyGroup.add(wallBrandSign);
  addBox(1.8, 0.03, 0.04, 2.85, 1.24, wallZ + 0.18, champagneGoldMat, false, false);

  // ========================
  // 4. EAST WALL & RELOCATED WEST ELEVATOR PORTAL SURROUND (Visitor's LEFT = -X)
  // ========================
  // East Wall (x = +10.35): Warm Ivory architectural wall with Sand Beige panels & Bronze pilasters
  addBox(0.28, 4.25, 14.0, 10.38, 2.14, -0.9, ivoryStoneMat, false, true);
  const eastUpperPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(13.6, 1.32)),
    upperWallMat,
  );
  eastUpperPlane.position.set(10.22, 3.59, -0.9);
  eastUpperPlane.rotation.y = -Math.PI / 2;
  lobbyGroup.add(eastUpperPlane);

  const pilasterCoords = [
    [10.22, 4.2],
    [10.22, 0.4],
    [10.22, -3.4],
    [10.22, -6.8],
    [-8.74, 4.4],
    [-8.74, 1.1],
    [-8.74, -4.8],
  ];
  const pilasters = new THREE.InstancedMesh(unitBoxGeo, warmBronzeMat, pilasterCoords.length);
  pilasterCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 1.51, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(0.14, 2.86, 0.24);
    dummy.updateMatrix();
    pilasters.setMatrixAt(idx, dummy.matrix);
  });
  pilasters.instanceMatrix.needsUpdate = true;
  lobbyGroup.add(pilasters);

  // West Wall Framing Relocated Elevator Portal Bay at x = -8.85, z = -2.0 (recessed bay z in [-5.8, +0.6])
  const elevWallX = f1Elev.portalX - 0.14; // -8.99
  // North wing of elevator bay (z = -5.8 .. -3.22) + return wall back to -10.35
  addBox(0.28, 4.25, 2.58, elevWallX, 2.14, -4.51, ivoryStoneMat, false, true);
  addBox(1.5, 4.25, 0.28, -9.65, 2.14, -5.75, ivoryStoneMat, false, true);
  // South wing of elevator bay (z = -0.78 .. +0.6) + return wall back to -10.35
  addBox(0.28, 4.25, 1.38, elevWallX, 2.14, -0.09, ivoryStoneMat, false, true);
  addBox(1.5, 4.25, 0.28, -9.65, 2.14, 0.58, ivoryStoneMat, false, true);
  // Outer West Atrium Walls (x = -10.35, preserving front window bays & rear corner)
  addBox(0.28, 4.25, 5.4, -10.38, 2.14, 3.2, ivoryStoneMat, false, true);
  addBox(0.28, 4.25, 2.2, -10.38, 2.14, -6.85, ivoryStoneMat, false, true);
  const westUpperPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.2, 1.32)),
    upperWallMat,
  );
  westUpperPlane.position.set(-10.22, 3.59, 3.2);
  westUpperPlane.rotation.y = Math.PI / 2;
  lobbyGroup.add(westUpperPlane);

  // Portal Header above Elevator Doors (y = 2.72 .. 4.28, z = -3.24 .. -0.76)
  addBox(0.32, 1.56, 2.5, elevWallX, 3.5, f1Elev.portalZ, terracottaPlasterMat, false, true);
  // Warm Champagne-Gold & Terracotta Architrave framing the Elevator Portal
  addBox(0.22, 2.76, 0.22, f1Elev.portalX + 0.04, 1.44, f1Elev.portalZ - 1.32, champagneGoldMat);
  addBox(0.22, 2.76, 0.22, f1Elev.portalX + 0.04, 1.44, f1Elev.portalZ + 1.32, champagneGoldMat);
  addBox(0.24, 0.18, 2.86, f1Elev.portalX + 0.04, 2.82, f1Elev.portalZ, champagneGoldMat);

  // Warm Directional Elevator Signage beside Left Portal (clearly legible from entrance!)
  const elevDirTex = createLuxuryBrandTexture(
    track,
    "← ELEVATORS",
    "FLOORS 1 – 10 · ACCESS ON LEFT",
    PALETTE.darkBrownHex,
    PALETTE.ivoryHex,
    PALETTE.champagneHex,
    PALETTE.champagneHex,
    640,
    180,
    true,
  );
  const elevDirMat = track(new THREE.MeshBasicMaterial({ map: elevDirTex }));
  addBox(0.12, 0.78, 2.5, -8.8, 3.35, -4.45, darkWarmBrownMat);
  const elevDirPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.34, 0.66)),
    elevDirMat,
  );
  elevDirPlane.position.set(-8.73, 3.35, -4.45);
  elevDirPlane.rotation.y = Math.PI / 2;
  elevDirPlane.userData = { interactionType: "elevator_call" };
  lobbyGroup.add(elevDirPlane);
  interactiveMeshes.push(elevDirPlane);

  // ========================
  // 5. LARGE CURVED LUXURY RECEPTION DESK (Images 1 & 2, x = 0, z = -3.8, 6.4m wide)
  // ========================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0.08, -3.8);
  lobbyGroup.add(deskGroup);

  const deskW = 6.4;
  const deskD = 1.36;
  const deskMeshes = [];

  // Recessed Warm Bronze Plinth
  const plinthMesh = new THREE.Mesh(
    track(createPillExtrudeGeometry(deskW - 0.16, deskD - 0.14, 0.09, 14)),
    warmBronzeMat,
  );
  plinthMesh.position.y = 0.0;
  plinthMesh.castShadow = quality.shadows;
  plinthMesh.receiveShadow = quality.shadows;

  // Main Sculpted Warm Ivory Stone Curved Body (y = 0.09 .. 0.93)
  const deskBodyMesh = new THREE.Mesh(
    track(createPillExtrudeGeometry(deskW, deskD, 0.84, 16)),
    ivoryStoneMat,
  );
  deskBodyMesh.position.y = 0.09;
  deskBodyMesh.castShadow = quality.shadows;
  deskBodyMesh.receiveShadow = quality.shadows;

  // Terracotta Stone Countertop Slab + Champagne Gold Bevel Trim (y = 0.93 .. 1.01)
  const deskTopMesh = new THREE.Mesh(
    track(createPillExtrudeGeometry(deskW + 0.08, deskD + 0.08, 0.075, 16)),
    terracottaStoneMat,
  );
  deskTopMesh.position.y = 0.945;
  deskTopMesh.castShadow = quality.shadows;
  deskTopMesh.receiveShadow = quality.shadows;

  const deskGoldRim = new THREE.Mesh(
    track(createPillExtrudeGeometry(deskW + 0.1, deskD + 0.1, 0.022, 16)),
    champagneGoldMat,
  );
  deskGoldRim.position.y = 0.925;

  deskMeshes.push(plinthMesh, deskBodyMesh, deskTopMesh, deskGoldRim);
  deskGroup.add(plinthMesh, deskBodyMesh, deskTopMesh, deskGoldRim);

  // Two Recessed Terracotta Arch Niches on Front-Left Desk Facade (Images 1 & 2!)
  const archHalfCylGeo = track(
    new THREE.CylinderGeometry(0.32, 0.32, 0.16, 16, 1, false, -Math.PI / 2, Math.PI),
  );
  const archRimTorusGeo = track(new THREE.TorusGeometry(0.33, 0.018, 8, 18, Math.PI));
  [-1.95, -1.12].forEach((ax) => {
    // Lower rectangular terracotta niche recess
    const rectNiche = addBox(0.64, 0.48, 0.16, ax, 0.33, deskD / 2 - 0.05, terracottaPlasterMat, false, true, deskGroup);
    // Arched terracotta crown
    const archCrown = new THREE.Mesh(archHalfCylGeo, terracottaPlasterMat);
    archCrown.rotation.set(-Math.PI / 2, 0, 0);
    archCrown.position.set(ax, 0.57, deskD / 2 - 0.05);
    // Subtle champagne-gold arch reveal
    const archTrim = new THREE.Mesh(archRimTorusGeo, champagneGoldMat);
    archTrim.position.set(ax, 0.57, deskD / 2 + 0.018);

    deskGroup.add(archCrown, archTrim);
    deskMeshes.push(rectNiche, archCrown, archTrim);
  });

  // Sculpted Terracotta Crescent / Bowl Niche Detail on Front-Right Desk Facade (Images 1 & 2!)
  const bowlOuter = new THREE.Mesh(
    track(
      new THREE.CylinderGeometry(0.56, 0.46, 0.16, 20, 1, false, -Math.PI / 2, Math.PI),
    ),
    terracottaPlasterMat,
  );
  bowlOuter.rotation.set(Math.PI / 2, 0, 0);
  bowlOuter.position.set(1.88, 0.92, deskD / 2 - 0.04);
  const bowlRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.56, 0.02, 8, 22, Math.PI)),
    champagneGoldMat,
  );
  bowlRim.rotation.z = Math.PI;
  bowlRim.position.set(1.88, 0.92, deskD / 2 + 0.02);
  deskGroup.add(bowlOuter, bowlRim);
  deskMeshes.push(bowlOuter, bowlRim);

  // Subtle Front-Center HETNARIYA.DEV Desk Engraving Plaque
  const deskSignTex = createLuxuryBrandTexture(
    track,
    "RECEPTION",
    "HETNARIYA.DEV · HEADQUARTERS",
    null,
    PALETTE.darkBrownHex,
    PALETTE.bronzeHex,
    PALETTE.champagneHex,
    640,
    180,
    false,
  );
  const deskSignMat = track(
    new THREE.MeshBasicMaterial({ map: deskSignTex, transparent: true }),
  );
  const deskSignFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.52, 0.42)),
    deskSignMat,
  );
  deskSignFace.position.set(0.28, 0.55, deskD / 2 + 0.018);
  deskGroup.add(deskSignFace);
  deskMeshes.push(deskSignFace);

  // Clean Professional Computer Setup (Offset Left-Center to Keep Receptionist Clear)
  const deskMatPad = addBox(0.95, 0.014, 0.44, -1.32, 1.025, 0.04, darkWarmBrownMat, false, true, deskGroup);
  const laptopBase = addBox(0.42, 0.02, 0.28, -1.62, 1.04, 0.05, champagneGoldMat, true, false, deskGroup);
  const laptopScreen = addBox(0.42, 0.27, 0.018, -1.62, 1.16, -0.09, darkWarmBrownMat, true, false, deskGroup);
  laptopScreen.rotation.x = -0.2;

  const monStand = addBox(0.08, 0.22, 0.06, -0.95, 1.12, -0.18, champagneGoldMat, false, false, deskGroup);
  const monBase = addBox(0.24, 0.018, 0.16, -0.95, 1.03, -0.16, champagneGoldMat, false, false, deskGroup);
  const monPanel = addBox(0.76, 0.42, 0.03, -0.95, 1.32, -0.16, darkWarmBrownMat, true, false, deskGroup);
  monPanel.rotation.y = 0.22;
  const monGlow = addBox(0.71, 0.37, 0.01, -0.95, 1.32, -0.175, warmCoveGlowMat, false, false, deskGroup);
  monGlow.rotation.y = 0.22;

  // Minimalist desk accessories (right-center visitor counter pad & ceramic vessel)
  addBox(0.32, 0.016, 0.22, 1.25, 1.03, 0.1, sandBeigeMat, false, false, deskGroup);
  const deskBowl = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.09, 0.07, 0.12, 12)),
    ivoryStoneMat,
  );
  deskBowl.position.set(2.15, 1.08, -0.05);
  deskGroup.add(deskBowl);

  deskMeshes.push(deskMatPad, laptopBase, laptopScreen, monStand, monBase, monPanel);

  // Contoured Ivory & Champagne Gold Ergonomic Receptionist Chair (grounded at y = 0.10 directly behind Receptionist)
  const lobbyFurniture = createLuxuryFurnitureFactory(quality, track);
  lobbyFurniture.buildExecutiveChair({
    x: 0,
    y: 0.1,
    z: -5.2,
    rotY: 0,
    outerMat: ivoryStoneMat,
    cushionMat: sandBeigeMat,
    metalMat: champagneGoldMat,
    highBack: false,
    parent: lobbyGroup,
  });

  // 3D Receptionist positioned cleanly behind center of desk
  const receptionist = createReceptionistAvatar(lobbyGroup, ctx, quality, {
    x: 0,
    y: 0.1,
    z: -4.92,
    rotY: 0,
  });

  deskMeshes.forEach((m) => {
    m.userData = { interactionType: "receptionist" };
  });
  interactiveMeshes.push(...deskMeshes, ...receptionist.interactiveParts);

  // ========================
  // 6. LUXURY WAITING LOUNGES (Curved Sectional, Rounded Armchairs & Marble Coffee Tables)
  // ========================
  buildLuxuryWaitingLounges({
    lobbyGroup,
    track,
    quality,
    materials: {
      ivoryStoneMat,
      ivoryFabricMat,
      sandBeigeMat,
      sandFabricMat,
      terracottaStoneMat,
      warmBronzeMat,
      champagneGoldMat,
      darkWarmBrownMat,
      chandelierGlassMat,
      marbleFloorMat,
    },
    createPillExtrudeGeometry,
    addBox,
  });

  // ========================
  // 7. ARCHITECTURAL TROPICAL INDOOR PLANTS IN CERAMIC PLANTERS (Images 1 & 2)
  // ========================
  const plantCoords = [
    [-4.9, -6.55],
    [4.95, -6.55],
    [-9.25, 4.95],
    [9.25, 4.65],
  ];
  const ceramicPotGeo = track(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 14));
  const ceramicRimGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 14));
  const soilDiskGeo = track(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 12));
  const stemGeo = track(new THREE.CylinderGeometry(0.022, 0.028, 1, 6));
  const leafBladeGeo = track(new THREE.SphereGeometry(0.22, 8, 6));
  leafBladeGeo.scale(0.65, 1.85, 0.12);

  plantCoords.forEach(([px, pz], pIdx) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0.1, pz);
    lobbyGroup.add(pGroup);

    const pot = new THREE.Mesh(ceramicPotGeo, ivoryStoneMat);
    pot.position.y = 0.26;
    pot.castShadow = quality.shadows;
    const rim = new THREE.Mesh(ceramicRimGeo, sandBeigeMat);
    rim.position.y = 0.52;
    const soil = new THREE.Mesh(soilDiskGeo, darkWarmBrownMat);
    soil.position.y = 0.53;
    pGroup.add(pot, rim, soil);

    // 5 fanned tropical botanical stems & broad sculpted leaves
    for (let b = 0; b < 5; b++) {
      const yaw = (b / 5) * Math.PI * 2 + pIdx * 0.8;
      const tilt = 0.24 + (b % 3) * 0.12;
      const stemLen = 0.82 + (b % 3) * 0.22;

      const branch = new THREE.Group();
      branch.rotation.y = yaw;
      branch.position.y = 0.52;

      const stem = new THREE.Mesh(stemGeo, foliageDeepMat);
      stem.scale.set(1, stemLen, 1);
      stem.position.set(Math.sin(tilt) * stemLen * 0.5, Math.cos(tilt) * stemLen * 0.5, 0);
      stem.rotation.z = -tilt;

      const leaf = new THREE.Mesh(leafBladeGeo, b % 2 === 0 ? foliageLeafMat : foliageDeepMat);
      leaf.position.set(Math.sin(tilt) * stemLen * 0.98, Math.cos(tilt) * stemLen * 0.98 + 0.12, 0);
      leaf.rotation.z = -tilt - 0.38;
      leaf.rotation.y = Math.PI / 2;

      branch.add(stem, leaf);
      pGroup.add(branch);
    }
  });

  // ========================
  // 8. FLOOR 1 WALK COLLIDERS & 3D CAMERA OCCLUDERS (Layer: "floor1")
  // ========================
  if (collisionSystem) {
    // Perimeter Lobby Walls (x in [-10.35, +10.25], z in [-7.4, +5.8])
    // Note: West Elevator Portal & Cabin colliders are registered in ElevatorFloorPanel.js under "floor1"
    collisionSystem.addBox(10.15, 11.4, -8.5, 6.4, "lobby-wall-east", "floor1");
    collisionSystem.addBox(-11.4, -10.22, -8.5, 6.4, "lobby-wall-west-outer", "floor1");
    collisionSystem.addBox(-10.5, -8.8, 0.35, 0.8, "lobby-elev-return-s", "floor1");
    collisionSystem.addBox(-10.5, -8.8, -5.95, -5.55, "lobby-elev-return-n", "floor1");
    collisionSystem.addBox(-10.5, 10.6, -8.2, -7.35, "lobby-wall-north", "floor1");

    // Enlarged Curved Reception Desk + Receptionist Zone (generous aisles left & right!)
    collisionSystem.addBox(-3.45, 3.45, -5.8, -3.0, "reception-desk-zone", "floor1");

    // Right & Left Luxury Waiting Lounges (individual furniture bounds preserve walking aisles)
    collisionSystem.addBox(7.25, 9.15, -1.95, 2.55, "lounge-right-sectional", "floor1");
    collisionSystem.addBox(5.9, 7.35, 0.0, 1.05, "lounge-right-coffee", "floor1");
    collisionSystem.addBox(5.0, 6.1, -1.52, -0.44, "lounge-right-chair-n", "floor1");
    collisionSystem.addBox(5.0, 6.1, 1.44, 2.52, "lounge-right-chair-s", "floor1");
    collisionSystem.addBox(-8.55, -7.15, 1.75, 4.45, "lounge-left-loveseat", "floor1");
    collisionSystem.addBox(-6.8, -5.65, 2.52, 3.68, "lounge-left-coffee", "floor1");

    // Tropical Ceramic Planters
    plantCoords.forEach(([px, pz], idx) => {
      collisionSystem.addBox(px - 0.45, px + 0.45, pz - 0.45, pz + 0.45, `lobby-plant-${idx}`, "floor1");
    });

    // 3D Camera Occluders (Floor 1 Ceiling, Perimeter Walls, Feature Wall, Enlarged Desk & Lounge Furniture)
    collisionSystem.addCameraBox(-10.6, 10.6, 4.15, 4.55, -9.6, 6.0, "cam-lobby-ceiling", "floor1");
    collisionSystem.addCameraBox(10.18, 11.6, 0, 4.5, -8.5, 6.2, "cam-lobby-wall-e", "floor1");
    collisionSystem.addCameraBox(-11.6, -10.22, 0, 4.5, -8.5, 6.2, "cam-lobby-wall-w", "floor1");
    collisionSystem.addCameraBox(-10.6, 10.6, 0, 4.5, -8.2, -7.3, "cam-lobby-feature-wall", "floor1");
    collisionSystem.addCameraBox(-3.3, 3.3, 0, 1.15, -4.55, -3.05, "cam-reception-desk", "floor1");
    collisionSystem.addCameraBox(7.25, 9.15, 0, 0.85, -1.95, 2.55, "cam-lounge-right-sec", "floor1");
    collisionSystem.addCameraBox(5.9, 7.35, 0, 0.45, 0.0, 1.05, "cam-lounge-right-coffee", "floor1");
    collisionSystem.addCameraBox(5.05, 6.05, 0, 0.82, -1.48, -0.48, "cam-lounge-right-chair-n", "floor1");
    collisionSystem.addCameraBox(5.05, 6.05, 0, 0.82, 1.48, 2.48, "cam-lounge-right-chair-s", "floor1");
    collisionSystem.addCameraBox(-8.55, -7.15, 0, 0.82, 1.75, 4.45, "cam-lounge-left-loveseat", "floor1");
    collisionSystem.addCameraBox(-6.8, -5.65, 0, 0.45, 2.52, 3.68, "cam-lounge-left-coffee", "floor1");
  }

  return {
    lobbyGroup,
    receptionist,
    receptionMeshes: deskMeshes,
    interactiveMeshes,
    receptionCenter: { x: 0, z: -2.1 },
    elevatorAlcoveCenter: { x: f1Elev.outsideBoardPos.x, z: f1Elev.outsideBoardPos.z },
  };
}
