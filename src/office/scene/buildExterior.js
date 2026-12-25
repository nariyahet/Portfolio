import * as THREE from "three";

export function buildExteriorCampus(scene, ctx, quality) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();

  const addBox = (w, h, d, x, y, z, mat, cast = true, receive = true) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = quality.shadows && cast;
    mesh.receiveShadow = quality.shadows && receive;
    scene.add(mesh);
    return mesh;
  };

  // Outer campus plane
  const groundGeo = track(new THREE.PlaneGeometry(140, 140));
  const ground = new THREE.Mesh(groundGeo, mats.outerGround);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = quality.shadows;
  scene.add(ground);

  // Lawn / landscaped buffer around campus compound
  addBox(46, 0.08, 42, 0, 0.04, -2, mats.lawn, false, true);

  // Multi-lane asphalt road (front avenue + left cross street)
  addBox(96, 0.06, 10, 0, 0.03, 21, mats.asphalt, false, true);
  addBox(10, 0.06, 96, -27, 0.03, -4, mats.asphalt, false, true);

  // Sidewalks
  addBox(48, 0.14, 2.4, 0, 0.07, 15.2, mats.sidewalk, false, true);
  addBox(96, 0.14, 2.2, 0, 0.07, 27.1, mats.sidewalk, false, true);
  addBox(2.2, 0.14, 48, -20.9, 0.07, -2, mats.sidewalk, false, true);

  // Pedestrian crosswalk stripes (InstancedMesh)
  const stripeGeo = track(new THREE.PlaneGeometry(0.95, 4.4));
  const stripeCount = 8;
  const crosswalk = new THREE.InstancedMesh(stripeGeo, mats.roadLine, stripeCount);
  for (let i = 0; i < stripeCount; i++) {
    dummy.position.set(-7 + i * 2, 0.07, 21);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    crosswalk.setMatrixAt(i, dummy.matrix);
  }
  crosswalk.instanceMatrix.needsUpdate = true;
  scene.add(crosswalk);

  // Dashed lane center lines (InstancedMesh)
  const dashGeo = track(new THREE.PlaneGeometry(2.6, 0.22));
  const dashPositions = [];
  for (let x = -42; x <= 42; x += 6) {
    if (Math.abs(x) > 10 && Math.abs(x + 27) > 6) {
      dashPositions.push([x, 0.07, 21, 0]);
    }
  }
  for (let z = -42; z <= 14; z += 6) {
    dashPositions.push([-27, 0.07, z, Math.PI / 2]);
  }
  const laneDashes = new THREE.InstancedMesh(
    dashGeo,
    mats.roadLine,
    dashPositions.length,
  );
  dashPositions.forEach(([x, y, z, rotY], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(-Math.PI / 2, 0, rotY);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    laneDashes.setMatrixAt(i, dummy.matrix);
  });
  laneDashes.instanceMatrix.needsUpdate = true;
  scene.add(laneDashes);

  // Adjacent background corporate towers (Titanium Graphite Industrial Luxury skyline)
  addBox(12, 8.8, 22, -39, 4.4, -4, mats.brickBuilding, false, false);
  addBox(12.5, 0.5, 22.5, -39, 9.0, -4, mats.titanium, false, false);
  addBox(12.2, 6.2, 19.6, -39, 4.5, -4, mats.buildingWindow, false, false);

  addBox(16, 7.6, 10, -18, 3.8, -27, mats.graphite, false, false);
  addBox(16.4, 0.45, 10.4, -18, 7.8, -27, mats.titanium, false, false);
  addBox(14.2, 5.2, 10.1, -18, 3.8, -27, mats.buildingWindow, false, false);

  addBox(18, 9.2, 10, 22, 4.6, -26, mats.graphite, false, false);
  addBox(18.4, 0.45, 10.4, 22, 9.4, -26, mats.iceSilver, false, false);
  addBox(16.2, 6.6, 10.1, 22, 4.7, -26, mats.buildingWindow, false, false);

  // Front entrance walkway leading to gate & lobby (clean separation above sidewalk)
  addBox(5.6, 0.16, 3.2, 0, 0.085, 15.2, mats.walkwayTile, false, true);

  // ========================================================
  // ARCHITECTURAL SHELL: FLOOR-TO-CEILING WINDOWS, MULLIONS & CURTAINS
  // Cutaway height (y <= 2.65m side, <= 2.85m rear) preserves all isometric camera angles
  // ========================================================
  // Left & Right low Ice Silver perimeter sills + Titanium top cap rails
  addBox(0.45, 0.48, 30.2, -14, 0.24, -1, mats.iceSilver);
  addBox(0.45, 0.48, 30.2, 14, 0.24, -1, mats.iceSilver);
  addBox(0.5, 0.14, 30.4, -14, 2.58, -1, mats.titanium);
  addBox(0.5, 0.14, 30.4, 14, 2.58, -1, mats.titanium);

  // Side floor-to-ceiling tinted glass window panels
  addBox(0.1, 2.04, 29.4, -14, 1.5, -1, mats.glass, false, false);
  addBox(0.1, 2.04, 29.4, 14, 1.5, -1, mats.glass, false, false);

  // Rear architectural wall: solid Executive backdrop piers + 2 side floor-to-ceiling window bays
  addBox(28.5, 0.48, 0.5, 0, 0.24, -16, mats.iceSilver);
  addBox(28.7, 0.16, 0.56, 0, 2.82, -16, mats.titanium);
  // Central solid Graphite & Ice Silver feature wall behind Executive Desk
  addBox(12.2, 2.26, 0.46, 0, 1.61, -16, mats.graphite);
  addBox(12.0, 2.05, 0.08, 0, 1.58, -15.72, mats.iceSilverMatte);
  // Outer rear corner solid piers
  addBox(2.4, 2.26, 0.46, -12.8, 1.61, -16, mats.iceSilver);
  addBox(2.4, 2.26, 0.46, 12.8, 1.61, -16, mats.iceSilver);
  // Rear left & right floor-to-ceiling glass bays
  addBox(5.5, 2.26, 0.1, -8.85, 1.61, -16, mats.glass, false, false);
  addBox(5.5, 2.26, 0.1, 8.85, 1.61, -16, mats.glass, false, false);

  // Graphite architectural window mullions via InstancedMesh
  const mullionGeo = track(new THREE.BoxGeometry(0.18, 2.15, 0.18));
  const mullionCoords = [];
  for (let z = -15.5; z <= 13.5; z += 5.8) {
    mullionCoords.push([-14, 1.52, z]);
    mullionCoords.push([14, 1.52, z]);
  }
  [-11.6, -8.85, -6.1, 6.1, 8.85, 11.6].forEach((rx) => {
    mullionCoords.push([rx, 1.61, -16]);
  });
  const mullions = new THREE.InstancedMesh(
    mullionGeo,
    mats.graphite,
    mullionCoords.length,
  );
  mullionCoords.forEach(([mx, my, mz], idx) => {
    dummy.position.set(mx, my, mz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mullions.setMatrixAt(idx, dummy.matrix);
  });
  mullions.instanceMatrix.needsUpdate = true;
  scene.add(mullions);

  // Stylish Pleated Vertical Curtains along perimeter windows (InstancedMesh folds)
  const pleatGeo = track(new THREE.CylinderGeometry(0.08, 0.095, 2.26, 6));
  const lightPleats = [];
  const darkPleats = [];

  // Left & right window edge drapery panels
  [-10.2, 1.6, 10.2].forEach((cz) => {
    for (let i = 0; i < 4; i++) {
      lightPleats.push([-13.62, 1.38, cz + i * 0.17]);
      lightPleats.push([13.62, 1.38, cz + i * 0.17]);
    }
  });
  // Rear window bay drapes framing rear glass windows
  [-11.45, -6.45, 6.15, 11.15].forEach((cx) => {
    for (let i = 0; i < 4; i++) {
      darkPleats.push([cx + i * 0.16, 1.62, -15.62]);
    }
  });

  const addCurtainMesh = (coords, mat) => {
    if (coords.length === 0) return;
    const mesh = new THREE.InstancedMesh(pleatGeo, mat, coords.length);
    coords.forEach(([x, y, z], idx) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
  };
  addCurtainMesh(lightPleats, mats.curtainLight);
  addCurtainMesh(darkPleats, mats.curtainDark);

  // Front compound wall left & right with Titanium/Graphite railing toppers
  addBox(10.6, 0.75, 0.45, -8.7, 0.38, 14, mats.iceSilver);
  addBox(10.6, 0.75, 0.45, 8.7, 0.38, 14, mats.iceSilver);
  addBox(10.6, 0.1, 0.12, -8.7, 1.55, 14, mats.graphite);
  addBox(10.6, 0.1, 0.12, 8.7, 1.55, 14, mats.graphite);

  // Instanced iron fence bars along front & side railings
  const barGeo = track(new THREE.BoxGeometry(0.08, 0.8, 0.08));
  const barPositions = [];
  for (let x = -13.6; x <= -3.8; x += 0.55) barPositions.push([x, 1.15, 14]);
  for (let x = 3.8; x <= 13.6; x += 0.55) barPositions.push([x, 1.15, 14]);
  const fenceBars = new THREE.InstancedMesh(
    barGeo,
    mats.graphite,
    barPositions.length,
  );
  barPositions.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    fenceBars.setMatrixAt(idx, dummy.matrix);
  });
  fenceBars.instanceMatrix.needsUpdate = true;
  scene.add(fenceBars);

  // Gate pillars
  addBox(0.78, 2.15, 0.78, -3.2, 1.08, 14, mats.titanium);
  addBox(0.78, 2.15, 0.78, 3.2, 1.08, 14, mats.titanium);

  // Security guard booth (left of gate — Titanium Graphite)
  addBox(3.1, 2.15, 2.5, -6.1, 1.08, 12.1, mats.iceSilver);
  addBox(3.45, 0.24, 2.85, -6.1, 2.26, 12.1, mats.graphite);
  addBox(1.8, 0.9, 2.56, -6.1, 1.35, 12.1, mats.glass, false, false);

  // Branding banners ("HETNARIYA.DEV / TITANIUM CORPORATE HQ")
  const brandSignTex = createSignTexture(
    "HETNARIYA.DEV",
    "TITANIUM CORPORATE HQ",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const signMat = track(
    new THREE.MeshBasicMaterial({
      map: brandSignTex,
    }),
  );

  const boothBannerGeo = track(new THREE.BoxGeometry(2.7, 0.72, 0.08));
  const boothBanner = new THREE.Mesh(boothBannerGeo, [
    mats.graphite,
    mats.graphite,
    mats.graphite,
    mats.graphite,
    signMat,
    mats.graphite,
  ]);
  boothBanner.position.set(-6.1, 1.25, 14.32);
  scene.add(boothBanner);

  const lobbyWallSignGeo = track(new THREE.BoxGeometry(4.4, 1.15, 0.1));
  const lobbyWallSign = new THREE.Mesh(lobbyWallSignGeo, [
    mats.graphite,
    mats.graphite,
    mats.graphite,
    mats.graphite,
    signMat,
    mats.graphite,
  ]);
  lobbyWallSign.position.set(5.4, 1.85, 9.6);
  scene.add(lobbyWallSign);

  // Animated Two-Leaf Entrance Gate (pivots around outer pillars)
  const gateGroup = new THREE.Group();
  scene.add(gateGroup);

  const leftGatePivot = new THREE.Group();
  leftGatePivot.position.set(-2.85, 0.95, 14);
  const rightGatePivot = new THREE.Group();
  rightGatePivot.position.set(2.85, 0.95, 14);

  const leafFrameGeo = track(new THREE.BoxGeometry(2.7, 1.3, 0.1));
  const leftLeaf = new THREE.Mesh(leafFrameGeo, mats.gateMetal);
  leftLeaf.position.set(1.35, 0, 0);
  leftLeaf.castShadow = quality.shadows;
  leftLeaf.userData = { interactionType: "gate" };

  const rightLeaf = new THREE.Mesh(leafFrameGeo, mats.gateMetal);
  rightLeaf.position.set(-1.35, 0, 0);
  rightLeaf.castShadow = quality.shadows;
  rightLeaf.userData = { interactionType: "gate" };

  const leafInsetGeo = track(new THREE.BoxGeometry(2.3, 0.9, 0.14));
  const leftInset = new THREE.Mesh(leafInsetGeo, mats.glass);
  leftInset.position.set(1.35, 0, 0);
  leftInset.userData = { interactionType: "gate" };

  const rightInset = new THREE.Mesh(leafInsetGeo, mats.glass);
  rightInset.position.set(-1.35, 0, 0);
  rightInset.userData = { interactionType: "gate" };

  leftGatePivot.add(leftLeaf, leftInset);
  rightGatePivot.add(rightLeaf, rightInset);
  gateGroup.add(leftGatePivot, rightGatePivot);

  // Parking bay (right exterior of compound, elevated cleanly above lawn)
  addBox(8.5, 0.08, 17, 18.5, 0.055, 2, mats.asphalt, false, true);
  const pLineGeo = track(new THREE.PlaneGeometry(4.8, 0.14));
  const pLineOffsets = [-4.5, -0.5, 3.5, 7.5];
  pLineOffsets.forEach((z) => {
    const line = new THREE.Mesh(pLineGeo, mats.parkingLine);
    line.rotation.x = -Math.PI / 2;
    line.position.set(18.5, 0.098, z);
    scene.add(line);
  });

  // 3 Stylized Executive Cars in parking bay (Ice Silver, Titanium, Graphite)
  const carColors = [0xdce1e5, 0x89939d, 0x30343b];
  const carZ = [-2.5, 1.5, 5.5];
  const wheelGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14));
  const carBodyGeo = track(new THREE.BoxGeometry(3.3, 0.65, 1.65));
  const carCabinGeo = track(new THREE.BoxGeometry(1.75, 0.55, 1.42));
  const blobGeo = track(new THREE.CircleGeometry(1.7, 18));

  carColors.forEach((color, idx) => {
    const carGroup = new THREE.Group();
    carGroup.position.set(18.6, 0.096, carZ[idx]);

    const bodyMat = track(
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.32,
        metalness: 0.58,
      }),
    );

    const body = new THREE.Mesh(carBodyGeo, bodyMat);
    body.position.y = 0.52;
    body.castShadow = quality.shadows;

    const cabin = new THREE.Mesh(carCabinGeo, mats.glass);
    cabin.position.set(-0.1, 1.08, 0);
    cabin.castShadow = quality.shadows;

    const shadow = new THREE.Mesh(blobGeo, mats.shadowBlob);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(1.2, 0.65, 1);
    shadow.position.y = 0.02;

    const wheelCoords = [
      [-1.0, 0.32, 0.82],
      [1.0, 0.32, 0.82],
      [-1.0, 0.32, -0.82],
      [1.0, 0.32, -0.82],
    ];
    wheelCoords.forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, mats.darkMetal);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      carGroup.add(wheel);
    });

    carGroup.add(shadow, body, cabin);
    scene.add(carGroup);
  });

  // Streetlights (InstancedMesh poles + glow heads)
  const lampPositions = [
    [-16, 15.2],
    [-6, 15.2],
    [6, 15.2],
    [16, 15.2],
    [-20.8, 4],
    [-20.8, -8],
  ];
  const poleGeo = track(new THREE.CylinderGeometry(0.08, 0.11, 4.4, 10));
  const lampHeadGeo = track(new THREE.BoxGeometry(0.55, 0.18, 0.35));

  const poles = new THREE.InstancedMesh(
    poleGeo,
    mats.darkMetal,
    lampPositions.length,
  );
  const lampHeads = new THREE.InstancedMesh(
    lampHeadGeo,
    mats.lampGlow,
    lampPositions.length,
  );
  lampPositions.forEach(([lx, lz], idx) => {
    dummy.position.set(lx, 2.2, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx, 4.45, lz + (lz > 10 ? 0.25 : 0));
    dummy.updateMatrix();
    lampHeads.setMatrixAt(idx, dummy.matrix);
  });
  poles.instanceMatrix.needsUpdate = true;
  lampHeads.instanceMatrix.needsUpdate = true;
  scene.add(poles, lampHeads);

  // Exterior Trees (InstancedMesh trunks + canopies)
  const treeCoords = [
    [-17.2, 11.5, 1.0],
    [-17.2, 2.0, 1.15],
    [-17.2, -9.0, 0.95],
    [17.5, -11.5, 1.1],
    [11.2, 12.2, 0.85],
    [-11.8, -19.2, 1.05],
    [11.8, -19.2, 1.0],
  ];
  const trunkGeo = track(new THREE.CylinderGeometry(0.18, 0.26, 2.0, 8));
  const canopyGeo = track(new THREE.DodecahedronGeometry(1.25, 1));

  const trunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, treeCoords.length);
  const canopies = new THREE.InstancedMesh(
    canopyGeo,
    mats.foliage,
    treeCoords.length,
  );
  canopies.castShadow = quality.shadows;

  treeCoords.forEach(([tx, tz, scale], idx) => {
    dummy.position.set(tx, 1.0 * scale, tz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 2.65 * scale, tz);
    dummy.updateMatrix();
    canopies.setMatrixAt(idx, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  scene.add(trunks, canopies);

  return {
    leftGatePivot,
    rightGatePivot,
    gateMeshes: [leftLeaf, rightLeaf, leftInset, rightInset],
  };
}
