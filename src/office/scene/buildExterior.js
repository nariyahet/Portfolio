import * as THREE from "three";

/**
 * Builds the continuous indoor Entrance Atrium, full-height perimeter glazed enclosure,
 * and complete Coffered Architectural Ceiling / Roof covering all 7 zones of the
 * Main Portfolio Office (no exterior street, crosswalk, fence, guard booth, or security gate).
 */
export function buildExteriorCampus(scene, ctx, quality) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();

  const addBox = (w, h, d, x, y, z, mat, cast = false, receive = true) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = quality.shadows && cast;
    mesh.receiveShadow = quality.shadows && receive;
    scene.add(mesh);
    return mesh;
  };

  // ========================
  // 1. CONTINUOUS INDOOR ENTRANCE ATRIUM FLOORING (z = +9.6 .. +14.25)
  // Aligns flush at y = 0.16 with buildInterior's 27.5m office deck (zero step, zero road/crosswalk)
  // ========================
  addBox(27.5, 0.16, 4.75, 0, 0.08, 12.0, mats.interiorFloor, false, true);
  // Central warm champagne-oak bordered atrium carpet & subtle stone border
  addBox(3.6, 0.172, 4.2, 0.85, 0.088, 12.0, mats.corridorRunner, false, true);
  addBox(0.08, 0.176, 4.2, -0.98, 0.09, 12.0, mats.titanium, false, true);
  addBox(0.08, 0.176, 4.2, 2.68, 0.09, 12.0, mats.titanium, false, true);

  // ========================
  // 2. FULL-HEIGHT FLOOR-TO-CEILING ENCLOSURE SHELL (y = 0 .. 4.06)
  // ========================
  // North Entrance Wall (z = +14.25): Two-way glazed Floor 05 Lobby Partition & Sliding Glass Doors
  const twoWayGlassMat = track(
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
  // Solid outer wing pilasters flanking the 12.6m glazed lobby aperture
  addBox(7.8, 3.8, 0.36, -10.2, 2.02, 14.25, mats.graphiteMatte);
  addBox(7.8, 3.8, 0.36, 10.2, 2.02, 14.25, mats.graphiteMatte);
  // Glazed Partition Wings leaving center doorway opening [-1.3, +1.3] clear into Floor 05 Lobby
  [-3.82, 3.82].forEach((wx) => {
    addBox(4.95, 0.42, 0.24, wx, 0.29, 14.25, mats.graphite);
    addBox(4.95, 0.08, 0.28, wx, 0.53, 14.25, mats.titanium);
    addBox(4.95, 2.94, 0.06, wx, 2.04, 14.25, twoWayGlassMat, false, false);
    addBox(4.95, 0.56, 0.28, wx, 3.76, 14.25, mats.graphite);
  });
  [-6.2, -4.6, -2.95, 2.95, 4.6, 6.2].forEach((mx) => {
    addBox(0.09, 3.05, 0.14, mx, 2.04, 14.25, mats.graphite);
  });
  // Central Clear Glass Portal Frame & Doors (revealing real Floor 05 Elevator Lobby behind)
  addBox(0.2, 2.85, 0.26, -1.35, 1.5, 14.25, mats.titanium);
  addBox(0.2, 2.85, 0.26, 1.35, 1.5, 14.25, mats.titanium);
  addBox(2.9, 1.15, 0.32, 0, 3.46, 14.25, mats.graphite);
  addBox(2.48, 2.68, 0.05, 0, 1.5, 14.24, twoWayGlassMat, false, false);
  // Twin vertical silver pull handles on North two-way glass doors
  addBox(0.03, 0.72, 0.03, -0.15, 1.24, 14.2, mats.iceSilver, false, false);
  addBox(0.03, 0.72, 0.03, 0.15, 1.24, 14.2, mats.iceSilver, false, false);

  // Visible Floor 05 Elevator Lobby Vestibule behind North Glass (z = +14.25 .. +20.8)
  addBox(12.8, 0.16, 6.6, 0, 0.08, 17.55, mats.interiorFloor, false, true);
  addBox(2.5, 0.025, 5.8, 0, 0.172, 17.5, mats.loungeRug, false, true);
  addBox(0.32, 4.05, 6.6, -6.35, 2.04, 17.55, mats.graphiteMatte);
  addBox(0.32, 4.05, 6.6, 6.35, 2.04, 17.55, mats.graphiteMatte);
  addBox(12.8, 0.14, 6.6, 0, 4.08, 17.55, mats.graphiteMatte, false, true);
  addBox(12.8, 4.05, 0.36, 0, 2.04, 20.85, mats.graphiteMatte);
  // Elevator Brushed Titanium Portal & Closed Double Doors visible at far end of Floor 05 Lobby (z = 20.6)
  addBox(0.18, 2.7, 0.2, -1.26, 1.5, 20.64, mats.titanium);
  addBox(0.18, 2.7, 0.2, 1.26, 1.5, 20.64, mats.titanium);
  addBox(2.7, 0.18, 0.2, 0, 2.84, 20.64, mats.titanium);
  addBox(1.16, 2.58, 0.08, -0.59, 1.45, 20.62, mats.iceSilverMatte);
  addBox(1.16, 2.58, 0.08, 0.59, 1.45, 20.62, mats.iceSilverMatte);
  addBox(4.2, 0.05, 0.24, 0, 3.96, 17.6, mats.ceilingLight, false, false);
  const northLobbyLight = new THREE.PointLight(0xf6f3ec, quality.tier === "low" ? 14 : 18, 14, 1.35);
  northLobbyLight.position.set(0, 3.25, 17.2);
  scene.add(northLobbyLight);

  // Subtle wall ribs on outer solid wing piers
  [-11.8, -9.6, -7.4, 7.4, 9.6, 11.8].forEach((rx) => {
    addBox(0.14, 3.5, 0.08, rx, 2.15, 14.02, mats.titanium);
  });

  // Left & Right Full-Height Perimeter Sills, Tall Natural Daylight Glazing & Warm Cream Headers
  addBox(0.45, 0.44, 30.8, -14, 0.22, -0.9, mats.iceSilver);
  addBox(0.45, 0.44, 30.8, 14, 0.22, -0.9, mats.iceSilver);
  addBox(0.5, 0.24, 31.0, -14, 3.92, -0.9, mats.exteriorWall);
  addBox(0.5, 0.24, 31.0, 14, 3.92, -0.9, mats.exteriorWall);
  addBox(0.1, 3.36, 30.2, -14, 2.16, -0.9, mats.glass, false, false);
  addBox(0.1, 3.36, 30.2, 14, 2.16, -0.9, mats.glass, false, false);

  // Rear Full-Height Executive Feature Wall + Perimeter Glass Bays (z = -16, y = 0 .. 4.04)
  addBox(28.5, 0.48, 0.5, 0, 0.24, -16, mats.iceSilver);
  addBox(28.7, 0.26, 0.56, 0, 3.9, -16, mats.exteriorWall);
  addBox(12.2, 3.4, 0.46, 0, 2.18, -16, mats.exteriorWall);
  addBox(12.0, 3.2, 0.08, 0, 2.15, -15.72, mats.iceSilverMatte);
  addBox(2.4, 3.4, 0.46, -12.8, 2.18, -16, mats.iceSilver);
  addBox(2.4, 3.4, 0.46, 12.8, 2.18, -16, mats.iceSilver);
  addBox(5.5, 3.4, 0.1, -8.85, 2.18, -16, mats.glass, false, false);
  addBox(5.5, 3.4, 0.1, 8.85, 2.18, -16, mats.glass, false, false);

  // Vertical Graphite Window Mullions spanning full 3.45m glazing height (InstancedMesh)
  const mullionGeo = track(new THREE.BoxGeometry(0.18, 3.48, 0.18));
  const mullionCoords = [];
  for (let z = -15.5; z <= 13.8; z += 5.8) {
    mullionCoords.push([-14, 2.18, z]);
    mullionCoords.push([14, 2.18, z]);
  }
  [-11.6, -8.85, -6.1, 6.1, 8.85, 11.6].forEach((rx) => {
    mullionCoords.push([rx, 2.18, -16]);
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

  // Floor-to-Ceiling Pleated Acoustic Curtains along perimeter windows (InstancedMesh)
  const pleatGeo = track(new THREE.CylinderGeometry(0.08, 0.095, 3.42, 6));
  const lightPleats = [];
  const darkPleats = [];

  [-10.2, 1.6, 10.2].forEach((cz) => {
    for (let i = 0; i < 4; i++) {
      lightPleats.push([-13.62, 1.98, cz + i * 0.17]);
      lightPleats.push([13.62, 1.98, cz + i * 0.17]);
    }
  });
  [-11.45, -6.45, 6.15, 11.15].forEach((cx) => {
    for (let i = 0; i < 4; i++) {
      darkPleats.push([cx + i * 0.16, 2.18, -15.62]);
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

  // ========================
  // 3. WARM IVORY & OAK ARCHITECTURAL COFFERED CEILING / ROOF SYSTEM (Covers ALL 7 Zones)
  // ========================
  // Continuous structural warm-ivory ceiling slab spanning full office
  addBox(28.5, 0.16, 30.7, 0, 4.08, -0.9, mats.exteriorWall, false, true);

  // Recessed Soft-Cream Acoustic Ceiling Coffer Bays across every Office Wing
  const cofferBays = [
    [5.8, 3.6, 0, 11.8], // Entrance Atrium Bay
    [10.2, 14.5, -1.5, 1.0], // Central Open Workspace & Promenade Bay
    [6.2, 6.2, 0, -9.2], // South Hallway & CEO Approach Bay
    [5.6, 18.8, -11.0, -0.2], // West Glass Private Offices & Meeting Rooms Bay
    [9.4, 14.2, 8.5, -1.6], // East Project Boardroom & Lounge Bay
    [13.4, 5.2, 0, -13.1], // Executive CEO Suite Coffer Bay
  ];
  cofferBays.forEach(([cw, cd, cx, cz]) => {
    addBox(cw, 0.06, cd, cx, 3.97, cz, mats.iceSilverMatte, false, true);
  });

  // Architectural Honey-Oak & Champagne-Bronze Ceiling Crossbeams & Beams (y = 3.92)
  [-8.4, 3.4].forEach((bx) => {
    addBox(0.2, 0.16, 29.8, bx, 3.93, -0.9, mats.wood, false, true);
  });
  [9.6, 4.8, -0.8, -5.6, -10.2].forEach((bz) => {
    addBox(27.6, 0.16, 0.2, 0, 3.93, bz, mats.wood, false, true);
  });

  // Continuous Subtle Entrance Atrium Linear Cove Light (y = 3.93, flush inside Entrance coffer)
  addBox(3.4, 0.04, 0.24, 0, 3.93, 12.1, mats.ceilingLight, false, false);

  // Warm Atrium branding sign in Espresso Bronze + Champagne Gold + Ivory Cream
  const brandSignTex = createSignTexture(
    "HETNARIYA.DEV",
    "MAIN PORTFOLIO OFFICE · FLOOR 05",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
  );
  const signMat = track(
    new THREE.MeshBasicMaterial({
      map: brandSignTex,
    }),
  );
  const atriumSign = new THREE.Mesh(track(new THREE.PlaneGeometry(3.2, 0.85)), signMat);
  atriumSign.position.set(0, 3.22, 13.94);
  atriumSign.rotation.y = Math.PI;
  scene.add(atriumSign);

  return {
    gateMeshes: [],
  };
}
