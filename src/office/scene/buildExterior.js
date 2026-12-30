import * as THREE from "three";

/**
 * Builds the spacious ~2,197 sq ft (12.60m x 16.20m = 204.12 m² usable interior)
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
  // 1. ENTRANCE FOYER EXTENSION FOR STANDALONE /office (z in [+9.9..+12.6], x in [-6.3..+6.3])
  // ========================
  addBox(12.76, 0.16, 2.85, 0, 0.08, 11.25, wMats.floorTile || mats.interiorFloor, false, true);
  addBox(2.4, 0.172, 2.6, 0, 0.088, 11.2, wMats.walkwayCarpet || mats.corridorRunner, false, true);
  addBox(0.06, 0.176, 2.6, -1.23, 0.09, 11.2, wMats.champagneGold || mats.titanium, false, true);
  addBox(0.06, 0.176, 2.6, 1.23, 0.09, 11.2, wMats.champagneGold || mats.titanium, false, true);

  // ========================
  // 2. FULL-HEIGHT WARM IVORY GLAZED PERIMETER SHELL (x = ±6.38, z in [-6.38..+12.6])
  // ========================
  const twoWayGlassMat = wMats.glass || mats.glass;
  const frameBronze = wMats.bronzeFrame || mats.graphite;
  const ivoryWall = wMats.ivoryWall || mats.exteriorWall;
  const stoneSill = wMats.stoneSill || mats.iceSilver;
  const creamCeiling = wMats.creamCeiling || mats.iceSilverMatte;
  const oakMat = wMats.honeyOak || mats.wood;

  // North Entrance Curtain Wall (z = +12.6) opening to visible Floor 05 Elevator Vestibule
  addBox(3.6, 3.84, 0.3, -4.55, 2.04, 12.6, ivoryWall);
  addBox(3.6, 3.84, 0.3, 4.55, 2.04, 12.6, ivoryWall);

  [-2.1, 2.1].forEach((wx) => {
    addBox(1.55, 0.4, 0.22, wx, 0.28, 12.6, frameBronze);
    addBox(1.55, 2.96, 0.06, wx, 2.02, 12.6, twoWayGlassMat, false, false);
    addBox(1.55, 0.56, 0.24, wx, 3.74, 12.6, ivoryWall);
  });
  addBox(0.16, 2.8, 0.24, -1.26, 1.48, 12.6, wMats.champagneGold || mats.titanium);
  addBox(0.16, 2.8, 0.24, 1.26, 1.48, 12.6, wMats.champagneGold || mats.titanium);
  addBox(2.7, 1.15, 0.28, 0, 3.44, 12.6, ivoryWall);
  addBox(2.38, 2.66, 0.05, 0, 1.48, 12.59, twoWayGlassMat, false, false);

  // Visible Floor 05 Elevator Vestibule behind North Glass (z = +12.6..+16.6)
  addBox(12.2, 0.16, 4.1, 0, 0.08, 14.65, wMats.floorTile || mats.interiorFloor, false, true);
  addBox(0.28, 4.02, 4.1, -6.1, 2.04, 14.65, ivoryWall);
  addBox(0.28, 4.02, 4.1, 6.1, 2.04, 14.65, ivoryWall);
  addBox(12.2, 0.14, 4.1, 0, 4.04, 14.65, ivoryWall, false, true);
  addBox(12.2, 4.02, 0.3, 0, 2.04, 16.7, ivoryWall);
  addBox(3.6, 0.05, 0.22, 0, 3.92, 14.6, wMats.warmLightStrip || mats.ceilingLight, false, false);

  // West & East Full-Height Daylight Window Curtain Walls (x = ±6.38, z in [-6.38..+12.6])
  addBox(0.32, 0.42, 19.2, -6.38, 0.21, 3.1, stoneSill);
  addBox(0.32, 0.42, 19.2, 6.38, 0.21, 3.1, stoneSill);
  addBox(0.36, 0.24, 19.3, -6.38, 3.92, 3.1, ivoryWall);
  addBox(0.36, 0.24, 19.3, 6.38, 3.92, 3.1, ivoryWall);
  addBox(0.08, 3.36, 19.0, -6.38, 2.16, 3.1, twoWayGlassMat, false, false);
  addBox(0.08, 3.36, 19.0, 6.38, 2.16, 3.1, twoWayGlassMat, false, false);

  // Rear Architectural Facade Wall w/ Triple Daylight Windows (z = -6.38)
  addBox(12.9, 0.44, 0.34, 0, 0.22, -6.38, stoneSill);
  addBox(13.0, 0.26, 0.38, 0, 3.9, -6.38, ivoryWall);
  [-6.05, -2.5, 2.3, 6.05].forEach((px) => {
    addBox(0.62, 3.4, 0.34, px, 2.16, -6.38, ivoryWall);
  });
  addBox(2.95, 3.36, 0.08, -4.3, 2.16, -6.38, twoWayGlassMat, false, false);
  addBox(4.3, 3.36, 0.08, -0.1, 2.16, -6.38, twoWayGlassMat, false, false);
  addBox(3.15, 3.36, 0.08, 4.2, 2.16, -6.38, twoWayGlassMat, false, false);

  // Vertical Bronze Window Mullions (InstancedMesh)
  const mullionGeo = track(new THREE.BoxGeometry(0.11, 3.46, 0.11));
  const mullionCoords = [];
  for (let z = -5.8; z <= 12.2; z += 3.0) {
    mullionCoords.push([-6.38, 2.16, z], [6.38, 2.16, z]);
  }
  [-4.3, -1.2, 1.0, 4.2].forEach((rx) => {
    mullionCoords.push([rx, 2.16, -6.38]);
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
  addBox(12.9, 0.16, 19.3, 0, 4.06, 3.1, ivoryWall, false, true);
  addBox(4.8, 0.06, 15.6, -0.1, 3.95, 1.8, creamCeiling, false, true);

  [-2.5, 2.3].forEach((bx) => {
    addBox(0.14, 0.14, 18.8, bx, 3.91, 3.1, oakMat, false, true);
  });
  [9.8, 6.4, 2.9, -0.6, -2.5].forEach((bz) => {
    addBox(12.5, 0.14, 0.16, 0, 3.91, bz, oakMat, false, true);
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
