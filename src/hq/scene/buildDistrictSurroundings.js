import * as THREE from "three";

/**
 * Generates an architectural textured asphalt surface map with aggregate grain
 * so dusk streetlights & building glow cast realistic wet-road specular highlights.
 */
function createAsphaltTexture(track, repeatX = 18, repeatY = 3) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#1d222b";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle deterministic mineral aggregate stipple (zero external assets)
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137 + Math.floor(i / 256) * 29) % 256;
    const shade = i % 3 === 0 ? "#2a313d" : i % 2 === 0 ? "#161a21" : "#222832";
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 2, 2);
  }

  // Faint longitudinal tire-wear tracks for corporate boulevard realism
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, "rgba(12, 16, 22, 0.25)");
  grad.addColorStop(0.28, "rgba(38, 45, 56, 0.14)");
  grad.addColorStop(0.5, "rgba(16, 20, 27, 0.22)");
  grad.addColorStop(0.75, "rgba(38, 45, 56, 0.14)");
  grad.addColorStop(1.0, "rgba(12, 16, 22, 0.25)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp backlit "P Visitor Parking ->" architectural pylon sign texture.
 */
function createParkingPylonTexture(track) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Deep architectural charcoal cabinet face
  ctx.fillStyle = "#161b23";
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle silver frame border
  ctx.strokeStyle = "#8a98a8";
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 988);

  // Blue/silver rounded "P" icon badge
  ctx.fillStyle = "#22466e";
  ctx.beginPath();
  ctx.roundRect(76, 86, 360, 360, 36);
  ctx.fill();
  ctx.strokeStyle = "#d9e5f0";
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = "#f2f7fc";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '800 250px "Segoe UI", Arial, sans-serif';
  ctx.fillText("P", 256, 276);

  // Labels
  ctx.fillStyle = "#eef4fa";
  ctx.font = '700 66px "Segoe UI", Arial, sans-serif';
  ctx.fillText("Visitor", 256, 560);
  ctx.fillText("Parking", 256, 646);

  // Crisp right-pointing directional arrow into the parking lot
  ctx.fillStyle = "#f5d7a6";
  ctx.font = '700 132px "Segoe UI", Arial, sans-serif';
  ctx.fillText("→", 256, 835);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a reusable lightweight 3D modern sedan/SUV parked car cleanly grounded at y = 0.
 */
function addParkedCar({
  parent,
  unitBoxGeo,
  wheelGeo,
  rimGeo,
  bodyMat,
  glassMat,
  tireMat,
  rimMat,
  headlightMat,
  taillightMat,
  x,
  y,
  z,
  rotY,
  isSuv = false,
  castShadow = false,
}) {
  const car = new THREE.Group();
  car.position.set(x, y, z);
  car.rotation.y = rotY;

  const length = isSuv ? 4.45 : 4.32;
  const width = isSuv ? 1.88 : 1.82;
  const chassisH = isSuv ? 0.62 : 0.52;
  const cabinLen = isSuv ? 2.55 : 2.15;
  const cabinH = isSuv ? 0.56 : 0.46;

  // Lower sculpted body
  const chassis = new THREE.Mesh(unitBoxGeo, bodyMat);
  chassis.scale.set(width, chassisH, length);
  chassis.position.set(0, 0.34 + chassisH / 2, 0);
  chassis.castShadow = castShadow;
  chassis.receiveShadow = castShadow;
  car.add(chassis);

  // Upper glazed greenhouse cabin
  const cabinFrame = new THREE.Mesh(unitBoxGeo, bodyMat);
  cabinFrame.scale.set(width * 0.86, cabinH, cabinLen);
  cabinFrame.position.set(0, 0.34 + chassisH + cabinH / 2 - 0.02, -0.18);
  cabinFrame.castShadow = castShadow;
  car.add(cabinFrame);

  // Wrap-around dark tinted window glazing band slightly outside cabin pillars
  const glassBand = new THREE.Mesh(unitBoxGeo, glassMat);
  glassBand.scale.set(width * 0.875, cabinH * 0.78, cabinLen * 0.94);
  glassBand.position.set(0, 0.34 + chassisH + cabinH / 2 - 0.02, -0.18);
  car.add(glassBand);

  // Front LED headlights & rear red tail lamps (+Z = front of local car)
  [-0.66, 0.66].forEach((lx) => {
    const head = new THREE.Mesh(unitBoxGeo, headlightMat);
    head.scale.set(0.32, 0.11, 0.06);
    head.position.set(lx, 0.58, length / 2 + 0.01);
    car.add(head);

    const tail = new THREE.Mesh(unitBoxGeo, taillightMat);
    tail.scale.set(0.36, 0.1, 0.06);
    tail.position.set(lx, 0.62, -length / 2 - 0.01);
    car.add(tail);
  });

  // Front grille accent
  const grille = new THREE.Mesh(unitBoxGeo, tireMat);
  grille.scale.set(0.86, 0.22, 0.05);
  grille.position.set(0, 0.5, length / 2 + 0.01);
  car.add(grille);

  // Four rubber tires + metallic alloy wheel rims
  const wheelY = 0.32;
  const wheelOffsets = [
    [-width * 0.46, 1.32],
    [width * 0.46, 1.32],
    [-width * 0.46, -1.32],
    [width * 0.46, -1.32],
  ];
  wheelOffsets.forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, wheelY, wz);
    car.add(tire);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx + (wx < 0 ? -0.02 : 0.02), wheelY, wz);
    car.add(rim);
  });

  parent.add(car);
  return car;
}

/**
 * Builds the complete corporate dusk campus surroundings inside exteriorGroup:
 * - Multi-lane asphalt foreground boulevard, zebra crossing, road curbs & feeder avenue
 * - Right-side sheltered Visitor Parking bay, canopy with warm LEDs, parked vehicles & "P" sign
 * - Surrounding multi-story glass corporate business district buildings (left, right, background)
 * - Modern streetlights, pathway bollards, multi-crown trees, manicured lawns, shrubs & flower beds
 */
export function buildDistrictSurroundings(
  exteriorGroup,
  ctx,
  quality,
  collisionSystem,
  shared = {},
) {
  const { mats, track } = ctx;
  const isHighOrMedium = quality.tier !== "low";
  const dummy = new THREE.Object3D();

  const unitBoxGeo = shared.unitBoxGeo || track(new THREE.BoxGeometry(1, 1, 1));
  const silverAluminumMat = shared.silverAluminumMat || mats.iceSilver;
  const recessedRevealMat = shared.recessedRevealMat || mats.darkMetal;
  const roofRimGlowMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xdce8f4,
    }),
  );

  const addBox = (w, h, d, x, y, z, mat, cast = false, receive = false) => {
    const m = new THREE.Mesh(unitBoxGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = Boolean(quality.shadows && cast);
    m.receiveShadow = Boolean(quality.shadows && receive);
    exteriorGroup.add(m);
    return m;
  };

  // ========================
  // 1. SHARED MATERIALS FOR ROAD, PARKING, DISTRICT & DUSK LANDSCAPING
  // ========================
  const roadTex = createAsphaltTexture(track, 26, 2);
  const parkingAsphaltTex = createAsphaltTexture(track, 5, 5);

  const roadAsphaltMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: roadTex,
      roughness: isHighOrMedium ? 0.46 : 0.72,
      metalness: isHighOrMedium ? 0.14 : 0.04,
      envMapIntensity: isHighOrMedium ? 1.1 : 0.4,
    }),
  );

  const parkingAsphaltMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: parkingAsphaltTex,
      roughness: isHighOrMedium ? 0.44 : 0.75,
      metalness: 0.1,
      envMapIntensity: isHighOrMedium ? 1.0 : 0.4,
    }),
  );

  const roadMarkWhiteMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe9eef4,
      roughness: 0.55,
      metalness: 0.05,
    }),
  );

  const curbYellowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd2a44a,
      roughness: 0.65,
      metalness: 0.05,
    }),
  );

  const sidewalkStoneMat =
    shared.plazaPavingMat ||
    track(
      new THREE.MeshStandardMaterial({
        color: 0x727c88,
        roughness: 0.74,
        metalness: 0.05,
      }),
    );

  const lawnMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e3321,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );

  const warmLedBarMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffe0b0,
    }),
  );

  // ========================
  // 2. CORPORATE BOULEVARD ROAD, LANE MARKINGS, CURBS & ZEBRA CROSSING
  // ========================
  // Ground dusk urban base plane extending cleanly under entire district
  addBox(320, 0.2, 260, 0, -0.14, -20, lawnMat, false, false);

  // Main multi-lane foreground boulevard (z in [26.2 .. 42.2], width 260m)
  addBox(260, 0.14, 16.0, 0, -0.05, 34.2, roadAsphaltMat, false, true);

  // Far road sidewalk verge along south side (z in [42.2 .. 48])
  addBox(260, 0.18, 6.2, 0, -0.02, 45.3, sidewalkStoneMat, false, false);

  // Left corporate campus feeder road (x in [-39 .. -23.5], z in [-80 .. 26.5])
  addBox(15.5, 0.14, 107.0, -31.25, -0.05, -26.8, roadAsphaltMat, false, true);

  // Right outer avenue past parking district (x in [46 .. 62], z in [-80 .. 26.5])
  addBox(16.0, 0.14, 107.0, 54.0, -0.05, -26.8, roadAsphaltMat, false, true);

  // Rear cross boulevard separating front campus towers from background skyline (z in [-56 .. -44])
  addBox(260, 0.14, 12.0, 0, -0.05, -50.0, roadAsphaltMat, false, true);

  // Solid front curb line along plaza & parking islands (breaking cleanly at zebra apron [-4.5..+4.5] & parking driveway [21..26.2])
  const curbSegments = [
    [-11.2, 13.4, 26.18], // Left HQ curb
    [11.2, 13.4, 26.18],  // Right HQ curb before driveway
    [35.8, 18.8, 26.18],  // Right curb past parking driveway
    [-21.0, 6.0, 26.18],  // Left verge curb
  ];
  curbSegments.forEach(([cx, cw, cz]) => {
    addBox(cw, 0.16, 0.34, cx, 0.06, cz, silverAluminumMat, false, true);
  });

  // Safety yellow-gold / slate curb hazard ticks matching IMAGE 1 foreground curb detail
  const curbTickGeo = track(new THREE.BoxGeometry(0.85, 0.17, 0.36));
  const curbTickPositions = [];
  for (let kx = -17.5; kx <= -5.2; kx += 2.1) curbTickPositions.push(kx);
  for (let kx = 5.2; kx <= 17.5; kx += 2.1) curbTickPositions.push(kx);
  for (let kx = 27.2; kx <= 44.0; kx += 2.1) curbTickPositions.push(kx);
  const curbTicks = new THREE.InstancedMesh(
    curbTickGeo,
    curbYellowMat,
    curbTickPositions.length,
  );
  curbTickPositions.forEach((kx, idx) => {
    dummy.position.set(kx, 0.065, 26.18);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    curbTicks.setMatrixAt(idx, dummy.matrix);
  });
  curbTicks.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(curbTicks);

  // Foreground road lane lines (full span edge lines + central dashed dividers)
  addBox(142, 0.02, 0.16, -50, 0.025, 26.95, roadMarkWhiteMat, false, false); // Left side north edge before driveway
  addBox(82, 0.02, 0.16, 67, 0.025, 26.95, roadMarkWhiteMat, false, false);   // Right side north edge after driveway
  addBox(240, 0.02, 0.18, 0, 0.025, 39.2, roadMarkWhiteMat, false, false);    // South edge line

  // Centerline dashed white lane dividers (two lanes each way across foreground boulevard)
  const boulevardDashGeo = track(new THREE.PlaneGeometry(4.4, 0.2));
  const dashCoords = [];
  for (let dx = -104; dx <= 104; dx += 9.2) {
    dashCoords.push([dx, 33.1, 0]);
  }
  // Left avenue dashes
  for (let dz = -42; dz <= 20; dz += 7.5) {
    dashCoords.push([-31.25, dz, Math.PI / 2]);
  }
  const boulevardDashes = new THREE.InstancedMesh(
    boulevardDashGeo,
    roadMarkWhiteMat,
    dashCoords.length,
  );
  dashCoords.forEach(([dx, dz, ry], idx) => {
    dummy.position.set(dx, 0.028, dz);
    dummy.rotation.set(-Math.PI / 2, 0, ry);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    boulevardDashes.setMatrixAt(idx, dummy.matrix);
  });
  boulevardDashes.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(boulevardDashes);

  // Bold Zebra Pedestrian Crossing directly in front of main HQ plaza entrance (z = 27.6 .. 31.6)
  const zebraGeo = track(new THREE.PlaneGeometry(0.68, 4.1));
  const zebraStripes = new THREE.InstancedMesh(zebraGeo, roadMarkWhiteMat, 9);
  for (let i = 0; i < 9; i++) {
    dummy.position.set(-4.0 + i * 1.0, 0.032, 29.5);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    zebraStripes.setMatrixAt(i, dummy.matrix);
  }
  zebraStripes.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(zebraStripes);

  // Lowered curb apron between central promenade (z=26) and zebra crossing
  addBox(8.8, 0.1, 0.75, 0, 0.04, 26.28, sidewalkStoneMat, false, true);

  // ========================
  // 3. RIGHT-SIDE VISITOR PARKING BAY, CANOPY, VEHICLES & "P" PYLON
  // ========================
  // Paved asphalt parking lot zone on RIGHT SIDE of main HQ (x in [18.4 .. 40.5], z in [-4 .. 26.2])
  addBox(22.2, 0.15, 30.2, 29.4, -0.02, 11.1, parkingAsphaltMat, false, true);

  // Dedicated paved driveway cut connecting main foreground road smoothly into parking lot (x in [21.0..26.2])
  addBox(5.2, 0.12, 2.2, 23.6, -0.02, 25.4, parkingAsphaltMat, false, true);
  // Subtle parking entry lane arrow / boundary lines
  addBox(0.14, 0.02, 4.2, 21.1, 0.056, 24.4, curbYellowMat, false, false);
  addBox(0.14, 0.02, 4.2, 26.1, 0.056, 24.4, curbYellowMat, false, false);

  // Dedicated safe pedestrian connecting walkway from parking area straight to HQ Plaza & entrance (x=18.2..21.2, z=10.5..14.8)
  addBox(4.2, 0.16, 4.6, 19.6, 0.01, 13.0, sidewalkStoneMat, false, true);
  addBox(22.2, 0.16, 2.4, 29.4, 0.01, 17.6, sidewalkStoneMat, false, true);

  // Painted white individual parking bay dividers (6 angled stalls along north sheltered row, rotated -0.32 rad ~ 18 deg)
  const bayAngle = -0.32;
  const stallXCoords = [20.2, 23.6, 27.0, 30.4, 33.8, 37.2, 40.6];
  const lineGeo = track(new THREE.PlaneGeometry(0.13, 5.8));
  const bayLines = new THREE.InstancedMesh(lineGeo, roadMarkWhiteMat, stallXCoords.length);
  stallXCoords.forEach((sx, idx) => {
    dummy.position.set(sx - 1.2, 0.06, 9.8);
    dummy.rotation.set(-Math.PI / 2, 0, bayAngle);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bayLines.setMatrixAt(idx, dummy.matrix);
  });
  bayLines.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(bayLines);

  // Wheel stops per parking stall
  const wheelStopGeo = track(new THREE.BoxGeometry(1.7, 0.12, 0.2));
  const wheelStops = new THREE.InstancedMesh(
    wheelStopGeo,
    curbYellowMat,
    stallXCoords.length - 1,
  );
  for (let i = 0; i < stallXCoords.length - 1; i++) {
    const cx = (stallXCoords[i] + stallXCoords[i + 1]) / 2 - 1.9;
    dummy.position.set(cx, 0.11, 7.6);
    dummy.rotation.set(0, bayAngle, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    wheelStops.setMatrixAt(i, dummy.matrix);
  }
  wheelStops.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(wheelStops);

  // Premium Sloped Visitor Parking Canopy (Titanium-Graphite roof over parked stalls, z ~ 6.2..13.8)
  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(29.2, 0, 10.0);
  exteriorGroup.add(canopyGroup);

  const canopyRoof = new THREE.Mesh(unitBoxGeo, recessedRevealMat);
  canopyRoof.scale.set(21.4, 0.24, 7.4);
  canopyRoof.position.set(0, 3.62, 0);
  canopyRoof.rotation.x = 0.075; // Gently tilted front-upward architectural pitch matching IMAGE 1
  canopyRoof.castShadow = quality.shadows;
  canopyRoof.receiveShadow = quality.shadows;
  canopyGroup.add(canopyRoof);

  // Clean silver perimeter trim on parking canopy fascia
  const canopyFascia = new THREE.Mesh(unitBoxGeo, silverAluminumMat);
  canopyFascia.scale.set(21.6, 0.12, 7.55);
  canopyFascia.position.set(0, 3.68, 0);
  canopyFascia.rotation.x = 0.075;
  canopyGroup.add(canopyFascia);

  // Recessed warm LED light channels underneath the parking canopy ceiling
  const canopyLedGeo = track(new THREE.BoxGeometry(0.14, 0.05, 6.4));
  const canopyLedXs = [-8.2, -4.9, -1.6, 1.7, 5.0, 8.3];
  const canopyLeds = new THREE.InstancedMesh(canopyLedGeo, warmLedBarMat, canopyLedXs.length);
  canopyLedXs.forEach((lx, idx) => {
    dummy.position.set(lx, 3.47, 0);
    dummy.rotation.set(0.075, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    canopyLeds.setMatrixAt(idx, dummy.matrix);
  });
  canopyLeds.instanceMatrix.needsUpdate = true;
  canopyGroup.add(canopyLeds);

  // Structural canopy support columns along rear/mid spine of canopy
  const canopyColCoords = [-9.4, -3.1, 3.2, 9.4];
  canopyColCoords.forEach((colX) => {
    const col = new THREE.Mesh(unitBoxGeo, silverAluminumMat);
    col.scale.set(0.32, 3.55, 0.32);
    col.position.set(colX, 1.78, -2.55);
    col.castShadow = quality.shadows;
    canopyGroup.add(col);

    // Cantilevered roof bracket arm
    const arm = new THREE.Mesh(unitBoxGeo, recessedRevealMat);
    arm.scale.set(0.24, 0.18, 5.6);
    arm.position.set(colX, 3.44, -0.35);
    arm.rotation.x = 0.075;
    canopyGroup.add(arm);
  });

  if (isHighOrMedium) {
    // Warm LED wash illuminating parked vehicles under canopy (budgeted to 2 shared lights)
    const canopyWarmLightL = new THREE.PointLight(0xffcb8c, 16, 18, 1.5);
    canopyWarmLightL.position.set(24.5, 3.25, 10.6);
    const canopyWarmLightR = new THREE.PointLight(0xffcb8c, 16, 18, 1.5);
    canopyWarmLightR.position.set(34.0, 3.25, 10.6);
    exteriorGroup.add(canopyWarmLightL, canopyWarmLightR);
  }

  // Shared materials & geometries for 5 realistic procedural parked cars
  const wheelGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14));
  const rimGeo = track(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 10));
  const carGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b131e,
      roughness: 0.12,
      metalness: 0.72,
      envMapIntensity: isHighOrMedium ? 1.8 : 0.6,
    }),
  );
  const carTireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16181d,
      roughness: 0.85,
      metalness: 0.08,
    }),
  );
  const carRimMat = silverAluminumMat;
  const carHeadMat = track(new THREE.MeshBasicMaterial({ color: 0xfff0d0 }));
  const carTailMat = track(new THREE.MeshBasicMaterial({ color: 0xc92b2b }));

  const paintPalette = {
    pearlWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xd9dee4,
        roughness: 0.26,
        metalness: 0.52,
        envMapIntensity: isHighOrMedium ? 1.45 : 0.6,
      }),
    ),
    obsidian: track(
      new THREE.MeshStandardMaterial({
        color: 0x1f242c,
        roughness: 0.22,
        metalness: 0.64,
        envMapIntensity: isHighOrMedium ? 1.5 : 0.6,
      }),
    ),
    titanium: track(
      new THREE.MeshStandardMaterial({
        color: 0x798490,
        roughness: 0.24,
        metalness: 0.68,
        envMapIntensity: isHighOrMedium ? 1.45 : 0.6,
      }),
    ),
    graphite: track(
      new THREE.MeshStandardMaterial({
        color: 0x383f49,
        roughness: 0.24,
        metalness: 0.62,
        envMapIntensity: isHighOrMedium ? 1.45 : 0.6,
      }),
    ),
    slateBlue: track(
      new THREE.MeshStandardMaterial({
        color: 0x2c4158,
        roughness: 0.26,
        metalness: 0.58,
        envMapIntensity: isHighOrMedium ? 1.45 : 0.6,
      }),
    ),
  };

  // 5 vehicles parked neatly inside bays under & beside canopy facing outward
  const parkedCarSpecs = [
    { x: 20.6, z: 9.8, mat: paintPalette.pearlWhite, suv: false },
    { x: 24.0, z: 9.8, mat: paintPalette.graphite, suv: true },
    { x: 27.4, z: 9.8, mat: paintPalette.obsidian, suv: false },
    { x: 30.8, z: 9.8, mat: paintPalette.pearlWhite, suv: true },
    { x: 34.2, z: 9.8, mat: paintPalette.slateBlue, suv: false },
  ];
  parkedCarSpecs.forEach(({ x, z, mat, suv }) => {
    addParkedCar({
      parent: exteriorGroup,
      unitBoxGeo,
      wheelGeo,
      rimGeo,
      bodyMat: mat,
      glassMat: carGlassMat,
      tireMat: carTireMat,
      rimMat: carRimMat,
      headlightMat: carHeadMat,
      taillightMat: carTailMat,
      x,
      y: 0.05,
      z,
      rotY: bayAngle,
      isSuv: suv,
      castShadow: isHighOrMedium,
    });
    if (collisionSystem) {
      collisionSystem.addBox(x - 1.25, x + 1.25, z - 2.35, z + 2.35, `parked-car-${x}`, "floor1");
    }
  });

  // Prominent Illuminated "P Visitor Parking ->" Monument Sign cleanly right of driveway & streetlamp
  const signX = 32.8;
  const signZ = 22.6;
  addBox(2.3, 4.3, 0.42, signX, 2.22, signZ, recessedRevealMat, true, true);
  addBox(2.42, 0.14, 0.5, signX, 4.4, signZ, silverAluminumMat, false, false);
  addBox(2.46, 0.22, 0.56, signX, 0.14, signZ, silverAluminumMat, false, true);

  const parkingSignTex = createParkingPylonTexture(track);
  const parkingSignMat = track(
    new THREE.MeshBasicMaterial({
      map: parkingSignTex,
    }),
  );
  const parkingSignFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.14, 4.08)),
    parkingSignMat,
  );
  parkingSignFace.position.set(signX, 2.22, signZ + 0.22);
  exteriorGroup.add(parkingSignFace);

  if (collisionSystem) {
    collisionSystem.addBox(signX - 1.3, signX + 1.3, signZ - 0.4, signZ + 0.4, "parking-pylon", "floor1");
  }

  // Front landscaped hedge island bordering the right Visitor Parking along the road (x in [27.0..40.0], z = 24.4)
  addBox(12.8, 0.42, 2.1, 33.4, 0.24, 24.5, recessedRevealMat, false, true);
  addBox(12.2, 0.46, 1.5, 33.4, 0.56, 24.5, mats.foliageDark, false, false);

  // ========================
  // 4. SURROUNDING CORPORATE BUSINESS DISTRICT TOWERS
  // ========================
  const neighborGlassMat = isHighOrMedium
    ? track(
        new THREE.MeshPhysicalMaterial({
          color: 0x264463,
          roughness: 0.08,
          metalness: 0.26,
          clearcoat: 0.9,
          clearcoatRoughness: 0.05,
          envMapIntensity: 2.1,
          transparent: true,
          opacity: 0.72,
        }),
      )
    : track(
        new THREE.MeshStandardMaterial({
          color: 0x233b54,
          roughness: 0.24,
          metalness: 0.52,
        }),
      );

  const neighborCoreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0c131d,
      roughness: 0.82,
      metalness: 0.12,
    }),
  );

  // Interior office window gradient textures so surrounding towers read like real glass office floors at dusk
  const createDistrictBayTexture = (topCol, midCol) => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 64;
    const g2 = c.getContext("2d");
    if (g2) {
      const gr = g2.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0.0, topCol);
      gr.addColorStop(0.45, midCol);
      gr.addColorStop(1.0, "#101722");
      g2.fillStyle = gr;
      g2.fillRect(0, 0, 128, 64);
      g2.fillStyle = "rgba(14, 22, 34, 0.4)";
      g2.fillRect(42, 0, 4, 64);
      g2.fillRect(84, 0, 4, 64);
    }
    const tx = track(new THREE.CanvasTexture(c));
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  };

  const warmBayMat = track(
    new THREE.MeshBasicMaterial({
      map: createDistrictBayTexture("#ffdfae", "#8f6e47"),
    }),
  );

  const coolBayMat = track(
    new THREE.MeshBasicMaterial({
      map: createDistrictBayTexture("#bde0f5", "#436d8d"),
    }),
  );

  const districtBuildingSpecs = [
    // [x, z, width, depth, floors, floorH, rotY]
    // Left hero commercial building flanking road + lawn (IMAGE 1 left mid-ground)
    { x: -49.5, z: -4.0, w: 21.0, d: 16.0, floors: 7, fh: 3.3, ry: 0.18 },
    // Left mid-back corporate office tower peeking neatly between left building and HQ
    { x: -31.5, z: -36.0, w: 18.0, d: 14.0, floors: 8, fh: 3.4, ry: 0.06 },
    // Left outer distant background tower
    { x: -64.0, z: -36.0, w: 22.0, d: 16.0, floors: 9, fh: 3.3, ry: 0.12 },
    // Far left skyline wing filling horizon edge
    { x: -82.0, z: -22.0, w: 20.0, d: 16.0, floors: 6, fh: 3.2, ry: 0.18 },
    // Right mid-ground corporate office rising cleanly behind Visitor Parking canopy (IMAGE 1 right!)
    { x: 52.5, z: -8.0, w: 21.0, d: 16.0, floors: 7, fh: 3.3, ry: -0.16 },
    // Right mid-back tower visible cleanly to the right of main HQ silhouette
    { x: 30.0, z: -37.0, w: 18.5, d: 14.0, floors: 8, fh: 3.35, ry: -0.05 },
    // Right outer horizon tower
    { x: 68.0, z: -36.0, w: 20.0, d: 16.0, floors: 9, fh: 3.4, ry: -0.1 },
    // Far right skyline wing filling horizon edge
    { x: 84.0, z: -20.0, w: 20.0, d: 16.0, floors: 6, fh: 3.2, ry: -0.15 },
    // Far urban background flanking towers (off center axis so center sky remains clean around HQ)
    { x: -20.5, z: -76.0, w: 20.0, d: 16.0, floors: 10, fh: 3.45, ry: 0.0 },
    { x: 22.0, z: -78.0, w: 22.0, d: 16.0, floors: 10, fh: 3.45, ry: 0.0 },
  ];

  // Count total slab ribbons, vertical mullions, and illuminated window bays across district
  const districtSlabSpecs = [];
  const districtWarmBaySpecs = [];
  const districtCoolBaySpecs = [];

  districtBuildingSpecs.forEach((b, bIdx) => {
    const totalH = b.floors * b.fh;
    const bGroup = new THREE.Group();
    bGroup.position.set(b.x, 0, b.z);
    bGroup.rotation.y = b.ry;

    // Dark recessed interior volume
    const core = new THREE.Mesh(unitBoxGeo, neighborCoreMat);
    core.scale.set(b.w - 0.6, totalH, b.d - 0.6);
    core.position.set(0, totalH / 2, 0);
    bGroup.add(core);

    // Reflective blue-grey outer curtain-wall shell
    const glassShell = new THREE.Mesh(unitBoxGeo, neighborGlassMat);
    glassShell.scale.set(b.w - 0.16, totalH - 0.2, b.d - 0.16);
    glassShell.position.set(0, totalH / 2, 0);
    bGroup.add(glassShell);

    // Ground lobby bright warm illuminated interior floor on surrounding towers
    const baseWarm = new THREE.Mesh(unitBoxGeo, warmBayMat);
    baseWarm.scale.set(b.w - 0.44, b.fh * 0.72, b.d - 0.44);
    baseWarm.position.set(0, b.fh * 0.44, 0);
    bGroup.add(baseWarm);

    // Glowing architectural top roof LED rim matching IMAGE 1 left/right office roofs
    const roofCap = new THREE.Mesh(unitBoxGeo, recessedRevealMat);
    roofCap.scale.set(b.w + 0.2, 0.36, b.d + 0.2);
    roofCap.position.set(0, totalH + 0.18, 0);
    bGroup.add(roofCap);

    const roofLed = new THREE.Mesh(unitBoxGeo, roofRimGlowMat);
    roofLed.scale.set(b.w + 0.24, 0.12, b.d + 0.24);
    roofLed.position.set(0, totalH + 0.42, 0);
    bGroup.add(roofLed);

    // Horizontal silver floor bands + instanced selective warm/cool interior windows on front & inward sides
    for (let f = 1; f <= b.floors; f++) {
      const fy = f * b.fh - 0.14;
      districtSlabSpecs.push({
        bx: b.x,
        bz: b.z,
        ry: b.ry,
        w: b.w + 0.22,
        d: b.d + 0.22,
        y: fy,
      });

      if (f < b.floors) {
        const bayCount = 4;
        const stepX = (b.w - 2.4) / bayCount;
        for (let k = 0; k < bayCount; k++) {
          const hash = (bIdx * 17 + f * 11 + k * 7) % 10;
          if (hash < 4) {
            const localX = -b.w / 2 + 1.2 + (k + 0.5) * stepX;
            const localZ = b.d / 2 - 0.24;
            const cos = Math.cos(b.ry);
            const sin = Math.sin(b.ry);
            const wx = b.x + localX * cos + localZ * sin;
            const wz = b.z - localX * sin + localZ * cos;
            const targetList = hash < 3 ? districtWarmBaySpecs : districtCoolBaySpecs;
            targetList.push({
              x: wx,
              y: f * b.fh + b.fh * 0.45,
              z: wz,
              w: stepX * 0.78,
              h: b.fh * 0.56,
              ry: b.ry,
            });
          }
        }
      }
    }

    // Fine vertical facade mullions (shared static bars along front face)
    const mCount = Math.max(4, Math.round(b.w / 2.2));
    for (let m = 0; m <= mCount; m++) {
      const mx = -b.w / 2 + 0.4 + (m / mCount) * (b.w - 0.8);
      const mullion = new THREE.Mesh(unitBoxGeo, recessedRevealMat);
      mullion.scale.set(0.08, totalH, 0.14);
      mullion.position.set(mx, totalH / 2, b.d / 2 - 0.04);
      bGroup.add(mullion);
    }

    exteriorGroup.add(bGroup);
  });

  // Render all district horizontal silver slabs in one InstancedMesh
  const districtSlabMesh = new THREE.InstancedMesh(
    unitBoxGeo,
    silverAluminumMat,
    districtSlabSpecs.length,
  );
  districtSlabSpecs.forEach((s, idx) => {
    dummy.position.set(s.bx, s.y, s.bz);
    dummy.rotation.set(0, s.ry, 0);
    dummy.scale.set(s.w, 0.26, s.d);
    dummy.updateMatrix();
    districtSlabMesh.setMatrixAt(idx, dummy.matrix);
  });
  districtSlabMesh.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(districtSlabMesh);

  // Render warm amber & cool dusk glowing office pockets across surrounding towers
  if (districtWarmBaySpecs.length > 0) {
    const warmMesh = new THREE.InstancedMesh(
      unitBoxGeo,
      warmBayMat,
      districtWarmBaySpecs.length,
    );
    districtWarmBaySpecs.forEach((wSpec, idx) => {
      dummy.position.set(wSpec.x, wSpec.y, wSpec.z);
      dummy.rotation.set(0, wSpec.ry, 0);
      dummy.scale.set(wSpec.w, wSpec.h, 0.08);
      dummy.updateMatrix();
      warmMesh.setMatrixAt(idx, dummy.matrix);
    });
    warmMesh.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(warmMesh);
  }
  if (districtCoolBaySpecs.length > 0) {
    const coolMesh = new THREE.InstancedMesh(
      unitBoxGeo,
      coolBayMat,
      districtCoolBaySpecs.length,
    );
    districtCoolBaySpecs.forEach((cSpec, idx) => {
      dummy.position.set(cSpec.x, cSpec.y, cSpec.z);
      dummy.rotation.set(0, cSpec.ry, 0);
      dummy.scale.set(cSpec.w, cSpec.h, 0.08);
      dummy.updateMatrix();
      coolMesh.setMatrixAt(idx, dummy.matrix);
    });
    coolMesh.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(coolMesh);
  }

  // ========================
  // 5. MODERN STREETLIGHTS, DUSK ROAD POOLS & GARDEN ACCENTS
  // ========================
  const streetLampSpecs = [
    // [x, z, armDirX, armDirZ] — prominent hero foreground inward arms matching IMAGE 1 + avenue pairs
    [-19.2, 25.4, 1, 0],   // Hero Left Foreground Streetlight (arm pointing right/inward)
    [26.6, 25.2, -1, 0],   // Hero Right Foreground Streetlight (beside P sign & driveway, arm pointing left/inward)
    [-38.5, 25.4, 0, 1],
    [43.8, 25.2, 0, 1],
    [-23.2, 8.0, -1, 0],
    [-23.2, -12.0, -1, 0],
  ];

  const stPoleGeo = track(new THREE.CylinderGeometry(0.11, 0.15, 6.2, 8));
  const stArmGeo = track(new THREE.BoxGeometry(0.14, 0.12, 2.3));
  const stHeadGeo = track(new THREE.BoxGeometry(0.36, 0.08, 0.96));
  const stLedGeo = track(new THREE.BoxGeometry(0.26, 0.04, 0.8));

  const stPoles = new THREE.InstancedMesh(stPoleGeo, silverAluminumMat, streetLampSpecs.length);
  const stArms = new THREE.InstancedMesh(stArmGeo, silverAluminumMat, streetLampSpecs.length);
  const stHeads = new THREE.InstancedMesh(stHeadGeo, recessedRevealMat, streetLampSpecs.length);
  const stLeds = new THREE.InstancedMesh(stLedGeo, warmLedBarMat, streetLampSpecs.length);

  streetLampSpecs.forEach(([sx, sz, dirX, dirZ], idx) => {
    const ry = dirX !== 0 ? (dirX > 0 ? Math.PI / 2 : -Math.PI / 2) : 0;

    dummy.position.set(sx, 3.1, sz);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    stPoles.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(sx + dirX * 1.05, 6.12, sz + dirZ * 1.05);
    dummy.rotation.set(0, ry, 0);
    dummy.updateMatrix();
    stArms.setMatrixAt(idx, dummy.matrix);

    const hx = sx + dirX * 1.95;
    const hz = sz + dirZ * 1.95;
    dummy.position.set(hx, 6.14, hz);
    dummy.updateMatrix();
    stHeads.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(hx, 6.09, hz);
    dummy.updateMatrix();
    stLeds.setMatrixAt(idx, dummy.matrix);
  });
  stPoles.instanceMatrix.needsUpdate = true;
  stArms.instanceMatrix.needsUpdate = true;
  stHeads.instanceMatrix.needsUpdate = true;
  stLeds.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(stPoles, stArms, stHeads, stLeds);

  if (isHighOrMedium) {
    // 3 calibrated warm dusk streetlight pools placed over road lanes for soft golden asphalt highlights
    const poolCoords = [
      [-17.5, 5.6, 30.8],
      [0.0, 5.6, 31.2],
      [25.5, 5.6, 30.4],
    ];
    poolCoords.forEach(([lx, ly, lz]) => {
      const roadLight = new THREE.PointLight(0xffc982, 10.5, 22, 1.5);
      roadLight.position.set(lx, ly, lz);
      exteriorGroup.add(roadLight);
    });
  }

  // ========================
  // 6. LUSH MULTI-TIER TREES, GARDEN BEDS, HEDGES & LANDSCAPE LIGHTING
  // ========================
  // Landscaped green lawn curb strips & flowering beds flanking the left boulevard & plaza borders
  addBox(6.2, 0.22, 46.0, -20.8, 0.08, 3.0, recessedRevealMat, false, true);
  addBox(5.6, 0.24, 45.2, -20.8, 0.1, 3.0, lawnMat, false, true);
  addBox(2.2, 0.48, 42.0, -22.2, 0.44, 3.0, mats.foliageDark, false, false);

  // Additional manicured tree coordinates framing left avenue, plaza flanks, right parking & rear campus
  // Note: Right parking front apron kept open so parked cars & under-canopy lights remain 100% visible
  const districtTreeCoords = [
    [-19.5, 19.5],
    [-19.5, 9.5],
    [-19.5, -1.5],
    [-19.5, -12.5],
    [-25.2, 16.0],
    [-25.2, 2.0],
    [-40.5, 18.0],
    [-40.5, 4.0],
    [-41.0, -16.0],
    [19.2, 3.2],
    [40.8, 21.5],
    [42.2, 10.5],
    [42.2, -1.0],
    [-12.5, -24.0],
    [12.5, -24.0],
  ];

  const trunkGeo = track(new THREE.CylinderGeometry(0.16, 0.28, 2.8, 7));
  const crownBaseGeo = track(new THREE.DodecahedronGeometry(1.65, 1));
  const crownMidGeo = track(new THREE.DodecahedronGeometry(1.35, 1));
  const crownUpperGeo = track(new THREE.DodecahedronGeometry(0.95, 1));

  const dTrunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, districtTreeCoords.length);
  const dCrownBase = new THREE.InstancedMesh(
    crownBaseGeo,
    mats.foliageDark,
    districtTreeCoords.length,
  );
  const dCrownMid = new THREE.InstancedMesh(
    crownMidGeo,
    mats.foliage,
    districtTreeCoords.length,
  );
  const dCrownTop = new THREE.InstancedMesh(
    crownUpperGeo,
    mats.foliage,
    districtTreeCoords.length,
  );
  dTrunks.castShadow = quality.shadows;
  dCrownBase.castShadow = quality.shadows;

  districtTreeCoords.forEach(([tx, tz], idx) => {
    const scaleJitter = 0.92 + ((idx * 19) % 10) * 0.03;
    dummy.position.set(tx, 1.45, tz);
    dummy.rotation.set(0, idx * 0.85, 0);
    dummy.scale.set(1, scaleJitter, 1);
    dummy.updateMatrix();
    dTrunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 3.35 * scaleJitter, tz);
    dummy.scale.set(scaleJitter, scaleJitter * 0.9, scaleJitter);
    dummy.updateMatrix();
    dCrownBase.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx + 0.35, 4.25 * scaleJitter, tz - 0.22);
    dummy.scale.set(scaleJitter * 0.95, scaleJitter, scaleJitter * 0.95);
    dummy.updateMatrix();
    dCrownMid.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx - 0.2, 5.1 * scaleJitter, tz + 0.15);
    dummy.scale.set(scaleJitter * 0.9, scaleJitter, scaleJitter * 0.9);
    dummy.updateMatrix();
    dCrownTop.setMatrixAt(idx, dummy.matrix);

    if (collisionSystem && tx > -25 && tx < 38 && tz > -10 && tz < 26) {
      collisionSystem.addBox(tx - 0.55, tx + 0.55, tz - 0.55, tz + 0.55, `dtree-${idx}`, "floor1");
    }
  });
  dTrunks.instanceMatrix.needsUpdate = true;
  dCrownBase.instanceMatrix.needsUpdate = true;
  dCrownMid.instanceMatrix.needsUpdate = true;
  dCrownTop.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(dTrunks, dCrownBase, dCrownMid, dCrownTop);

  // Subtle decorative flower clusters & warm low garden LED points along left verge, planters, and parking hedge
  const flowerGoldMat = track(new THREE.MeshBasicMaterial({ color: 0xffd27d }));
  const flowerLilacMat = track(new THREE.MeshStandardMaterial({ color: 0xa47ec2, roughness: 0.75 }));
  const microGeo = track(new THREE.DodecahedronGeometry(0.16, 0));
  const gardenPts = [];
  for (let i = 0; i < 16; i++) {
    gardenPts.push([-20.4 + (i % 2) * 1.1, 0.78, -8 + i * 2.1]);
  }
  for (let i = 0; i < 10; i++) {
    gardenPts.push([28.0 + i * 1.2, 0.74, 24.85]);
  }
  const gardenLights = new THREE.InstancedMesh(microGeo, flowerGoldMat, gardenPts.length);
  const gardenBlooms = new THREE.InstancedMesh(microGeo, flowerLilacMat, gardenPts.length);
  gardenPts.forEach(([gx, gy, gz], idx) => {
    dummy.position.set(gx, gy - 0.14, gz);
    dummy.rotation.set(0, idx * 0.5, 0);
    dummy.scale.set(0.65, 0.5, 0.65);
    dummy.updateMatrix();
    gardenLights.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(gx + 0.32, gy + 0.04, gz - 0.2);
    dummy.scale.set(1.25, 0.85, 1.25);
    dummy.updateMatrix();
    gardenBlooms.setMatrixAt(idx, dummy.matrix);
  });
  gardenLights.instanceMatrix.needsUpdate = true;
  gardenBlooms.instanceMatrix.needsUpdate = true;
  exteriorGroup.add(gardenLights, gardenBlooms);
}
