import * as THREE from "three";
import { HQ_CONFIG } from "../config/hqConfig";
import { buildDistrictSurroundings } from "./buildDistrictSurroundings";

/**
 * Generates crisp distortion-free architectural signage at any exact target aspect ratio.
 */
function createFasciaSignTexture(track, mainText, subText, width = 1024, height = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#17222f";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#8aa0b5";
  ctx.lineWidth = Math.max(3, Math.round(height * 0.04));
  ctx.strokeRect(4, 4, width - 8, height - 8);

  ctx.fillStyle = "#eef5fc";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const mainPx = Math.round(height * (subText ? 0.44 : 0.56));
  ctx.font = `700 ${mainPx}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText(mainText, width / 2, subText ? height * 0.38 : height * 0.5);

  if (subText) {
    ctx.fillStyle = "#9cb4c9";
    const subPx = Math.round(height * 0.2);
    ctx.font = `600 ${subPx}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(subText, width / 2, height * 0.74);
  }

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates subtle large-format honed granite architectural plaza paver texture
 * cleanly in memory without external assets.
 */
function createPlazaTileTexture(track, bgHex, altHex, groutHex, repeatX, repeatY) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = altHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a rounded-chamfer rectangular THREE.Shape centered on (0, 0) in XY
 * (mapped to XZ after X-axis rotation -PI/2). Matches IMAGE 2's curved corners.
 */
function createRoundedFootprintShape(width, depth, radius) {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.45, hd * 0.45);
  const shape = new THREE.Shape();

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  return shape;
}

/**
 * Extrudes a rounded architectural ribbon/slab into XZ coordinates (y = 0 .. height).
 */
function createRoundedExtrudedGeometry(width, depth, radius, height, curveSegments = 5) {
  const shape = createRoundedFootprintShape(width, depth, radius);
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
 * Builds the photorealistic 10-Floor Modern Blue-Grey Glass Corporate Headquarters
 * matched to the architectural reference:
 * - Curved/chamfered corner curtain-wall facade with continuous silver horizontal floor bands
 * - Reflective blue-grey glass glazing with internal depth & selective office light pockets
 * - Fine vertical aluminum mullions + twin outer structural wing blades
 * - Chamfered louvered rooftop mechanical penthouse crown & HETNARIYA.DEV branding
 * - Deep glazed ground lobby podium with crisp silver entrance canopy & double glass doors
 * - Preserves all entrance collisions, doors, Floor 1 Lobby interior, and lazy floor swaps.
 */
export function buildBuildingExterior(scene, ctx, quality, collisionSystem) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();
  const interactiveMeshes = [];
  const isHighOrMedium = quality.tier !== "low";

  const exteriorGroup = new THREE.Group();
  scene.add(exteriorGroup);

  const unitBoxGeo = track(new THREE.BoxGeometry(1, 1, 1));

  const addStaticBox = (
    w,
    h,
    d,
    x,
    y,
    z,
    mat,
    cast = true,
    receive = true,
    targetParent = exteriorGroup,
  ) => {
    const mesh = new THREE.Mesh(unitBoxGeo, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    targetParent.add(mesh);
    return mesh;
  };

  // ========================
  // 0. ARCHITECTURAL PBR CURTAIN-WALL & PLAZA MATERIALS
  // ========================
  const plazaTex = createPlazaTileTexture(
    track,
    "#7e8894",
    "#77818d",
    "#626c78",
    14,
    13,
  );
  const walkwayTex = createPlazaTileTexture(
    track,
    "#96a0ac",
    "#8e98a4",
    "#737e8a",
    3,
    8,
  );

  const plazaPavingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: plazaTex,
      roughness: 0.78,
      metalness: 0.05,
    }),
  );

  const runwayStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: walkwayTex,
      roughness: 0.68,
      metalness: 0.06,
    }),
  );

  // Gleaming Ice Silver aluminum for horizontal floor ribbons & wing blades (IMAGE 2)
  const silverAluminumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe3ebf2,
      roughness: 0.22,
      metalness: 0.72,
      envMapIntensity: isHighOrMedium ? 1.55 : 0.75,
    }),
  );

  const recessedRevealMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a2532,
      roughness: 0.44,
      metalness: 0.56,
      envMapIntensity: 0.9,
    }),
  );

  const fineMullionMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x99adc0,
      roughness: 0.26,
      metalness: 0.72,
      envMapIntensity: isHighOrMedium ? 1.35 : 0.7,
    }),
  );

  // Deep architectural interior core visible behind translucent vision glass
  const darkCavityMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x081019,
      roughness: 0.78,
      metalness: 0.14,
    }),
  );

  // Realistic interior lit ceiling bays (soft warm & twilight office glow behind glass)
  const createInteriorBayTexture = (topCol, botCol) => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 64;
    const g2 = c.getContext("2d");
    if (g2) {
      const gr = g2.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0.0, topCol);
      gr.addColorStop(0.45, botCol);
      gr.addColorStop(1.0, "#121a24");
      g2.fillStyle = gr;
      g2.fillRect(0, 0, 128, 64);
      g2.fillStyle = "rgba(18, 28, 40, 0.35)";
      g2.fillRect(40, 0, 4, 64);
      g2.fillRect(84, 0, 4, 64);
    }
    const tx = track(new THREE.CanvasTexture(c));
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  };
  const warmOfficeBayMat = track(
    new THREE.MeshBasicMaterial({
      map: createInteriorBayTexture("#ffe5bc", "#9c7b52"),
    }),
  );
  const officeBayGlowMat = track(
    new THREE.MeshBasicMaterial({
      map: createInteriorBayTexture("#cce5f7", "#487494"),
    }),
  );

  // Signature IMAGE 1 reflective deep sapphire-slate dusk curtain-wall glass
  const curtainGlassMat = isHighOrMedium
    ? track(
        new THREE.MeshPhysicalMaterial({
          color: 0x2b5076,
          roughness: 0.04,
          metalness: 0.24,
          clearcoat: 1.0,
          clearcoatRoughness: 0.025,
          reflectivity: 1.0,
          envMapIntensity: 2.65,
          transparent: true,
          opacity: 0.58,
        }),
      )
    : track(
        new THREE.MeshStandardMaterial({
          color: 0x2e5074,
          roughness: 0.16,
          metalness: 0.56,
        }),
      );

  const lobbyClearGlassMat = isHighOrMedium
    ? track(
        new THREE.MeshPhysicalMaterial({
          color: 0x9fc0de,
          roughness: 0.05,
          metalness: 0.14,
          clearcoat: 0.95,
          clearcoatRoughness: 0.04,
          reflectivity: 0.95,
          envMapIntensity: 1.6,
          transparent: true,
          opacity: 0.3,
        }),
      )
    : mats.glass;

  // ========================
  // 1. HONED GRANITE HQ PLAZA & ENTRANCE PROMENADE
  // ========================
  // Crisp central HQ courtyard boundary (x in [-18..+18], z in [-18..+26]) cleanly meeting left avenue & right parking
  addStaticBox(36, 0.14, 44, 0, 0.01, 4, plazaPavingMat, false, true);
  // Central honed granite approach promenade leading to glass doors & front zebra crossing
  addStaticBox(8.6, 0.06, 20.5, 0, 0.065, 15.8, runwayStoneMat, false, true);
  addStaticBox(0.22, 0.075, 20.6, -4.4, 0.065, 15.8, silverAluminumMat, false, true);
  addStaticBox(0.22, 0.075, 20.6, 4.4, 0.065, 15.8, silverAluminumMat, false, true);

  // Subtle warm interior lobby perimeter glow visible through transparent ground-floor glazing at dusk
  if (isHighOrMedium) {
    const lobbyDuskWarmth = new THREE.PointLight(0xffcb86, 22, 16, 1.5);
    lobbyDuskWarmth.position.set(0, 3.1, 4.2);
    exteriorGroup.add(lobbyDuskWarmth);
  }
  const warmAtriumCoveMat = track(new THREE.MeshBasicMaterial({ color: 0xffd59c }));
  addStaticBox(7.2, 0.14, 0.18, -6.55, 4.18, 5.4, warmAtriumCoveMat, false, false);
  addStaticBox(7.2, 0.14, 0.18, 6.55, 4.18, 5.4, warmAtriumCoveMat, false, false);

  // ========================
  // 2. CURVED-CORNER 10-FLOOR BUILDING GEOMETRY (Matches IMAGE 2 Silhouette)
  // ========================
  const W = HQ_CONFIG.buildingWidth; // 23.2 (x in [-11.6, +11.6])
  const D = HQ_CONFIG.buildingDepth; // 16.4 (z in [-10.2, +6.2])
  const cz = HQ_CONFIG.buildingCenterZ; // -2
  const cornerR = 1.55;
  const floor1H = HQ_CONFIG.groundFloorHeight; // 4.6
  const upperH = HQ_CONFIG.upperFloorHeight; // 3.35
  const totalUpper = HQ_CONFIG.totalFloors - 1; // 9 upper floors (Floors 2..10)
  const upperSpanH = totalUpper * upperH; // 30.15
  const roofBaseY = floor1H + upperSpanH; // 34.75

  // Ground side & rear structural podium enclosing Floor 1 Lobby
  addStaticBox(0.48, floor1H, D - cornerR * 1.8, -W / 2 + 0.28, floor1H / 2, cz, recessedRevealMat);
  addStaticBox(0.48, floor1H, D - cornerR * 1.8, W / 2 - 0.28, floor1H / 2, cz, recessedRevealMat);
  addStaticBox(W - cornerR * 1.8, floor1H, 0.48, 0, floor1H / 2, cz - D / 2 + 0.28, recessedRevealMat);

  // Curved Corner Ground Podium Piers & Tall Deep-Glazed Ground Lobby Flanks (z = 6.0)
  [-6.55, 6.55].forEach((wingX) => {
    addStaticBox(8.35, 0.26, 0.3, wingX, 0.17, 6.02, recessedRevealMat);
    addStaticBox(8.35, 0.14, 0.32, wingX, floor1H - 0.08, 6.02, silverAluminumMat);
    addStaticBox(8.2, floor1H - 0.46, 0.08, wingX, 2.34, 6.02, lobbyClearGlassMat, false, false);
    addStaticBox(8.25, 0.06, 0.16, wingX, 3.36, 6.02, fineMullionMat);
  });

  // Entrance Glass Transom Header above Dual Sliding Doors (z = 6.0)
  addStaticBox(4.7, 0.12, 0.34, 0, 3.36, 6.02, silverAluminumMat);
  addStaticBox(4.6, 1.06, 0.08, 0, 3.92, 6.02, lobbyClearGlassMat, false, false);
  addStaticBox(4.8, 0.16, 0.38, 0, floor1H - 0.08, 6.02, silverAluminumMat);

  // Fine Ground-Floor Dark-Metallic Structural Mullions Framing Tall Lobby Glass
  [-10.6, -8.85, -7.1, -5.35, -3.6, -2.35, 2.35, 3.6, 5.35, 7.1, 8.85, 10.6].forEach((mx) => {
    addStaticBox(0.14, floor1H - 0.1, 0.28, mx, floor1H / 2, 6.04, fineMullionMat);
  });

  // Inner Dark Recessed Structural Core (Floors 2..10, recessed inside curved glass)
  const innerCoreGeo = track(
    createRoundedExtrudedGeometry(W - 0.85, D - 0.85, Math.max(0.6, cornerR - 0.42), upperSpanH, 4),
  );
  const innerCore = new THREE.Mesh(innerCoreGeo, darkCavityMat);
  innerCore.position.set(0, floor1H, cz);
  innerCore.castShadow = quality.shadows;
  exteriorGroup.add(innerCore);

  // Selective Warm & Soft-Sky Illuminated Office Pockets Inside Floors 2..10 (matches IMAGE 1 dusk contrast!)
  const pocketGeo = track(new THREE.BoxGeometry(1, 1.55, 0.1));
  const warmPocketSpecs = [
    [1, -5.6, 6.2, "front"],
    [2, 2.2, 6.8, "front"],
    [3, -4.2, 6.0, "front"],
    [5, -3.2, 5.6, "front"],
    [8, 3.8, 5.4, "front"],
    [2, 0.2, 4.2, "left"],
    [5, -1.6, 4.8, "right"],
  ];
  const coolPocketSpecs = [
    [4, 4.2, 4.8, "front"],
    [6, -0.8, 4.4, "front"],
    [7, -4.6, 4.2, "front"],
    [7, 1.2, 4.2, "left"],
  ];
  const placePocketMesh = (specs, mat) => {
    const inst = new THREE.InstancedMesh(pocketGeo, mat, specs.length);
    specs.forEach(([fIdx, posCoord, pWidth, side], idx) => {
      const py = floor1H + fIdx * upperH + 1.85;
      if (side === "front") {
        dummy.position.set(posCoord, py, cz + D / 2 - 0.36);
        dummy.rotation.set(0, 0, 0);
      } else if (side === "left") {
        dummy.position.set(-W / 2 + 0.36, py, cz + posCoord);
        dummy.rotation.set(0, Math.PI / 2, 0);
      } else {
        dummy.position.set(W / 2 - 0.36, py, cz + posCoord);
        dummy.rotation.set(0, Math.PI / 2, 0);
      }
      dummy.scale.set(pWidth, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(inst);
  };
  placePocketMesh(warmPocketSpecs, warmOfficeBayMat);
  placePocketMesh(coolPocketSpecs, officeBayGlowMat);

  // Curved Continuous Vision-Glass Curtain Wall Bands (one clean extruded band per upper floor)
  const glassBandGeo = track(
    createRoundedExtrudedGeometry(W - 0.26, D - 0.26, Math.max(0.8, cornerR - 0.13), upperH - 0.56, 6),
  );
  const glassBands = new THREE.InstancedMesh(glassBandGeo, curtainGlassMat, totalUpper);
  for (let f = 0; f < totalUpper; f++) {
    dummy.position.set(0, floor1H + f * upperH + 0.08, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    glassBands.setMatrixAt(f, dummy.matrix);
  }
  glassBands.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(glassBands);

  // Continuous Gleaming Silver-Aluminum Horizontal Floor Bands (wraps curved corners!)
  const slabBandGeo = track(
    createRoundedExtrudedGeometry(W + 0.16, D + 0.16, cornerR + 0.08, 0.44, 6),
  );
  const shadowRevealGeo = track(
    createRoundedExtrudedGeometry(W - 0.04, D - 0.04, cornerR - 0.02, 0.14, 6),
  );
  const totalBands = HQ_CONFIG.totalFloors; // Above Floors 1..10
  const silverFloorBands = new THREE.InstancedMesh(slabBandGeo, silverAluminumMat, totalBands);
  const shadowReveals = new THREE.InstancedMesh(shadowRevealGeo, recessedRevealMat, totalBands);
  silverFloorBands.castShadow = quality.shadows;

  for (let f = 0; f < totalBands; f++) {
    const bandY = floor1H + f * upperH - 0.28;
    dummy.position.set(0, bandY, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    shadowReveals.setMatrixAt(f, dummy.matrix);

    dummy.position.set(0, bandY - 0.18, cz);
    dummy.updateMatrix();
    silverFloorBands.setMatrixAt(f, dummy.matrix);
  }
  silverFloorBands.instanceMatrix.needsUpdate = true;
  shadowReveals.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(shadowReveals, silverFloorBands);

  // Delicate Fine Vertical Curtain-Wall Mullions (dense 1.05m IMAGE 2 rhythm + curved corners + flanks)
  const mullionList = [];
  // Front & rear flat glazing rhythm (1.05m pitch across x in [-9.8..+9.8])
  for (let mx = -9.975; mx <= 10.0; mx += 1.05) {
    mullionList.push({ x: mx, z: cz + D / 2 - 0.11, ry: 0 });
    mullionList.push({ x: mx, z: cz - D / 2 + 0.11, ry: 0 });
  }
  // Curved corner mullions (4 fine radial divisions per rounded corner matching IMAGE 2 corners)
  const cornerArcR = cornerR - 0.12;
  const cornerCenters = [
    { cx: W / 2 - 0.13 - cornerArcR, cz: cz + D / 2 - 0.13 - cornerArcR, a0: 0, a1: Math.PI / 2 },
    { cx: -W / 2 + 0.13 + cornerArcR, cz: cz + D / 2 - 0.13 - cornerArcR, a0: Math.PI / 2, a1: Math.PI },
    { cx: -W / 2 + 0.13 + cornerArcR, cz: cz - D / 2 + 0.13 + cornerArcR, a0: Math.PI, a1: Math.PI * 1.5 },
    { cx: W / 2 - 0.13 - cornerArcR, cz: cz - D / 2 + 0.13 + cornerArcR, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ];
  cornerCenters.forEach(({ cx, cz: ccz, a0, a1 }) => {
    [0.2, 0.4, 0.6, 0.8].forEach((t) => {
      const a = a0 + (a1 - a0) * t;
      mullionList.push({
        x: cx + Math.cos(a) * cornerArcR,
        z: ccz + Math.sin(a) * cornerArcR,
        ry: -a,
      });
    });
  });
  // Side flank fine glazing divisions
  for (let mz = cz - D / 2 + 2.1; mz <= cz + D / 2 - 2.05; mz += 1.2) {
    mullionList.push({ x: -W / 2 + 0.11, z: mz, ry: Math.PI / 2 });
    mullionList.push({ x: W / 2 - 0.11, z: mz, ry: Math.PI / 2 });
  }

  const fineMullionGeo = track(new THREE.BoxGeometry(0.048, upperSpanH, 0.08));
  const fineMullions = new THREE.InstancedMesh(
    fineMullionGeo,
    fineMullionMat,
    mullionList.length,
  );
  mullionList.forEach(({ x, z, ry }, idx) => {
    dummy.position.set(x, floor1H + upperSpanH / 2 - 0.25, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    fineMullions.setMatrixAt(idx, dummy.matrix);
  });
  fineMullions.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(fineMullions);

  // Subtle Mid-Floor Fine Transom Lines (High & Medium only — preserves crisp IMAGE 2 double-pane rhythm)
  if (isHighOrMedium) {
    const fineTransomGeo = track(
      createRoundedExtrudedGeometry(W - 0.18, D - 0.18, cornerR - 0.09, 0.055, 7),
    );
    const fineTransoms = new THREE.InstancedMesh(fineTransomGeo, fineMullionMat, totalUpper);
    for (let f = 0; f < totalUpper; f++) {
      dummy.position.set(0, floor1H + f * upperH + 1.82, cz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      fineTransoms.setMatrixAt(f, dummy.matrix);
    }
    fineTransoms.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(fineTransoms);
  }

  // Twin Signature Outer Structural Silver Wing Blades Framing Full Left/Right Tower Edges (IMAGE 2!)
  [-W / 2 - 0.12, W / 2 + 0.12].forEach((wx) => {
    const wingH = roofBaseY + 2.85;
    addStaticBox(0.36, wingH, 3.8, wx, wingH / 2, cz - 0.4, silverAluminumMat, true, true);
    addStaticBox(0.4, 0.22, 3.95, wx, wingH + 0.1, cz - 0.4, fineMullionMat, false, false);
  });

  // ========================
  // 3. CHAMFERED ROOFTOP LOUVERED CROWN & INTEGRATED HETNARIYA.DEV BRANDING
  // ========================
  // Open continuous louvered penthouse screen framing the tower top (IMAGE 2!)
  const roofRingGeo = track(
    createRoundedExtrudedGeometry(W - 0.35, D - 0.35, cornerR - 0.15, 0.22, 7),
  );
  const roofRingTop = new THREE.Mesh(roofRingGeo, silverAluminumMat);
  roofRingTop.position.set(0, roofBaseY + 2.05, cz);
  exteriorGroup.add(roofRingTop);

  const roofCoreGeo = track(
    createRoundedExtrudedGeometry(W - 2.8, D - 2.8, Math.max(0.6, cornerR - 0.5), 1.92, 5),
  );
  const roofCore = new THREE.Mesh(roofCoreGeo, darkCavityMat);
  roofCore.position.set(0, roofBaseY + 0.12, cz);
  exteriorGroup.add(roofCore);

  // Louvered Vertical Mechanical Roof Screen Wrapping Perimeter Continuously
  const roofLouverCoords = [];
  for (let lx = -9.9; lx <= 9.95; lx += 0.52) {
    roofLouverCoords.push([lx, roofBaseY + 1.12, cz + D / 2 - 0.24, 0]);
    roofLouverCoords.push([lx, roofBaseY + 1.12, cz - D / 2 + 0.24, 0]);
  }
  for (let lz = cz - D / 2 + 1.7; lz <= cz + D / 2 - 1.65; lz += 0.55) {
    roofLouverCoords.push([-W / 2 + 0.24, roofBaseY + 1.12, lz, Math.PI / 2]);
    roofLouverCoords.push([W / 2 - 0.24, roofBaseY + 1.12, lz, Math.PI / 2]);
  }
  const roofLouverGeo = track(new THREE.BoxGeometry(0.07, 1.92, 0.14));
  const roofLouvers = new THREE.InstancedMesh(
    roofLouverGeo,
    silverAluminumMat,
    roofLouverCoords.length,
  );
  roofLouverCoords.forEach(([lx, ly, lz, ry], idx) => {
    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    roofLouvers.setMatrixAt(idx, dummy.matrix);
  });
  roofLouvers.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(roofLouvers);

  // Integrated Crown Identity Plaque Nested Cleanly Inside Open Louvered Penthouse Front (IMAGE 1!)
  addStaticBox(8.2, 1.18, 0.22, 0, roofBaseY + 1.12, cz + D / 2 - 0.1, recessedRevealMat);
  addStaticBox(8.36, 0.08, 0.26, 0, roofBaseY + 1.72, cz + D / 2 - 0.1, silverAluminumMat);
  const roofSignTex = createFasciaSignTexture(
    track,
    "HETNARIYA.DEV",
    "CORPORATE HEADQUARTERS",
    1024,
    128,
  );
  const roofSignMat = track(new THREE.MeshBasicMaterial({ map: roofSignTex }));
  const roofSign = new THREE.Mesh(track(new THREE.PlaneGeometry(7.84, 0.98)), roofSignMat);
  roofSign.position.set(0, roofBaseY + 1.12, cz + D / 2 + 0.03);
  exteriorGroup.add(roofSign);

  // ========================
  // 4. CRISP SILVER ENTRANCE CANOPY, BRANDING & SLIDING GLASS DOORS (Matches IMAGE 2 Base)
  // ========================
  // Clean silver architectural box canopy projecting cleanly over entrance (z = 6.0 -> 9.45)
  addStaticBox(9.2, 0.56, 3.55, 0, 3.76, 7.72, silverAluminumMat);
  addStaticBox(9.32, 0.08, 3.65, 0, 4.06, 7.72, mats.iceSilver);
  addStaticBox(5.2, 0.05, 2.0, 0, 3.47, 7.66, mats.ceilingLight, false, false);

  if (isHighOrMedium) {
    // Subtle entrance soffit light — preserves clean stone tone without white walkway glare
    const canopySpot = new THREE.PointLight(0xeef5fc, 1.8, 9, 1.8);
    canopySpot.position.set(0, 3.3, 7.6);
    exteriorGroup.add(canopySpot);
  }

  // Twin Crisp Rectangular Brushed-Silver Canopy Piers (exact collider footprint x = +-4.1, z = 9.15)
  [-4.1, 4.1].forEach((cxPos) => {
    addStaticBox(0.46, 3.58, 0.46, cxPos, 1.79, 9.15, silverAluminumMat);
    addStaticBox(0.54, 0.14, 0.54, cxPos, 0.11, 9.15, recessedRevealMat);
  });

  // Flush Architectural Canopy Fascia Branding (+0.04m clear of backplate front face — zero z-fighting)
  const canopyTex = createFasciaSignTexture(
    track,
    "HETNARIYA.DEV",
    "MAIN ENTRANCE · 10 FLOORS",
    1024,
    128,
  );
  const canopySignMat = track(new THREE.MeshBasicMaterial({ map: canopyTex }));
  const canopySign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.16, 0.52)),
    canopySignMat,
  );
  canopySign.position.set(0, 3.76, 9.56);
  addStaticBox(4.32, 0.54, 0.08, 0, 3.76, 9.48, recessedRevealMat);
  exteriorGroup.add(canopySign);

  // Animated Two-Leaf Sliding Entrance Glass Doors (z = 6.0, x in [-2.2, +2.2])
  const buildDoorLeaf = (initX) => {
    const group = new THREE.Group();
    group.position.set(initX, 0.08, 6.02);

    const glassLeaf = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.12, 3.16, 0.08)),
      lobbyClearGlassMat,
    );
    glassLeaf.position.set(0, 1.6, 0);

    const frameTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.16, 0.12, 0.12)),
      silverAluminumMat,
    );
    frameTop.position.set(0, 3.14, 0);

    const frameBot = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.16, 0.14, 0.12)),
      recessedRevealMat,
    );
    frameBot.position.set(0, 0.07, 0);

    const handleBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.065, 0.98, 0.14)),
      mats.iceSilver,
    );
    handleBar.position.set(initX < 0 ? 0.85 : -0.85, 1.2, 0.05);

    [glassLeaf, frameTop, frameBot, handleBar].forEach((m) => {
      m.userData = { interactionType: "entrance_door" };
      interactiveMeshes.push(m);
    });

    group.add(glassLeaf, frameTop, frameBot, handleBar);
    exteriorGroup.add(group);
    return group;
  };

  const leftEntranceDoor = buildDoorLeaf(-1.08);
  const rightEntranceDoor = buildDoorLeaf(1.08);

  // ========================
  // 5. EXTERIOR PLANTERS, SHRUBS, TREES & ARCHITECTURAL BOLLARDS
  // ========================
  const planterBeds = [
    [-7.6, 8.2],
    [7.6, 8.2],
    [-7.6, 17.8],
    [7.6, 17.8],
  ];
  const planterBoxGeo = track(new THREE.BoxGeometry(4.4, 0.56, 2.6));
  const planterRimGeo = track(new THREE.BoxGeometry(4.48, 0.08, 2.68));
  const planterSoilGeo = track(new THREE.BoxGeometry(4.1, 0.58, 2.3));
  const shrubGeo = track(new THREE.DodecahedronGeometry(0.55, 0));

  const planters = new THREE.InstancedMesh(planterBoxGeo, recessedRevealMat, planterBeds.length);
  const planterRims = new THREE.InstancedMesh(planterRimGeo, plazaPavingMat, planterBeds.length);
  const soils = new THREE.InstancedMesh(planterSoilGeo, mats.darkMetal, planterBeds.length);
  const shrubs = new THREE.InstancedMesh(shrubGeo, mats.foliageDark, planterBeds.length * 3);
  planters.castShadow = quality.shadows;

  planterBeds.forEach(([px, pz], idx) => {
    dummy.position.set(px, 0.34, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    planters.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 0.62, pz);
    dummy.updateMatrix();
    planterRims.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 0.36, pz);
    dummy.updateMatrix();
    soils.setMatrixAt(idx, dummy.matrix);

    [-1.15, 0.15, 1.3].forEach((sxOff, sIdx) => {
      dummy.position.set(px + sxOff, 0.82, pz + (sIdx === 1 ? 0.32 : -0.22));
      dummy.rotation.set(0, sIdx * 1.2 + idx * 0.5, 0);
      dummy.scale.set(1.15, 0.72, 0.95);
      dummy.updateMatrix();
      shrubs.setMatrixAt(idx * 3 + sIdx, dummy.matrix);
    });
  });
  planters.instanceMatrix.needsUpdate = true;
  planterRims.instanceMatrix.needsUpdate = true;
  soils.instanceMatrix.needsUpdate = true;
  shrubs.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(planters, planterRims, soils, shrubs);

  const treeCoords = [
    [-16.5, 11.5],
    [-16.5, 20.5],
    [16.5, 11.5],
    [16.5, 20.5],
    [-13.8, 7.8],
    [13.8, 7.8],
    [-13.8, 17.8],
    [13.8, 17.8],
  ];
  const trunkGeo = track(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 8));
  const crownMainGeo = track(new THREE.DodecahedronGeometry(1.38, 1));
  const crownTopGeo = track(new THREE.DodecahedronGeometry(0.96, 1));
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, treeCoords.length);
  const crownsMain = new THREE.InstancedMesh(crownMainGeo, mats.foliageDark, treeCoords.length);
  const crownsTop = new THREE.InstancedMesh(crownTopGeo, mats.foliage, treeCoords.length);
  trunks.castShadow = quality.shadows;
  crownsMain.castShadow = quality.shadows;

  treeCoords.forEach(([tx, tz], idx) => {
    const baseY = 0.08;
    dummy.position.set(tx, baseY + 1.05, tz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, baseY + 2.65, tz);
    dummy.updateMatrix();
    crownsMain.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx + 0.12, baseY + 3.55, tz - 0.1);
    dummy.updateMatrix();
    crownsTop.setMatrixAt(idx, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  crownsMain.instanceMatrix.needsUpdate = true;
  crownsTop.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(trunks, crownsMain, crownsTop);

  // Avenue Light Bollards along entrance runway (warm dusk architectural glow)
  const warmBollardMat = track(new THREE.MeshBasicMaterial({ color: 0xffd596 }));
  const lampCoords = [
    [-4.6, 12.2],
    [4.6, 12.2],
    [-4.6, 18.8],
    [4.6, 18.8],
    [-12, 25.5],
    [12, 25.5],
  ];
  const poleGeo = track(new THREE.BoxGeometry(0.2, 1.75, 0.2));
  const headGeo = track(new THREE.BoxGeometry(0.42, 0.1, 0.42));
  const lensGeo = track(new THREE.BoxGeometry(0.32, 0.14, 0.32));
  const poles = new THREE.InstancedMesh(poleGeo, recessedRevealMat, lampCoords.length);
  const heads = new THREE.InstancedMesh(headGeo, silverAluminumMat, lampCoords.length);
  const lenses = new THREE.InstancedMesh(lensGeo, warmBollardMat, lampCoords.length);
  lampCoords.forEach(([lx, lz], idx) => {
    dummy.position.set(lx, 0.94, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx, 1.86, lz);
    dummy.updateMatrix();
    heads.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx, 1.76, lz);
    dummy.updateMatrix();
    lenses.setMatrixAt(idx, dummy.matrix);
  });
  poles.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;
  lenses.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(poles, heads, lenses);

  // ========================
  // 5B. CORPORATE DISTRICT SURROUNDINGS (Parking, Boulevard, Neighbors, Streetlights, Dusk Flora)
  // ========================
  buildDistrictSurroundings(exteriorGroup, ctx, quality, collisionSystem, {
    unitBoxGeo,
    silverAluminumMat,
    recessedRevealMat,
    plazaPavingMat,
  });

  // ========================
  // 6. REGISTER SOLID COLLISION BOUNDARIES (Preserved Exact Coordinates)
  // ========================
  if (collisionSystem) {
    // Ground floor left/right front curtain-wall wings (leaving x in [-2.2, +2.2] entrance portal)
    collisionSystem.addBox(-11.8, -2.2, 5.4, 6.5, "facade-left", "floor1");
    collisionSystem.addBox(2.2, 11.8, 5.4, 6.5, "facade-right", "floor1");
    // Canopy front pillars
    collisionSystem.addBox(-4.45, -3.75, 8.8, 9.5, "canopy-pillar-left", "floor1");
    collisionSystem.addBox(3.75, 4.45, 8.8, 9.5, "canopy-pillar-right", "floor1");
    // Plaza planters & tree trunks
    planterBeds.forEach(([px, pz], idx) => {
      collisionSystem.addBox(px - 2.25, px + 2.25, pz - 1.35, pz + 1.35, `planter-${idx}`, "floor1");
    });
    treeCoords.forEach(([tx, tz], idx) => {
      collisionSystem.addBox(tx - 0.55, tx + 0.55, tz - 0.55, tz + 0.55, `tree-${idx}`, "floor1");
    });
    // Entrance sliding doors solid boundary (unlocked smoothly once doors open)
    collisionSystem.addDoorBox(-2.25, 2.25, 5.65, 6.35);

    // 3D Camera Occluders (Floor 1 exterior building shell, front facade wings, transom & canopy)
    collisionSystem.addCameraBox(-11.8, -2.2, 0, 4.6, 5.82, 6.24, "cam-facade-left", "floor1");
    collisionSystem.addCameraBox(2.2, 11.8, 0, 4.6, 5.82, 6.24, "cam-facade-right", "floor1");
    collisionSystem.addCameraBox(-2.4, 2.4, 3.28, 4.6, 5.82, 6.24, "cam-facade-transom", "floor1");
    collisionSystem.addCameraBox(-11.75, 11.75, 4.35, 37.2, -10.3, 6.22, "cam-upper-tower", "floor1");
    collisionSystem.addCameraBox(-4.65, 4.65, 3.45, 4.15, 5.95, 9.55, "cam-canopy-roof", "floor1");
    collisionSystem.addCameraBox(-4.42, -3.78, 0, 3.6, 8.85, 9.45, "cam-canopy-pier-l", "floor1");
    collisionSystem.addCameraBox(3.78, 4.42, 0, 3.6, 8.85, 9.45, "cam-canopy-pier-r", "floor1");
    collisionSystem.addDoorCameraBox(-2.25, 2.25, 0, 3.3, 5.88, 6.18);
  }

  return {
    exteriorGroup,
    leftEntranceDoor,
    rightEntranceDoor,
    interactiveMeshes,
  };
}
