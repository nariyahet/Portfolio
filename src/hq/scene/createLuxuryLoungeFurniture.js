import * as THREE from "three";

/**
 * Generates a subtle 256x256 woven bouclé / linen fabric texture and bump map
 * for photorealistic upholstered surfaces without hurting load performance.
 */
function createWovenFabricTextures(track, baseHex, weaveDarkHex, weaveLightHex, repeat = 4) {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bctx = bumpCanvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? weaveDarkHex : weaveLightHex;
      ctx.fillRect(0, y, 256, 1);
    }
    for (let x = 0; x < 256; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? weaveLightHex : weaveDarkHex;
      ctx.fillRect(x, 0, 1, 256);
    }
    // Subtle organic bouclé slub variation
    for (let i = 0; i < 900; i++) {
      const px = (i * 71) % 254;
      const py = (i * 113 + Math.floor(i / 256) * 19) % 254;
      ctx.fillStyle = i % 2 === 0 ? weaveLightHex : weaveDarkHex;
      ctx.fillRect(px, py, 2, 2);
    }
  }

  if (bctx) {
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      bctx.fillStyle = y % 8 === 0 ? "#666666" : "#9c9c9c";
      bctx.fillRect(0, y, 256, 2);
    }
    for (let x = 0; x < 256; x += 4) {
      bctx.fillStyle = x % 8 === 0 ? "#9a9a9a" : "#6c6c6c";
      bctx.fillRect(x, 0, 2, 256);
    }
  }

  const map = track(new THREE.CanvasTexture(colorCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.needsUpdate = true;

  const bumpMap = track(new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat * 2, repeat * 2);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates a subtle 128x128 honed cream marble veining texture (no grout lines)
 * for coffee and side table tops.
 */
function createTableMarbleTexture(track) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#EDE3D7";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(181, 152, 128, 0.28)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(8, 28);
    ctx.bezierCurveTo(42, 48, 86, 18, 120, 44);
    ctx.moveTo(12, 92);
    ctx.bezierCurveTo(48, 70, 88, 108, 122, 82);
    ctx.stroke();
    ctx.strokeStyle = "rgba(155, 100, 72, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(18, 60);
    ctx.quadraticCurveTo(64, 46, 114, 68);
    ctx.stroke();
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft radial contact shadow alpha texture to ground furniture naturally.
 */
function createContactShadowTexture(track) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 31);
    grad.addColorStop(0.0, "rgba(42, 28, 20, 0.42)");
    grad.addColorStop(0.55, "rgba(42, 28, 20, 0.18)");
    grad.addColorStop(1.0, "rgba(42, 28, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a rounded-rectangle ExtrudeGeometry centered on (0, 0) in XZ (y = 0 .. height).
 */
function createRoundedSlabGeometry(width, depth, radius, height, bevel = 0.03, curveSegments = 10) {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.48, hd * 0.48);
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

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, height - bevel * 2),
    bevelEnabled: bevel > 0.001,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  return geo;
}

/**
 * Creates a curved annular wedge ExtrudeGeometry for modular curved sectional seats & backs.
 * Note: rotateX(-PI/2) maps 2D (x, y) -> (x, -y) in XZ.
 */
function createArcModuleGeometry(rIn, rOut, aStart, aEnd, height, bevel = 0.045, curveSegments = 12) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, rOut, aStart, aEnd, false);
  shape.lineTo(Math.cos(aEnd) * rIn, Math.sin(aEnd) * rIn);
  shape.absarc(0, 0, rIn, aEnd, aStart, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, height - bevel * 2),
    bevelEnabled: bevel > 0.001,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  return geo;
}

/**
 * Creates a U-shaped wrap-around barrel backrest & armrests for rounded luxury armchairs.
 */
function createBarrelBackGeometry(rIn, rOut, openHalfAngle, height, bevel = 0.06) {
  const aStart = openHalfAngle;
  const aEnd = Math.PI * 2 - openHalfAngle;
  return createArcModuleGeometry(rIn, rOut, aStart, aEnd, height, bevel, 18);
}

/**
 * Creates a softly inflated, corner-pinched upholstery throw pillow geometry.
 */
function createPinchedPillowGeometry(w = 0.42, h = 0.38, d = 0.14) {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 6, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / (w * 0.5);
    const ny = y / (h * 0.5);
    const nz = z / (d * 0.5);
    const edgeFactor = Math.max(0, 1 - (nx * nx * 0.72 + ny * ny * 0.72));
    const cornerPinch = 1 - 0.15 * (nx * nx * ny * ny);
    pos.setXYZ(
      i,
      x * cornerPinch,
      y * cornerPinch,
      z * (0.28 + 1.15 * edgeFactor) + nz * 0.008,
    );
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the upgraded photorealistic Floor 1 reception waiting lounges:
 * - East Lounge: Curved modular Taupe-Greige sectional sofa, twin rounded Sand-Beige
 *   armchairs, low-profile Cream Marble + Smoked-Bronze coffee table, side table & lamp.
 * - West-Front Lounge: Compact curved Sand-Beige loveseat & beveled Cream Marble pedestal table.
 */
export function buildLuxuryWaitingLounges({
  lobbyGroup,
  track,
  quality,
  materials,
  createPillExtrudeGeometry,
  addBox,
}) {
  const {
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
  } = materials;

  const isHighOrMedium = quality.tier !== "low";

  // ========================
  // 1. REALISTIC PBR UPHOLSTERY, MARBLE & SMOKED GLASS MATERIALS
  // ========================
  const makeUpholsteryMat = (baseHex, darkWeave, lightWeave, sheenHex, repeat = 4) => {
    const { map, bumpMap } = createWovenFabricTextures(
      track,
      baseHex,
      darkWeave,
      lightWeave,
      repeat,
    );
    if (isHighOrMedium) {
      return track(
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          map,
          bumpMap,
          bumpScale: 0.007,
          roughness: 0.88,
          metalness: 0.02,
          sheen: 0.48,
          sheenRoughness: 0.74,
          sheenColor: new THREE.Color(sheenHex),
          envMapIntensity: 0.5,
        }),
      );
    }
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        roughness: 0.9,
        metalness: 0.02,
      }),
    );
  };

  // Main sofa: Warm Taupe / Elegant Greige (#C9BEB1)
  const taupeSofaMat = makeUpholsteryMat(
    "#C9BEB1",
    "rgba(155, 140, 126, 0.24)",
    "rgba(235, 226, 214, 0.26)",
    0xefe6db,
    5,
  );

  // Secondary seating: Warm Sand Beige (#D5BBA5)
  const sandChairMat = makeUpholsteryMat(
    "#D5BBA5",
    "rgba(165, 134, 108, 0.22)",
    "rgba(238, 222, 206, 0.24)",
    0xf2e2d2,
    4,
  );

  // Accent cushions & throw: Terracotta (#B97858) & Muted Bronze (#9B6448)
  const terracottaCushionMat = makeUpholsteryMat(
    "#B97858",
    "rgba(128, 72, 48, 0.26)",
    "rgba(216, 152, 120, 0.22)",
    0xdf9f80,
    3,
  );
  const bronzeCushionMat = makeUpholsteryMat(
    "#9B6448",
    "rgba(96, 56, 38, 0.28)",
    "rgba(182, 126, 98, 0.22)",
    0xc48b6e,
    3,
  );

  // Table cream marble (honed cream stone with delicate organic veining, no floor grout grid)
  const tableMarbleTex = createTableMarbleTexture(track);
  const tableMarbleMat = isHighOrMedium
    ? track(
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          map: tableMarbleTex,
          roughness: 0.24,
          metalness: 0.05,
          clearcoat: 0.45,
          clearcoatRoughness: 0.2,
          envMapIntensity: 0.9,
        }),
      )
    : track(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: tableMarbleTex,
          roughness: 0.32,
          metalness: 0.04,
        }),
      );

  // Smoked warm bronze glass top for layered coffee table (Reference Image 4)
  const smokedBronzeGlassMat = isHighOrMedium
    ? track(
        new THREE.MeshPhysicalMaterial({
          color: 0x6e5645,
          roughness: 0.08,
          metalness: 0.12,
          clearcoat: 0.95,
          clearcoatRoughness: 0.06,
          envMapIntensity: 1.4,
          transparent: true,
          opacity: 0.56,
        }),
      )
    : track(
        new THREE.MeshStandardMaterial({
          color: 0x6e5645,
          roughness: 0.16,
          metalness: 0.25,
          transparent: true,
          opacity: 0.65,
        }),
      );

  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(track),
      transparent: true,
      depthWrite: false,
    }),
  );
  const contactPlaneGeo = track(new THREE.PlaneGeometry(1, 1));
  const addContactShadow = (parent, x, z, sx, sz, rotY = 0) => {
    const s = new THREE.Mesh(contactPlaneGeo, contactShadowMat);
    s.rotation.set(-Math.PI / 2, 0, rotY);
    s.position.set(x, 0.043, z);
    s.scale.set(sx, sz, 1);
    parent.add(s);
  };

  // Shared reusable small geometries
  const pillowGeo = track(createPinchedPillowGeometry(0.42, 0.36, 0.14));
  const smallPillowGeo = track(createPinchedPillowGeometry(0.36, 0.31, 0.12));
  const armchairSeatGeo = track(createPillExtrudeGeometry(0.74, 0.76, 0.24, 14));
  const armchairBackGeo = track(createBarrelBackGeometry(0.35, 0.51, 1.12, 0.62, 0.065));
  const armchairBaseGeo = track(new THREE.CylinderGeometry(0.33, 0.36, 0.08, 18));
  const armchairFootGeo = track(new THREE.CylinderGeometry(0.024, 0.016, 0.1, 8));

  const buildRoundedArmchair = (parent, x, z, rotY, seatMat, cushionMat) => {
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;
    parent.add(chair);

    addContactShadow(chair, 0, 0, 1.35, 1.35);

    // Recessed brushed bronze swivel/plinth base + subtle champagne ring
    const base = new THREE.Mesh(armchairBaseGeo, warmBronzeMat);
    base.position.y = 0.08;
    chair.add(base);

    const trimRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.35, 0.012, 8, 20)),
      champagneGoldMat,
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.12;
    chair.add(trimRing);

    // Plush rounded seat cushion extending naturally to the open front
    const seat = new THREE.Mesh(armchairSeatGeo, seatMat);
    seat.position.set(0, 0.12, 0.08);
    seat.castShadow = quality.shadows;
    seat.receiveShadow = quality.shadows;
    chair.add(seat);

    // Organic curved barrel backrest & wrap-around arms (open toward +Z local)
    const back = new THREE.Mesh(armchairBackGeo, seatMat);
    back.position.set(0, 0.11, -0.02);
    back.rotation.y = -Math.PI / 2;
    back.castShadow = quality.shadows;
    back.receiveShadow = quality.shadows;
    chair.add(back);

    // Accent lumbar pillow nestled inside barrel back
    const pillow = new THREE.Mesh(smallPillowGeo, cushionMat);
    pillow.position.set(0, 0.48, -0.2);
    pillow.rotation.set(-0.22, 0, 0);
    pillow.castShadow = quality.shadows;
    chair.add(pillow);

    return chair;
  };

  // ========================
  // 2. EAST LUXURY WAITING LOUNGE (x = +6.8, z = +0.5)
  // ========================
  const rightLounge = new THREE.Group();
  rightLounge.position.set(6.8, 0.08, 0.5);
  lobbyGroup.add(rightLounge);

  // Coordinated woven area rug
  addBox(5.2, 0.02, 5.8, 0, 0.025, 0, sandFabricMat, false, true, rightLounge);
  addBox(4.8, 0.024, 5.4, 0, 0.028, 0, ivoryFabricMat, false, true, rightLounge);

  // --- A. CURVED MODULAR SECTIONAL SOFA (Reference Image 4 silhouette, Warm Taupe/Greige) ---
  // Arc centered at (0.05, 0) in rightLounge: seats curve cleanly along East & North-East side
  const sectional = new THREE.Group();
  sectional.position.set(0.05, 0, 0);
  rightLounge.add(sectional);

  addContactShadow(sectional, 1.38, 0.0, 2.25, 4.45, 0);

  // Continuous recessed dark-bronze plinth & champagne trim under curved sectional
  const secPlinthGeo = track(createArcModuleGeometry(1.16, 2.18, -1.06, 1.06, 0.09, 0.015, 22));
  const secPlinth = new THREE.Mesh(secPlinthGeo, warmBronzeMat);
  secPlinth.position.y = 0.04;
  sectional.add(secPlinth);

  const secGoldTrimGeo = track(createArcModuleGeometry(1.15, 2.19, -1.06, 1.06, 0.02, 0.005, 22));
  const secGoldTrim = new THREE.Mesh(secGoldTrimGeo, champagneGoldMat);
  secGoldTrim.position.y = 0.125;
  sectional.add(secGoldTrim);

  // 4 plush modular curved seat cushions with soft beveled upholstery seams
  const seatAngles = [
    [-1.06, -0.54],
    [-0.52, -0.01],
    [0.01, 0.52],
    [0.54, 1.06],
  ];
  seatAngles.forEach(([a0, a1], idx) => {
    // North-most module (a > 0 -> -Z) extends deeper as a curved chaise lounge (Image 4!)
    const rIn = idx === 3 ? 1.0 : 1.13;
    const seatGeo = track(createArcModuleGeometry(rIn, 2.22, a0, a1, 0.27, 0.05, 10));
    const seatMesh = new THREE.Mesh(seatGeo, taupeSofaMat);
    seatMesh.position.y = 0.13;
    seatMesh.castShadow = quality.shadows;
    seatMesh.receiveShadow = quality.shadows;
    sectional.add(seatMesh);
  });

  // 4 matching curved segmented backrest bolsters (leaving North chaise front open like Image 4!)
  const backAngles = [
    [-1.06, -0.55],
    [-0.53, -0.02],
    [0.0, 0.48],
    [0.5, 0.92],
  ];
  backAngles.forEach(([a0, a1]) => {
    const backGeo = track(createArcModuleGeometry(1.94, 2.27, a0, a1, 0.44, 0.06, 10));
    const backMesh = new THREE.Mesh(backGeo, taupeSofaMat);
    backMesh.position.y = 0.34;
    backMesh.castShadow = quality.shadows;
    backMesh.receiveShadow = quality.shadows;
    sectional.add(backMesh);
  });

  // Soft rounded bolster armrest closing the South end of the curved sectional (a = -1.06 -> +Z)
  const southArmGeo = track(createPillExtrudeGeometry(0.96, 0.28, 0.32, 12));
  const southArm = new THREE.Mesh(southArmGeo, taupeSofaMat);
  southArm.position.set(Math.cos(-1.06) * 1.68, 0.34, -Math.sin(-1.06) * 1.68);
  southArm.rotation.y = -1.06;
  southArm.castShadow = quality.shadows;
  sectional.add(southArm);

  // Draped Muted-Bronze Textured Throw Blanket hugging North-Center Sectional Module (Image 4!)
  const throwCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.26, 0.58, 0),
    new THREE.Vector3(2.1, 0.77, 0),
    new THREE.Vector3(1.94, 0.62, 0),
    new THREE.Vector3(1.86, 0.42, 0),
    new THREE.Vector3(1.44, 0.41, 0),
    new THREE.Vector3(1.13, 0.36, 0),
    new THREE.Vector3(1.12, 0.16, 0),
  ]);
  const throwTubeGeo = track(new THREE.TubeGeometry(throwCurve, 22, 0.085, 8, false));
  throwTubeGeo.scale(1, 0.38, 2.4);
  const throwMesh = new THREE.Mesh(throwTubeGeo, bronzeCushionMat);
  throwMesh.rotation.y = 0.32;
  throwMesh.castShadow = quality.shadows;
  sectional.add(throwMesh);

  // 4 Plump Pinched Accent Pillows along the Curved Backrest (Terracotta, Muted Bronze & Ivory)
  const pillowSpecs = [
    { angle: 0.74, mat: terracottaCushionMat, tiltZ: 0.08, y: 0.54 },
    { angle: 0.48, mat: ivoryFabricMat, tiltZ: -0.06, y: 0.52 },
    { angle: -0.22, mat: bronzeCushionMat, tiltZ: 0.06, y: 0.54 },
    { angle: -0.68, mat: terracottaCushionMat, tiltZ: -0.08, y: 0.54 },
  ];
  pillowSpecs.forEach(({ angle, mat, tiltZ, y }) => {
    const p = new THREE.Mesh(pillowGeo, mat);
    const r = 1.8;
    p.position.set(Math.cos(angle) * r, y, -Math.sin(angle) * r);
    // Face inward toward arc center (0, 0)
    p.rotation.y = angle - Math.PI / 2;
    p.rotation.x = -0.24;
    p.rotation.z = tiltZ;
    p.castShadow = quality.shadows;
    sectional.add(p);
  });

  // --- B. TWIN ROUNDED LUXURY ARMCHAIRS (Reference Image 4, Warm Sand Beige) ---
  buildRoundedArmchair(rightLounge, -1.25, -1.48, 0.72, sandChairMat, terracottaCushionMat);
  buildRoundedArmchair(rightLounge, -1.25, 1.48, Math.PI - 0.72, sandChairMat, bronzeCushionMat);

  // --- C. LAYERED CREAM MARBLE & SMOKED-BRONZE GLASS COFFEE TABLE (Reference Image 4) ---
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(-0.18, 0, 0.02);
  rightLounge.add(coffeeGroup);

  addContactShadow(coffeeGroup, 0, 0, 1.8, 1.4);

  // Recessed champagne-bronze shadow plinth
  const tablePlinth = new THREE.Mesh(
    track(createRoundedSlabGeometry(1.12, 0.86, 0.14, 0.04, 0.008, 8)),
    warmBronzeMat,
  );
  tablePlinth.position.set(-0.08, 0.04, 0.06);
  coffeeGroup.add(tablePlinth);

  // Lower Cream Marble low-profile block slab (beveled edges, authentic stone)
  const marbleSlab = new THREE.Mesh(
    track(createRoundedSlabGeometry(1.22, 0.94, 0.16, 0.19, 0.022, 10)),
    tableMarbleMat,
  );
  marbleSlab.position.set(-0.08, 0.08, 0.06);
  marbleSlab.castShadow = quality.shadows;
  marbleSlab.receiveShadow = quality.shadows;
  coffeeGroup.add(marbleSlab);

  // Subtle champagne-gold inlay collar & stepped smoked-bronze glass waterfall tier
  const glassSupportL = addBox(0.035, 0.28, 0.68, -0.34, 0.18, -0.1, champagneGoldMat, false, false, coffeeGroup);
  const glassSupportR = addBox(0.035, 0.28, 0.68, 0.56, 0.18, -0.1, champagneGoldMat, false, false, coffeeGroup);
  glassSupportL.castShadow = quality.shadows;
  glassSupportR.castShadow = quality.shadows;

  const glassTop = new THREE.Mesh(
    track(createRoundedSlabGeometry(0.96, 0.74, 0.1, 0.032, 0.008, 8)),
    smokedBronzeGlassMat,
  );
  glassTop.position.set(0.11, 0.31, -0.1);
  glassTop.castShadow = quality.shadows;
  coffeeGroup.add(glassTop);

  // Curated minimalist table decor: design books, terracotta bowl & glass carafe
  addBox(0.32, 0.038, 0.4, -0.36, 0.29, 0.24, darkWarmBrownMat, false, false, coffeeGroup);
  addBox(0.27, 0.028, 0.34, -0.34, 0.323, 0.24, sandBeigeMat, false, false, coffeeGroup);
  const bowl = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.12, 0.075, 0.09, 16)),
    terracottaStoneMat,
  );
  bowl.position.set(0.26, 0.385, -0.12);
  const carafe = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.04, 0.065, 0.2, 12)),
    smokedBronzeGlassMat,
  );
  carafe.position.set(-0.08, 0.44, -0.18);
  coffeeGroup.add(bowl, carafe);

  // --- D. REFINED SIDE TABLE & WARM AMBIENT LAMP (East-North corner beside sectional) ---
  const sideTable = new THREE.Group();
  sideTable.position.set(1.48, 0, -2.08);
  rightLounge.add(sideTable);
  addContactShadow(sideTable, 0, 0, 0.75, 0.75);

  const sideTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.33, 0.33, 0.038, 20)),
    tableMarbleMat,
  );
  sideTop.position.y = 0.52;
  sideTop.castShadow = quality.shadows;
  const sideRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.33, 0.012, 8, 22)),
    champagneGoldMat,
  );
  sideRim.rotation.x = Math.PI / 2;
  sideRim.position.y = 0.52;
  const sideStem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.036, 0.16, 0.48, 14)),
    champagneGoldMat,
  );
  sideStem.position.y = 0.27;
  const lampBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.075, 0.1, 0.16, 14)),
    warmBronzeMat,
  );
  lampBase.position.y = 0.62;
  const lampShade = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.13, 0.17, 0.19, 16)),
    chandelierGlassMat,
  );
  lampShade.position.y = 0.8;
  sideTable.add(sideTop, sideRim, sideStem, lampBase, lampShade);

  // ========================
  // 3. LEFT-FRONT INTIMATE SEATING NICHE (x = -6.9, z = +3.1)
  // ========================
  const leftLounge = new THREE.Group();
  leftLounge.position.set(-6.9, 0.08, 3.1);
  lobbyGroup.add(leftLounge);

  addBox(3.8, 0.02, 3.1, 0, 0.025, 0, sandFabricMat, false, true, leftLounge);
  addBox(3.45, 0.024, 2.75, 0, 0.028, 0, ivoryFabricMat, false, true, leftLounge);

  // Compact Curved Organic 2-Seat Loveseat facing +X (x_local = -0.82)
  const lSofa = new THREE.Group();
  lSofa.position.set(-0.82, 0, 0);
  leftLounge.add(lSofa);
  addContactShadow(lSofa, 0.0, 0, 1.45, 2.55);

  const lBase = new THREE.Mesh(
    track(createPillExtrudeGeometry(0.96, 2.18, 0.08, 14)),
    warmBronzeMat,
  );
  lBase.position.y = 0.04;
  lSofa.add(lBase);

  // 4 slender tapered champagne-gold corner feet
  [
    [-0.32, -0.78],
    [0.32, -0.78],
    [-0.32, 0.78],
    [0.32, 0.78],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(armchairFootGeo, champagneGoldMat);
    foot.position.set(fx, 0.06, fz);
    lSofa.add(foot);
  });

  // Twin deep plush seat cushions
  const lSeatGeo = track(createRoundedSlabGeometry(0.84, 0.96, 0.16, 0.25, 0.045, 10));
  [-0.49, 0.49].forEach((sz) => {
    const seat = new THREE.Mesh(lSeatGeo, sandChairMat);
    seat.position.set(0.06, 0.12, sz);
    seat.castShadow = quality.shadows;
    seat.receiveShadow = quality.shadows;
    lSofa.add(seat);
  });

  // Curved wrap-around backrest & rounded arms hugging the twin cushions
  const lBackGeo = track(createBarrelBackGeometry(0.76, 1.02, 1.02, 0.56, 0.055));
  const lBack = new THREE.Mesh(lBackGeo, sandChairMat);
  lBack.position.set(-0.08, 0.16, 0);
  lBack.scale.set(0.68, 1, 1.35);
  lBack.castShadow = quality.shadows;
  lBack.receiveShadow = quality.shadows;
  lSofa.add(lBack);

  // Two pinched accent cushions (Terracotta & Taupe-Greige)
  const lp1 = new THREE.Mesh(smallPillowGeo, terracottaCushionMat);
  lp1.position.set(-0.24, 0.5, -0.56);
  lp1.rotation.set(0, Math.PI / 2 - 0.18, -0.22);
  lp1.castShadow = quality.shadows;
  const lp2 = new THREE.Mesh(smallPillowGeo, taupeSofaMat);
  lp2.position.set(-0.24, 0.5, 0.56);
  lp2.rotation.set(0, Math.PI / 2 + 0.18, -0.22);
  lp2.castShadow = quality.shadows;
  lSofa.add(lp1, lp2);

  // Low-Profile Cream Marble & Champagne-Bronze Round Coffee Table (x_local = +0.68)
  const lTable = new THREE.Group();
  lTable.position.set(0.68, 0, 0);
  leftLounge.add(lTable);
  addContactShadow(lTable, 0, 0, 1.25, 1.25);

  const lTableTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.54, 0.52, 0.055, 24)),
    tableMarbleMat,
  );
  lTableTop.position.y = 0.36;
  lTableTop.castShadow = quality.shadows;
  lTableTop.receiveShadow = quality.shadows;
  const lTableRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.535, 0.014, 8, 26)),
    champagneGoldMat,
  );
  lTableRim.rotation.x = Math.PI / 2;
  lTableRim.position.y = 0.36;
  const lTablePedestal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.24, 0.31, 18)),
    warmBronzeMat,
  );
  lTablePedestal.position.y = 0.185;
  const lTableBaseRing = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.28, 0.3, 0.03, 18)),
    champagneGoldMat,
  );
  lTableBaseRing.position.y = 0.045;
  const lVase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.075, 0.105, 0.2, 14)),
    terracottaStoneMat,
  );
  lVase.position.set(-0.08, 0.485, 0.06);
  addBox(0.24, 0.03, 0.3, 0.14, 0.405, -0.1, darkWarmBrownMat, false, false, lTable);
  lTable.add(lTableTop, lTableRim, lTablePedestal, lTableBaseRing, lVase);
}
