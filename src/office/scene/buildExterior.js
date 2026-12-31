import * as THREE from "three";

/**
 * Builds the 6,960.4 sq ft (23.60m x 27.40m = 646.64 m² usable interior)
 * panoramic daylight curtain-wall perimeter shell, Entrance Vestibule porch (z = +10.0..+12.6),
 * and Floor 05 Lobby portal alignment for standalone /office (matching HQ Floor 05 1:1).
 */
export function buildExteriorCampus(scene, ctx, quality) {
  const { mats, warmMats, track, createSignTexture } = ctx;
  const wMats = warmMats || mats;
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

  const twoWayGlassMat = wMats.glass || mats.glass;
  const frameBronze = wMats.bronzeFrame || mats.graphite;
  const ivoryWall = wMats.ivoryWall || mats.exteriorWall;
  const stoneSill = wMats.stoneSill || mats.iceSilver;
  const creamCeiling = wMats.creamCeiling || mats.iceSilverMatte;
  const oakMat = wMats.honeyOak || mats.wood;

  // ========================
  // 1. ENTRANCE VESTIBULE PORCH (z in [+10.0..+12.6], x in [-6.3..+6.3])
  //    AND FLANKING ARCHITECTURAL FRONT WING CLOSURES (x in [-11.8..-6.3] & [+6.3..+11.8], z = 10.05)
  // ========================
  addBox(12.76, 0.16, 2.75, 0, 0.08, 11.3, wMats.floorTile || mats.interiorFloor, false, true);
  addBox(2.8, 0.172, 2.5, 0, 0.088, 11.25, wMats.walkwayCarpet || mats.corridorRunner, false, true);
  addBox(0.06, 0.176, 2.5, -1.43, 0.09, 11.25, wMats.champagneGold || mats.titanium, false, true);
  addBox(0.06, 0.176, 2.5, 1.43, 0.09, 11.25, wMats.champagneGold || mats.titanium, false, true);

  // Flanking front glazed & stone wing closures at z = +10.05 joining 12.6m atrium to 23.7m exterior
  [-9.1, 9.15].forEach((fx) => {
    const w = fx > 0 ? 5.7 : 5.6;
    addBox(w, 0.44, 0.3, fx, 0.22, 10.05, stoneSill);
    addBox(w, 3.36, 0.08, fx, 2.12, 10.05, twoWayGlassMat, false, false);
    addBox(w + 0.04, 0.36, 0.32, fx, 3.92, 10.05, ivoryWall);
  });

  // North Entrance Curtain Wall (z = +12.6) opening to visible Floor 05 Elevator Vestibule
  addBox(3.6, 3.84, 0.3, -4.55, 2.04, 12.6, ivoryWall);
  addBox(3.6, 3.84, 0.3, 4.55, 2.04, 12.6, ivoryWall);

  [-2.1, 2.1].forEach((wx) => {
    addBox(1.55, 0.4, 0.22, wx, 0.28, 12.6, frameBronze);
    addBox(1.55, 2.96, 0.06, wx, 2.02, 12.6, twoWayGlassMat, false, false);
    addBox(1.55, 0.56, 0.24, wx, 3.74, 12.6, ivoryWall);
  });
  addBox(0.16, 2.8, 0.24, -1.5, 1.48, 12.6, wMats.champagneGold || mats.titanium);
  addBox(0.16, 2.8, 0.24, 1.5, 1.48, 12.6, wMats.champagneGold || mats.titanium);
  addBox(3.16, 1.15, 0.28, 0, 3.44, 12.6, ivoryWall);
  addBox(2.84, 2.66, 0.05, 0, 1.48, 12.59, twoWayGlassMat, false, false);

  // Visible Floor 05 Elevator Vestibule behind North Glass (z = +12.6..+16.6)
  addBox(12.6, 0.16, 4.1, 0, 0.08, 14.65, wMats.floorTile || mats.interiorFloor, false, true);
  addBox(0.28, 4.02, 4.1, -6.3, 2.04, 14.65, ivoryWall);
  addBox(0.28, 4.02, 4.1, 6.3, 2.04, 14.65, ivoryWall);
  addBox(12.6, 0.14, 4.1, 0, 4.04, 14.65, ivoryWall, false, true);
  addBox(12.6, 4.02, 0.3, 0, 2.04, 16.7, ivoryWall);
  addBox(3.6, 0.05, 0.22, 0, 3.92, 14.6, wMats.warmLightStrip || mats.ceilingLight, false, false);

  // ========================
  // 2. FULL-HEIGHT WARM IVORY GLAZED PERIMETER SHELL (x in [-11.88..+11.98], z in [-17.48..+10.05])
  // ========================
  addBox(0.32, 0.42, 27.8, -11.88, 0.21, -3.7, stoneSill);
  addBox(0.32, 0.42, 27.8, 11.98, 0.21, -3.7, stoneSill);
  addBox(0.36, 0.26, 27.9, -11.88, 3.94, -3.7, ivoryWall);
  addBox(0.36, 0.26, 27.9, 11.98, 3.94, -3.7, ivoryWall);
  addBox(0.08, 3.38, 27.65, -11.88, 2.16, -3.7, twoWayGlassMat, false, false);
  addBox(0.08, 3.38, 27.65, 11.98, 2.16, -3.7, twoWayGlassMat, false, false);

  // Rear Architectural Facade Wall w/ Wide Panoramic Daylight Windows (z = -17.48)
  addBox(24.1, 0.44, 0.34, 0.05, 0.22, -17.48, stoneSill);
  addBox(24.2, 0.28, 0.38, 0.05, 3.94, -17.48, ivoryWall);
  [-11.55, -5.8, 5.6, 11.65].forEach((px) => {
    addBox(0.62, 3.44, 0.34, px, 2.18, -17.48, ivoryWall);
  });
  addBox(5.15, 3.38, 0.08, -8.68, 2.16, -17.48, twoWayGlassMat, false, false);
  addBox(10.8, 3.38, 0.08, -0.1, 2.16, -17.48, twoWayGlassMat, false, false);
  addBox(5.45, 3.38, 0.08, 8.63, 2.16, -17.48, twoWayGlassMat, false, false);

  // Vertical Bronze Window Mullions (InstancedMesh)
  const mullionGeo = track(new THREE.BoxGeometry(0.11, 3.48, 0.11));
  const mullionCoords = [];
  for (let z = -16.9; z <= 9.6; z += 3.2) {
    mullionCoords.push([-11.88, 2.18, z], [11.98, 2.18, z]);
  }
  [-10.1, -7.5, -3.2, -0.1, 3.0, 7.2, 10.1].forEach((rx) => {
    mullionCoords.push([rx, 2.18, -17.48]);
  });
  [-10.4, -8.0, 8.0, 10.5].forEach((fx) => {
    mullionCoords.push([fx, 2.18, 10.05]);
  });
  const mullions = new THREE.InstancedMesh(mullionGeo, frameBronze, mullionCoords.length);
  mullionCoords.forEach(([mx, my, mz], idx) => {
    dummy.position.set(mx, my, mz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mullions.setMatrixAt(idx, dummy.matrix);
  });
  mullions.instanceMatrix.needsUpdate = true;
  scene.add(mullions);

  // ========================
  // 3. WARM IVORY & OAK COFFERED CEILING / ROOF SYSTEM
  // ========================
  addBox(24.1, 0.16, 27.85, 0.05, 4.08, -3.7, ivoryWall, false, true);
  addBox(12.8, 0.16, 2.8, 0, 4.08, 11.35, ivoryWall, false, true);
  addBox(11.1, 0.06, 26.2, -0.1, 3.96, -3.7, creamCeiling, false, true);

  [-5.8, 5.6].forEach((bx) => {
    addBox(0.16, 0.14, 27.2, bx, 3.92, -3.7, oakMat, false, true);
  });
  [8.2, 3.7, -1.2, -6.1, -10.6, -15.0].forEach((bz) => {
    addBox(23.6, 0.14, 0.16, 0.05, 3.92, bz, oakMat, false, true);
  });

  const brandSignTex = createSignTexture(
    "HETNARIYA.DEV",
    "MAIN PORTFOLIO OFFICE · FLOOR 05",
    "#3F332B",
    "#F3ECE1",
    "#C5A477",
  );
  const atriumSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.6, 0.68)),
    track(new THREE.MeshBasicMaterial({ map: brandSignTex })),
  );
  atriumSign.position.set(0, 3.18, 12.42);
  atriumSign.rotation.y = Math.PI;
  scene.add(atriumSign);

  return {
    floorY: 0.16,
    gateMeshes: [],
  };
}
