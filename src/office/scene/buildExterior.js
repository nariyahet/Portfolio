import * as THREE from "three";

/**
 * Builds the proportioned ~2,000 sq ft (12.00m x 15.48m usable interior)
 * daylight glazed perimeter shell, compact Entrance Vestibule porch (z = +9.9..+12.6),
 * and Floor 05 Lobby portal preview for standalone /office (matching HQ Floor 05 1:1).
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

  // ========================
  // 1. ENTRANCE FOYER EXTENSION FOR STANDALONE /office (z in [+9.9..+12.6], x in [-6.0..+6.0])
  // ========================
  addBox(12.16, 0.16, 2.85, 0, 0.08, 11.25, wMats.floorTile || mats.interiorFloor, false, true);
  addBox(2.2, 0.172, 2.6, 0, 0.088, 11.2, wMats.walkwayCarpet || mats.corridorRunner, false, true);
  addBox(0.06, 0.176, 2.6, -1.13, 0.09, 11.2, wMats.champagneGold || mats.titanium, false, true);
  addBox(0.06, 0.176, 2.6, 1.13, 0.09, 11.2, wMats.champagneGold || mats.titanium, false, true);

  // ========================
  // 2. FULL-HEIGHT WARM IVORY GLAZED PERIMETER SHELL (x = ±6.08, z in [-5.66..+12.6])
  // ========================
  const twoWayGlassMat = wMats.glass || mats.glass;
  const frameBronze = wMats.bronzeFrame || mats.graphite;
  const ivoryWall = wMats.ivoryWall || mats.exteriorWall;
  const stoneSill = wMats.stoneSill || mats.iceSilver;
  const creamCeiling = wMats.creamCeiling || mats.iceSilverMatte;
  const oakMat = wMats.honeyOak || mats.wood;

  // North Entrance Curtain Wall (z = +12.6) opening to visible Floor 05 Elevator Vestibule
  addBox(3.4, 3.84, 0.3, -4.38, 2.04, 12.6, ivoryWall);
  addBox(3.4, 3.84, 0.3, 4.38, 2.04, 12.6, ivoryWall);

  [-2.05, 2.05].forEach((wx) => {
    addBox(1.5, 0.4, 0.22, wx, 0.28, 12.6, frameBronze);
    addBox(1.5, 2.96, 0.06, wx, 2.02, 12.6, twoWayGlassMat, false, false);
    addBox(1.5, 0.56, 0.24, wx, 3.74, 12.6, ivoryWall);
  });
  addBox(0.16, 2.8, 0.24, -1.24, 1.48, 12.6, wMats.champagneGold || mats.titanium);
  addBox(0.16, 2.8, 0.24, 1.24, 1.48, 12.6, wMats.champagneGold || mats.titanium);
  addBox(2.65, 1.15, 0.28, 0, 3.44, 12.6, ivoryWall);
  addBox(2.32, 2.66, 0.05, 0, 1.48, 12.59, twoWayGlassMat, false, false);

  // Visible Floor 05 Elevator Vestibule behind North Glass (z = +12.6..+16.6)
  addBox(11.6, 0.16, 4.1, 0, 0.08, 14.65, wMats.floorTile || mats.interiorFloor, false, true);
  addBox(0.28, 4.02, 4.1, -5.8, 2.04, 14.65, ivoryWall);
  addBox(0.28, 4.02, 4.1, 5.8, 2.04, 14.65, ivoryWall);
  addBox(11.6, 0.14, 4.1, 0, 4.04, 14.65, ivoryWall, false, true);
  addBox(11.6, 4.02, 0.3, 0, 2.04, 16.7, ivoryWall);
  addBox(3.4, 0.05, 0.22, 0, 3.92, 14.6, wMats.warmLightStrip || mats.ceilingLight, false, false);

  // West & East Full-Height Daylight Window Curtain Walls (x = ±6.08, z in [-5.66..+12.6])
  addBox(0.32, 0.42, 18.4, -6.08, 0.21, 3.45, stoneSill);
  addBox(0.32, 0.42, 18.4, 6.08, 0.21, 3.45, stoneSill);
  addBox(0.36, 0.24, 18.5, -6.08, 3.92, 3.45, ivoryWall);
  addBox(0.36, 0.24, 18.5, 6.08, 3.92, 3.45, ivoryWall);
  addBox(0.08, 3.36, 18.2, -6.08, 2.16, 3.45, twoWayGlassMat, false, false);
  addBox(0.08, 3.36, 18.2, 6.08, 2.16, 3.45, twoWayGlassMat, false, false);

  // Rear Architectural Facade Wall w/ Triple Daylight Windows (z = -5.68)
  addBox(12.3, 0.44, 0.34, 0, 0.22, -5.68, stoneSill);
  addBox(12.4, 0.26, 0.38, 0, 3.9, -5.68, ivoryWall);
  [-5.75, -3.1, 2.9, 5.75].forEach((px) => {
    addBox(0.65, 3.4, 0.34, px, 2.16, -5.68, ivoryWall);
  });
  addBox(2.3, 3.36, 0.08, -4.42, 2.16, -5.68, twoWayGlassMat, false, false);
  addBox(5.6, 3.36, 0.08, -0.1, 2.16, -5.68, twoWayGlassMat, false, false);
  addBox(2.4, 3.36, 0.08, 4.35, 2.16, -5.68, twoWayGlassMat, false, false);

  // Vertical Bronze Window Mullions (InstancedMesh)
  const mullionGeo = track(new THREE.BoxGeometry(0.11, 3.46, 0.11));
  const mullionCoords = [];
  for (let z = -5.2; z <= 12.2; z += 2.9) {
    mullionCoords.push([-6.08, 2.16, z], [6.08, 2.16, z]);
  }
  [-4.4, -1.6, 0.0, 1.4, 4.4].forEach((rx) => {
    mullionCoords.push([rx, 2.16, -5.68]);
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
  addBox(12.3, 0.16, 18.5, 0, 4.06, 3.45, ivoryWall, false, true);
  addBox(5.8, 0.06, 15.0, -0.1, 3.95, 2.2, creamCeiling, false, true);

  [-3.1, 2.9].forEach((bx) => {
    addBox(0.14, 0.14, 18.0, bx, 3.91, 3.45, oakMat, false, true);
  });
  [9.8, 6.6, 3.3, 0.0, -2.9].forEach((bz) => {
    addBox(11.9, 0.14, 0.16, 0, 3.91, bz, oakMat, false, true);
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
  atriumSign.position.set(0, 3.16, 12.42);
  atriumSign.rotation.y = Math.PI;
  scene.add(atriumSign);

  return {
    gateMeshes: [],
  };
}
