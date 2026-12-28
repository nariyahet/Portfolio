import * as THREE from "three";
import { HQ_CONFIG } from "../config/hqConfig";

/**
 * Generates subtle large-format granite/travertine architectural plaza paver texture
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
 * Builds the photorealistic 10-Floor Modern Blue-Grey Glass Corporate Headquarters,
 * layered reflective curtain wall, brushed aluminum mullions, rooftop architectural crown,
 * transparent ground-floor glass atrium showing Floor 1 reception, illuminated canopy,
 * animated sliding doors, architectural plaza, landscaping, and solid collision boxes.
 */
export function buildBuildingExterior(scene, ctx, quality, collisionSystem) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();
  const interactiveMeshes = [];
  const isHighOrMedium = quality.tier !== "low";

  // Grouped cleanly so Floors 2–10 hide the exterior tower & plaza overdraw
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
    "#bcc4cd",
    "#b3bcc6",
    "#97a2ae",
    14,
    13,
  );
  const walkwayTex = createPlazaTileTexture(
    track,
    "#e1e6eb",
    "#d8dfe6",
    "#b4bec9",
    3,
    8,
  );

  const plazaPavingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: plazaTex,
      roughness: 0.68,
      metalness: 0.08,
    }),
  );

  const runwayStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: walkwayTex,
      roughness: 0.44,
      metalness: 0.14,
    }),
  );

  const brushedAluminumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x99a6b3,
      roughness: 0.24,
      metalness: 0.82,
      envMapIntensity: isHighOrMedium ? 1.35 : 0.75,
    }),
  );

  const slateSpandrelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x394756,
      roughness: 0.34,
      metalness: 0.64,
      envMapIntensity: isHighOrMedium ? 1.15 : 0.7,
    }),
  );

  const darkCoreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x162231,
      roughness: 0.72,
      metalness: 0.18,
    }),
  );

  const interiorSoffitMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7b9fbe,
      emissive: 0x5c83a8,
      emissiveIntensity: 0.5,
      roughness: 0.4,
      metalness: 0.1,
    }),
  );

  const createReflectiveGlassMat = (hex) => {
    if (isHighOrMedium) {
      return track(
        new THREE.MeshPhysicalMaterial({
          color: hex,
          roughness: 0.06,
          metalness: 0.16,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          reflectivity: 0.96,
          envMapIntensity: 1.85,
        }),
      );
    }
    return track(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.14,
        metalness: 0.52,
      }),
    );
  };

  // Three subtle reflection/tint variations across adjacent curtain-wall bays
  const glassPaneMats = [
    createReflectiveGlassMat(0x52789d),
    createReflectiveGlassMat(0x45698d),
    createReflectiveGlassMat(0x6389ad),
  ];

  const lobbyClearGlassMat = isHighOrMedium
    ? track(
        new THREE.MeshPhysicalMaterial({
          color: 0xd3e4f2,
          roughness: 0.05,
          metalness: 0.08,
          clearcoat: 0.9,
          clearcoatRoughness: 0.05,
          reflectivity: 0.9,
          envMapIntensity: 1.5,
          transparent: true,
          opacity: 0.24,
        }),
      )
    : mats.glass;

  // ========================
  // 1. URBAN BOULEVARD, GRANITE PODIUM & ENTRANCE PLAZA
  // ========================
  addStaticBox(180, 0.2, 160, 0, -0.14, 4, mats.asphalt, false, true);
  // Subtle multi-tone architectural granite courtyard terrace
  addStaticBox(56, 0.14, 50, 0, 0.01, 7, plazaPavingMat, false, true);
  addStaticBox(56.4, 0.08, 0.45, 0, 0.04, 32.1, brushedAluminumMat, false, true);
  // Polished Ice Silver central approach promenade leading straight to glass doors
  addStaticBox(8.6, 0.06, 20.5, 0, 0.065, 15.8, runwayStoneMat, false, true);
  // Flanking anodized Titanium promenade borders
  addStaticBox(0.22, 0.075, 20.6, -4.4, 0.065, 15.8, brushedAluminumMat, false, true);
  addStaticBox(0.22, 0.075, 20.6, 4.4, 0.065, 15.8, brushedAluminumMat, false, true);

  // Foreground multi-lane street + crosswalk
  addStaticBox(140, 0.06, 9.6, 0, 0.01, 31.4, mats.asphalt, false, true);
  addStaticBox(140, 0.08, 0.28, 0, 0.02, 26.6, mats.sidewalk, false, false);

  const laneDashGeo = track(new THREE.PlaneGeometry(3.2, 0.18));
  const laneDashes = new THREE.InstancedMesh(laneDashGeo, mats.roadLine, 14);
  for (let i = 0; i < 14; i++) {
    dummy.position.set(-52 + i * 8, 0.05, 31.4);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    laneDashes.setMatrixAt(i, dummy.matrix);
  }
  laneDashes.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(laneDashes);

  const stripeGeo = track(new THREE.PlaneGeometry(0.68, 5.4));
  const crosswalk = new THREE.InstancedMesh(stripeGeo, mats.roadLine, 7);
  for (let i = 0; i < 7; i++) {
    dummy.position.set(-3.6 + i * 1.2, 0.05, 31.4);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    crosswalk.setMatrixAt(i, dummy.matrix);
  }
  crosswalk.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(crosswalk);

  // ========================
  // 2. GROUND FLOOR TRANSPARENT GLASS ATRIUM (Lobby Visible Through Glass)
  // ========================
  const W = HQ_CONFIG.buildingWidth; // 22 (x in [-11, +11])
  const D = HQ_CONFIG.buildingDepth; // 16 (z in [-10, +6])
  const cz = HQ_CONFIG.buildingCenterZ; // -2
  const floor1H = HQ_CONFIG.groundFloorHeight; // 4.4
  const upperH = HQ_CONFIG.upperFloorHeight; // 3.2
  const totalUpper = HQ_CONFIG.totalFloors - 1; // 9 upper floors (Floors 2..10)
  const upperSpanH = totalUpper * upperH; // 28.8
  const roofBaseY = floor1H + upperSpanH; // 33.2

  // Ground side & rear structural enclosure housing Floor 1 Grand Reception
  addStaticBox(0.5, floor1H, D, -W / 2 + 0.25, floor1H / 2, cz, slateSpandrelMat);
  addStaticBox(0.5, floor1H, D, W / 2 - 0.25, floor1H / 2, cz, slateSpandrelMat);
  addStaticBox(W, floor1H, 0.5, 0, floor1H / 2, cz - D / 2 + 0.25, slateSpandrelMat);

  // Left & Right Transparent Front Atrium Glazing Wings (x in [-10.65, -2.35] & [2.35, 10.65])
  // Allows visitors outside to see directly into the illuminated marble reception lobby
  [-6.5, 6.5].forEach((wingX) => {
    addStaticBox(8.3, 0.34, 0.36, wingX, 0.21, 6.0, slateSpandrelMat);
    addStaticBox(8.3, 0.16, 0.38, wingX, 4.24, 6.0, brushedAluminumMat);
    addStaticBox(8.2, 3.84, 0.08, wingX, 2.28, 6.0, lobbyClearGlassMat, false, false);
    // Crisp horizontal transom & metallic mullions per ground wing
    addStaticBox(8.25, 0.08, 0.18, wingX, 3.24, 6.0, brushedAluminumMat);
  });

  // Entrance Glass Transom Header above Dual Sliding Doors (door height 3.2m, transom 3.24..4.4m)
  addStaticBox(4.7, 0.16, 0.42, 0, 3.24, 6.0, brushedAluminumMat);
  addStaticBox(4.6, 0.92, 0.08, 0, 3.74, 6.0, lobbyClearGlassMat, false, false);
  addStaticBox(4.8, 0.22, 0.44, 0, 4.29, 6.0, brushedAluminumMat);

  // Tall Anodized Aluminum Ground Podium Structural Piers
  [-10.85, -8.0, -5.2, -2.35, 2.35, 5.2, 8.0, 10.85].forEach((px) => {
    addStaticBox(0.32, floor1H + 0.1, 0.46, px, floor1H / 2, 6.04, brushedAluminumMat);
  });

  // ========================
  // 3. LAYERED BLUE-GREY REFLECTIVE GLASS CURTAIN WALL (Floors 2..10)
  // ========================
  // Inner architectural structural core (recessed behind curtain glass for depth)
  addStaticBox(W - 0.9, upperSpanH, D - 0.9, 0, floor1H + upperSpanH / 2, cz, darkCoreMat, true, false);

  // Subtle recessed office ceiling light bands behind front & flank bays (instanced)
  const bayX = [-9.35, -6.68, -4.01, -1.34, 1.34, 4.01, 6.68, 9.35];
  const bayZ = [-8.65, -5.99, -3.33, -0.67, 1.99, 4.65];

  const soffitGeo = track(new THREE.BoxGeometry(2.15, 0.16, 0.06));
  const soffitTransforms = [];
  for (let f = 0; f < totalUpper; f++) {
    const ceilingY = floor1H + f * upperH + 2.45;
    bayX.forEach((bx, bi) => {
      if ((f + bi) % 2 === 0) {
        soffitTransforms.push({ x: bx, y: ceilingY, z: 5.62, ry: 0 });
      }
      if ((f + bi) % 3 === 0) {
        soffitTransforms.push({ x: bx, y: ceilingY, z: -9.62, ry: 0 });
      }
    });
    bayZ.forEach((bz, bi) => {
      if ((f + bi) % 2 === 1) {
        soffitTransforms.push({ x: -10.62, y: ceilingY, z: bz, ry: Math.PI / 2 });
        soffitTransforms.push({ x: 10.62, y: ceilingY, z: bz, ry: Math.PI / 2 });
      }
    });
  }
  const soffits = new THREE.InstancedMesh(soffitGeo, interiorSoffitMat, soffitTransforms.length);
  soffitTransforms.forEach(({ x, y, z, ry }, idx) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    soffits.setMatrixAt(idx, dummy.matrix);
  });
  soffits.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(soffits);

  // Individually framed Reflective Blue-Grey Vision Glass Panes (3 subtle tone variations)
  const paneGeo = track(new THREE.BoxGeometry(2.42, 2.52, 0.09));
  const bucketTransforms = [[], [], []];

  for (let f = 0; f < totalUpper; f++) {
    const paneY = floor1H + f * upperH + 1.56;
    bayX.forEach((bx, colIdx) => {
      const matBucketFront = (f * 5 + colIdx * 2) % 3;
      bucketTransforms[matBucketFront].push({ x: bx, y: paneY, z: 5.92, ry: 0 });
      const matBucketRear = (f * 3 + colIdx * 4 + 1) % 3;
      bucketTransforms[matBucketRear].push({ x: bx, y: paneY, z: -9.92, ry: 0 });
    });
    bayZ.forEach((bz, colIdx) => {
      const matBucketLeft = (f * 7 + colIdx) % 3;
      bucketTransforms[matBucketLeft].push({ x: -10.92, y: paneY, z: bz, ry: Math.PI / 2 });
      const matBucketRight = (f * 2 + colIdx * 5 + 2) % 3;
      bucketTransforms[matBucketRight].push({ x: 10.92, y: paneY, z: bz, ry: Math.PI / 2 });
    });
  }

  bucketTransforms.forEach((items, idx) => {
    if (items.length === 0) return;
    const panesMesh = new THREE.InstancedMesh(paneGeo, glassPaneMats[idx], items.length);
    items.forEach(({ x, y, z, ry }, itemIdx) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      panesMesh.setMatrixAt(itemIdx, dummy.matrix);
    });
    panesMesh.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(panesMesh);
  });

  // Floor-to-Floor Horizontal Architectural Spandrel Slabs + Brushed Aluminum Shadow-Gap Reveals
  const spandrelGeo = track(new THREE.BoxGeometry(W + 0.24, 0.52, D + 0.24));
  const accentStripGeo = track(new THREE.BoxGeometry(W + 0.36, 0.12, D + 0.36));
  const slabCount = HQ_CONFIG.totalFloors; // Levels 1..10 horizontal divisions
  const spandrels = new THREE.InstancedMesh(spandrelGeo, slateSpandrelMat, slabCount);
  const accentStrips = new THREE.InstancedMesh(accentStripGeo, brushedAluminumMat, slabCount);
  spandrels.castShadow = quality.shadows;

  for (let f = 0; f < slabCount; f++) {
    const levelY = floor1H + f * upperH;
    dummy.position.set(0, levelY + 0.04, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    spandrels.setMatrixAt(f, dummy.matrix);

    dummy.position.set(0, levelY + 0.32, cz);
    dummy.updateMatrix();
    accentStrips.setMatrixAt(f, dummy.matrix);
  }
  spandrels.instanceMatrix.needsUpdate = true;
  accentStrips.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(spandrels, accentStrips);

  // Horizontal Transom Divider Bars across upper glass bays (High & Medium)
  if (isHighOrMedium) {
    const frontTransomGeo = track(new THREE.BoxGeometry(W + 0.14, 0.075, D + 0.14));
    const transoms = new THREE.InstancedMesh(frontTransomGeo, brushedAluminumMat, totalUpper);
    for (let f = 0; f < totalUpper; f++) {
      dummy.position.set(0, floor1H + f * upperH + 2.28, cz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      transoms.setMatrixAt(f, dummy.matrix);
    }
    transoms.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(transoms);
  }

  // Proud Vertical Anodized Aluminum Curtain-Wall Fin Mullions + Chamfered Corner Glazing Frames
  const finPositions = [
    // Front bays (9 mullions spanning 8 glazed bays symmetrically)
    ...[-10.95, -8.02, -5.35, -2.68, 0.0, 2.68, 5.35, 8.02, 10.95].map((mx) => ({
      x: mx,
      z: 6.08,
      w: Math.abs(mx) > 10.5 ? 0.36 : 0.2,
      d: Math.abs(mx) > 10.5 ? 0.38 : 0.32,
    })),
    // Rear bays
    ...[-10.95, -8.02, -5.35, -2.68, 0.0, 2.68, 5.35, 8.02, 10.95].map((mx) => ({
      x: mx,
      z: -10.08,
      w: Math.abs(mx) > 10.5 ? 0.36 : 0.2,
      d: Math.abs(mx) > 10.5 ? 0.38 : 0.32,
    })),
    // Side bays (5 interior mullions each flank between corners)
    ...[-7.32, -4.66, -2.0, 0.66, 3.32].flatMap((mz) => [
      { x: -11.08, z: mz, w: 0.32, d: 0.2 },
      { x: 11.08, z: mz, w: 0.32, d: 0.2 },
    ]),
  ];

  const mullionUnitGeo = track(new THREE.BoxGeometry(1, upperSpanH + 0.55, 1));
  const verticalFins = new THREE.InstancedMesh(
    mullionUnitGeo,
    brushedAluminumMat,
    finPositions.length,
  );
  verticalFins.castShadow = quality.shadows;
  finPositions.forEach(({ x, z, w, d }, idx) => {
    dummy.position.set(x, floor1H + upperSpanH / 2 + 0.22, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(w, 1, d);
    dummy.updateMatrix();
    verticalFins.setMatrixAt(idx, dummy.matrix);
  });
  verticalFins.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(verticalFins);

  // ========================
  // 4. ROOFTOP ARCHITECTURAL CROWN, PARAPET, MECHANICAL SCREEN & BRANDING
  // ========================
  // Stepped architectural roof parapet & bright Ice Silver cornice cap
  addStaticBox(W + 0.72, 0.78, D + 0.72, 0, roofBaseY + 0.62, cz, slateSpandrelMat);
  addStaticBox(W + 0.88, 0.16, D + 0.88, 0, roofBaseY + 1.06, cz, brushedAluminumMat);

  // Recessed Mechanical Penthouse Box + Louvered Acoustic Fin Screen
  addStaticBox(16.6, 1.95, 11.2, 0, roofBaseY + 2.02, cz - 0.5, darkCoreMat);
  addStaticBox(17.0, 0.18, 11.6, 0, roofBaseY + 3.04, cz - 0.5, brushedAluminumMat);
  addStaticBox(16.9, 0.12, 11.5, 0, roofBaseY + 1.18, cz - 0.5, brushedAluminumMat);

  if (isHighOrMedium) {
    const louverGeo = track(new THREE.BoxGeometry(0.14, 1.72, 0.22));
    const louverCoords = [];
    for (let lx = -7.8; lx <= 7.8; lx += 0.78) {
      louverCoords.push([lx, roofBaseY + 2.04, cz - 0.5 + 5.66]);
      louverCoords.push([lx, roofBaseY + 2.04, cz - 0.5 - 5.66]);
    }
    const louvers = new THREE.InstancedMesh(louverGeo, brushedAluminumMat, louverCoords.length);
    louverCoords.forEach(([lx, ly, lz], idx) => {
      dummy.position.set(lx, ly, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      louvers.setMatrixAt(idx, dummy.matrix);
    });
    louvers.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(louvers);
  }

  // Rooftop Subtle Ice Silver Architectural Aviation Corner Accents
  [-W / 2 - 0.15, W / 2 + 0.15].forEach((bx) => {
    addStaticBox(0.32, 0.18, 0.32, bx, roofBaseY + 1.2, cz + D / 2 + 0.15, mats.ceilingLight, false, false);
  });

  // Illuminated Crown Monolith Sign Cabinet: HETNARIYA.DEV facing +Z
  addStaticBox(12.2, 2.38, 0.45, 0, roofBaseY + 2.02, cz - 0.5 + 5.82, slateSpandrelMat);
  addStaticBox(12.36, 0.14, 0.52, 0, roofBaseY + 3.24, cz - 0.5 + 5.82, brushedAluminumMat);
  const roofSignTex = createSignTexture(
    "HETNARIYA.DEV",
    "CORPORATE HEADQUARTERS",
    "#1d2633",
    "#eef4fa",
    "#93a5b8",
  );
  const roofSignMat = track(new THREE.MeshBasicMaterial({ map: roofSignTex }));
  const roofSign = new THREE.Mesh(track(new THREE.PlaneGeometry(11.6, 2.1)), roofSignMat);
  roofSign.position.set(0, roofBaseY + 2.02, cz - 0.5 + 6.06);
  exteriorGroup.add(roofSign);

  // ========================
  // 5. ARCHITECTURAL ENTRANCE CANOPY, BRANDING & ANIMATED GLASS DOORS
  // ========================
  // Cantilevered Brushed Slate & Ice Silver Glass Entrance Canopy (z = 6.0 -> 9.55)
  addStaticBox(9.4, 0.34, 3.65, 0, 3.68, 7.75, slateSpandrelMat);
  addStaticBox(9.6, 0.12, 3.82, 0, 3.88, 7.75, brushedAluminumMat);
  // Frosted sky-glass canopy inlay panel & bright recessed entrance soffit light
  addStaticBox(8.4, 0.08, 2.8, 0, 3.92, 7.75, lobbyClearGlassMat, false, false);
  addStaticBox(5.6, 0.06, 2.2, 0, 3.47, 7.68, mats.ceilingLight, false, false);

  if (isHighOrMedium) {
    const canopySpot = new THREE.PointLight(0xf3f7fc, 15, 16, 1.5);
    canopySpot.position.set(0, 3.3, 7.7);
    exteriorGroup.add(canopySpot);
  }

  // Twin Brushed Stainless Cylindrical Canopy Columns outside doorway clearance (x = +-4.1, z = 9.15)
  const canopyColGeo = track(new THREE.CylinderGeometry(0.16, 0.18, 3.55, 14));
  [-4.1, 4.1].forEach((cxPos) => {
    const colMesh = new THREE.Mesh(canopyColGeo, brushedAluminumMat);
    colMesh.position.set(cxPos, 1.775, 9.15);
    colMesh.castShadow = quality.shadows;
    colMesh.receiveShadow = quality.shadows;
    exteriorGroup.add(colMesh);
    // Clean architectural base collar
    addStaticBox(0.52, 0.14, 0.52, cxPos, 0.11, 9.15, slateSpandrelMat);
  });

  // Canopy front HETNARIYA.DEV Illuminated Fascia
  const canopyTex = createSignTexture(
    "HETNARIYA.DEV",
    "MAIN ENTRANCE · 10 FLOORS",
    "#1e2733",
    "#eef4fa",
    "#93a5b8",
  );
  const canopySignMat = track(new THREE.MeshBasicMaterial({ map: canopyTex }));
  const canopySign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.8, 1.1)),
    canopySignMat,
  );
  canopySign.position.set(0, 4.46, 9.58);
  addStaticBox(7.05, 1.26, 0.22, 0, 4.46, 9.46, slateSpandrelMat);
  addStaticBox(7.15, 0.08, 0.28, 0, 5.1, 9.46, brushedAluminumMat);
  exteriorGroup.add(canopySign);

  // Animated Two-Leaf Sliding Entrance Glass Doors (z = 6.0, x in [-2.2, +2.2])
  const buildDoorLeaf = (initX) => {
    const group = new THREE.Group();
    group.position.set(initX, 0.08, 6.0);

    const glassLeaf = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.12, 3.04, 0.08)),
      lobbyClearGlassMat,
    );
    glassLeaf.position.set(0, 1.54, 0);

    const frameTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.16, 0.12, 0.12)),
      brushedAluminumMat,
    );
    frameTop.position.set(0, 3.02, 0);

    const frameBot = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.16, 0.14, 0.12)),
      slateSpandrelMat,
    );
    frameBot.position.set(0, 0.07, 0);

    const handleBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.065, 0.96, 0.14)),
      mats.iceSilver,
    );
    handleBar.position.set(initX < 0 ? 0.85 : -0.85, 1.15, 0.05);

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
  // 6. EXTERIOR PLANTERS, SHRUBS, ARCHITECTURAL TREES & BOLLARD LAMPS (InstancedMesh)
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

  const planters = new THREE.InstancedMesh(planterBoxGeo, slateSpandrelMat, planterBeds.length);
  const planterRims = new THREE.InstancedMesh(planterRimGeo, brushedAluminumMat, planterBeds.length);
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

    // Three low manicured evergreen shrubs inside each planter bed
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
    [-8.6, 8.2],
    [8.6, 8.2],
    [-8.6, 17.8],
    [8.6, 17.8],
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
    const baseY = Math.abs(tx) < 12 ? 0.58 : 0.08;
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

  // Sleek Avenue Architectural Light Bollards along entrance runway
  const lampCoords = [
    [-4.6, 12.2],
    [4.6, 12.2],
    [-4.6, 18.8],
    [4.6, 18.8],
    [-12, 25.5],
    [12, 25.5],
  ];
  const poleGeo = track(new THREE.BoxGeometry(0.18, 2.55, 0.18));
  const headGeo = track(new THREE.BoxGeometry(0.48, 0.12, 0.48));
  const lensGeo = track(new THREE.BoxGeometry(0.36, 0.06, 0.36));
  const poles = new THREE.InstancedMesh(poleGeo, slateSpandrelMat, lampCoords.length);
  const heads = new THREE.InstancedMesh(headGeo, brushedAluminumMat, lampCoords.length);
  const lenses = new THREE.InstancedMesh(lensGeo, mats.lampGlow, lampCoords.length);
  lampCoords.forEach(([lx, lz], idx) => {
    dummy.position.set(lx, 1.34, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx, 2.65, lz);
    dummy.updateMatrix();
    heads.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx, 2.57, lz);
    dummy.updateMatrix();
    lenses.setMatrixAt(idx, dummy.matrix);
  });
  poles.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;
  lenses.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(poles, heads, lenses);

  // Flanking Architectural Context Towers at balanced urban distance (clean skyline depth)
  addStaticBox(16, 21, 16, -34, 10.5, -12, darkCoreMat, false, false);
  addStaticBox(15.2, 18.5, 16.08, -34, 10.6, -12, glassPaneMats[1], false, false);
  addStaticBox(16.5, 0.65, 16.5, -34, 21.3, -12, brushedAluminumMat, false, false);

  addStaticBox(14, 25, 14, 34, 12.5, -10, darkCoreMat, false, false);
  addStaticBox(13.2, 22.4, 14.08, 34, 12.6, -10, glassPaneMats[0], false, false);
  addStaticBox(14.5, 0.65, 14.5, 34, 25.3, -10, brushedAluminumMat, false, false);

  // ========================
  // 7. REGISTER SOLID COLLISION BOUNDARIES (Preserved Exact Coordinates)
  // ========================
  if (collisionSystem) {
    // Ground floor left/right front curtain-wall wings (leaving x in [-2.2, +2.2] entrance portal)
    collisionSystem.addBox(-11.4, -2.2, 5.4, 6.5, "facade-left");
    collisionSystem.addBox(2.2, 11.4, 5.4, 6.5, "facade-right");
    // Canopy front pillars
    collisionSystem.addBox(-4.45, -3.75, 8.8, 9.5, "canopy-pillar-left");
    collisionSystem.addBox(3.75, 4.45, 8.8, 9.5, "canopy-pillar-right");
    // Plaza planters
    planterBeds.forEach(([px, pz], idx) => {
      collisionSystem.addBox(px - 2.25, px + 2.25, pz - 1.35, pz + 1.35, `planter-${idx}`);
    });
    // Entrance sliding doors solid boundary (unlocked smoothly once doors open)
    collisionSystem.addDoorBox(-2.25, 2.25, 5.65, 6.35);
  }

  return {
    exteriorGroup,
    leftEntranceDoor,
    rightEntranceDoor,
    interactiveMeshes,
  };
}
