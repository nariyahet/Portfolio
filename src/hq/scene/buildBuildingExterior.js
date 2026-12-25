import * as THREE from "three";
import { HQ_CONFIG } from "../config/hqConfig";

/**
 * Builds the 10-Floor Titanium Graphite Corporate Headquarters Exterior,
 * plaza, boulevard, canopy, animated entrance glass doors, HETNARIYA.DEV branding,
 * landscaping, and collision boxes (zero Phase 2/3/4 interior furniture yet).
 */
export function buildBuildingExterior(scene, ctx, quality, collisionSystem) {
  const { mats, track, createSignTexture } = ctx;
  const dummy = new THREE.Object3D();
  const interactiveMeshes = [];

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
  ) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = quality.shadows && cast;
    mesh.receiveShadow = quality.shadows && receive;
    scene.add(mesh);
    return mesh;
  };

  // ========================
  // 1. URBAN BOULEVARD, PAVEMENT & ENTRANCE PLAZA
  // ========================
  addStaticBox(160, 0.2, 150, 0, -0.14, 4, mats.asphalt, false, true);
  // Concrete architectural podium terrace around HQ
  addStaticBox(52, 0.14, 48, 0, 0.01, 6, mats.sidewalk, false, true);
  // Polished Ice Silver central approach runway leading into entrance
  addStaticBox(8.6, 0.06, 20.5, 0, 0.06, 15.8, mats.walkwayTile, false, true);
  // Recessed Porcelain interior vestibule threshold floor (behind entrance doors z = 1.4..6.0)
  addStaticBox(21.4, 0.08, 4.9, 0, 0.06, 3.6, mats.interiorFloor, false, true);

  // Foreground multi-lane street + crosswalk
  addStaticBox(120, 0.06, 9.6, 0, 0.01, 31.2, mats.asphalt, false, true);
  addStaticBox(120, 0.08, 0.25, 0, 0.02, 26.4, mats.sidewalk, false, false);

  const laneDashGeo = track(new THREE.PlaneGeometry(3.2, 0.18));
  const laneDashes = new THREE.InstancedMesh(laneDashGeo, mats.roadLine, 12);
  for (let i = 0; i < 12; i++) {
    dummy.position.set(-44 + i * 8, 0.05, 31.2);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    laneDashes.setMatrixAt(i, dummy.matrix);
  }
  laneDashes.instanceMatrix.needsUpdate = true;
  scene.add(laneDashes);

  const stripeGeo = track(new THREE.PlaneGeometry(0.68, 5.4));
  const crosswalk = new THREE.InstancedMesh(stripeGeo, mats.roadLine, 7);
  for (let i = 0; i < 7; i++) {
    dummy.position.set(-3.6 + i * 1.2, 0.05, 31.2);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    crosswalk.setMatrixAt(i, dummy.matrix);
  }
  crosswalk.instanceMatrix.needsUpdate = true;
  scene.add(crosswalk);

  // ========================
  // 2. 10-FLOOR TITANIUM GRAPHITE SKYSCRAPER FACADE
  // ========================
  const W = HQ_CONFIG.buildingWidth; // 22
  const D = HQ_CONFIG.buildingDepth; // 16
  const cz = HQ_CONFIG.buildingCenterZ; // -2 (front at z = +6, rear at z = -10)
  const floor1H = HQ_CONFIG.groundFloorHeight; // 4.4
  const upperH = HQ_CONFIG.upperFloorHeight; // 3.2
  const totalUpper = HQ_CONFIG.totalFloors - 1; // 9 upper floors (Floors 2..10)
  const upperSpanH = totalUpper * upperH; // 28.8
  const roofBaseY = floor1H + upperSpanH; // 33.2

  // Ground-floor outer Graphite masonry flank walls + recessed glass atrium
  // Left & Right front bays leave central doorway opening x in [-2.2, 2.2]
  addStaticBox(8.6, floor1H, 0.5, -6.7, floor1H / 2, 6, mats.graphite);
  addStaticBox(8.6, floor1H, 0.5, 6.7, floor1H / 2, 6, mats.graphite);
  // Glass display bays embedded in Ground Floor wings
  addStaticBox(7.2, 3.1, 0.62, -6.7, 2.15, 6, mats.glass, false, false);
  addStaticBox(7.2, 3.1, 0.62, 6.7, 2.15, 6, mats.glass, false, false);
  // Entrance lintel header above glass doors (door height 3.2m, header 3.2..4.4)
  addStaticBox(4.8, 1.2, 0.56, 0, 3.8, 6, mats.graphite);
  addStaticBox(4.9, 0.14, 0.64, 0, 3.22, 6, mats.titanium);

  // Ground floor side & rear walls + interior vestibule partition (Phase 1 enclosed lobby)
  addStaticBox(0.55, floor1H, D, -W / 2 + 0.27, floor1H / 2, cz, mats.graphite);
  addStaticBox(0.55, floor1H, D, W / 2 - 0.27, floor1H / 2, cz, mats.graphite);
  addStaticBox(W, floor1H, 0.55, 0, floor1H / 2, cz - D / 2 + 0.27, mats.graphite);

  // Clean Titanium Graphite vestibule backdrop at z = 1.4 inside atrium (before Phase 2 reception is added)
  addStaticBox(W - 1.2, 3.6, 0.3, 0, 1.8, 1.4, mats.graphiteMatte);
  const vestibuleTex = createSignTexture(
    "HETNARIYA.DEV",
    "ATRIUM ACCESS · RECEPTION OPENING PHASE 2",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const vestibuleMat = track(new THREE.MeshBasicMaterial({ map: vestibuleTex }));
  const vestibuleBoard = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.8, 1.7)),
    vestibuleMat,
  );
  vestibuleBoard.position.set(0, 1.95, 1.58);
  scene.add(vestibuleBoard);

  // Upper 9 Floors (Floors 2..10): Architectural core + tinted curtain-wall shell
  const coreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b444f,
      roughness: 0.45,
      metalness: 0.35,
      emissive: 0x5c6875,
      emissiveIntensity: 0.28,
    }),
  );
  addStaticBox(W - 0.8, upperSpanH, D - 0.8, 0, floor1H + upperSpanH / 2, cz, coreMat, true, false);

  // Continuous tinted glass curtain-wall shell wrapping Floors 2..10
  const curtainGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9aa9b8,
      roughness: 0.14,
      metalness: 0.62,
      transparent: true,
      opacity: 0.46,
    }),
  );
  addStaticBox(
    W - 0.16,
    upperSpanH - 0.1,
    D - 0.16,
    0,
    floor1H + upperSpanH / 2,
    cz,
    curtainGlassMat,
    false,
    false,
  );

  // Distinct Per-Floor Spandrel Trims + Floor Slab Strips (Clearly shows 10 separate floors!)
  const spandrelGeo = track(new THREE.BoxGeometry(W + 0.36, 0.42, D + 0.36));
  const accentStripGeo = track(new THREE.BoxGeometry(W + 0.42, 0.12, D + 0.42));
  const slabCount = HQ_CONFIG.totalFloors; // levels 1..10 tops
  const spandrels = new THREE.InstancedMesh(spandrelGeo, mats.graphite, slabCount);
  const accentStrips = new THREE.InstancedMesh(accentStripGeo, mats.titanium, slabCount);
  spandrels.castShadow = quality.shadows;

  for (let f = 0; f < slabCount; f++) {
    const levelY = floor1H + f * upperH;
    dummy.position.set(0, levelY, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    spandrels.setMatrixAt(f, dummy.matrix);

    dummy.position.set(0, levelY + 0.24, cz);
    dummy.updateMatrix();
    accentStrips.setMatrixAt(f, dummy.matrix);
  }
  spandrels.instanceMatrix.needsUpdate = true;
  accentStrips.instanceMatrix.needsUpdate = true;
  scene.add(spandrels, accentStrips);

  // Vertical Architectural Columns climbing all 10 floors (front, rear & flanks via InstancedMesh)
  const colPositions = [
    [-10.9, 6.08],
    [-6.7, 6.08],
    [-2.55, 6.08],
    [2.55, 6.08],
    [6.7, 6.08],
    [10.9, 6.08],
    [-10.9, -10.08],
    [-3.6, -10.08],
    [3.6, -10.08],
    [10.9, -10.08],
    [-11.08, -2.0],
    [-11.08, 2.0],
    [11.08, -2.0],
    [11.08, 2.0],
  ];
  const colHeight = roofBaseY + 0.6;
  const colGeo = track(new THREE.BoxGeometry(0.48, colHeight, 0.48));
  const columns = new THREE.InstancedMesh(colGeo, mats.iceSilver, colPositions.length);
  columns.castShadow = quality.shadows;
  colPositions.forEach(([cxPos, czPos], idx) => {
    dummy.position.set(cxPos, colHeight / 2, czPos);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    columns.setMatrixAt(idx, dummy.matrix);
  });
  columns.instanceMatrix.needsUpdate = true;
  scene.add(columns);

  // Thin Vertical Window Mullions across curtain-wall upper facade (High/Medium)
  if (quality.tier !== "low") {
    const mullionGeo = track(new THREE.BoxGeometry(0.1, upperSpanH, 0.14));
    const mullionCoords = [];
    for (let mx = -9.2; mx <= 9.2; mx += 2.3) {
      if (Math.abs(mx + 6.7) > 0.4 && Math.abs(mx - 6.7) > 0.4 && Math.abs(Math.abs(mx) - 2.55) > 0.4) {
        mullionCoords.push([mx, floor1H + upperSpanH / 2, 6.02]);
        mullionCoords.push([mx, floor1H + upperSpanH / 2, -10.02]);
      }
    }
    const mullions = new THREE.InstancedMesh(mullionGeo, mats.graphite, mullionCoords.length);
    mullionCoords.forEach(([mx, my, mz], idx) => {
      dummy.position.set(mx, my, mz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mullions.setMatrixAt(idx, dummy.matrix);
    });
    mullions.instanceMatrix.needsUpdate = true;
    scene.add(mullions);
  }

  // Rooftop Architectural Crown & Illuminated HETNARIYA.DEV Tower Branding
  addStaticBox(W + 0.6, 0.9, D + 0.6, 0, roofBaseY + 0.65, cz, mats.graphite);
  addStaticBox(15.2, 1.85, 10.6, 0, roofBaseY + 1.9, cz - 0.5, mats.graphiteMatte);
  addStaticBox(15.5, 0.18, 10.9, 0, roofBaseY + 2.86, cz - 0.5, mats.iceSilver);

  const roofSignTex = createSignTexture(
    "HETNARIYA.DEV",
    "CORPORATE HEADQUARTERS",
    "#30343b",
    "#dce1e5",
    "#89939d",
  );
  const roofSignMat = track(new THREE.MeshBasicMaterial({ map: roofSignTex }));
  const roofSign = new THREE.Mesh(track(new THREE.PlaneGeometry(11.6, 2.2)), roofSignMat);
  roofSign.position.set(0, roofBaseY + 1.85, cz - 0.5 + 5.34);
  scene.add(roofSign);

  // ========================
  // 3. ARCHITECTURAL ENTRANCE CANOPY, BRANDING & ANIMATED GLASS DOORS
  // ========================
  // Grand cantilevered entrance canopy projecting forward over plaza (z = 6.0 -> 9.4)
  addStaticBox(9.2, 0.36, 3.6, 0, 3.65, 7.75, mats.graphite);
  addStaticBox(9.4, 0.1, 3.8, 0, 3.86, 7.75, mats.iceSilver);
  addStaticBox(5.2, 0.06, 2.2, 0, 3.44, 7.7, mats.ceilingLight, false, false);
  // Twin Titanium diagonal canopy tie-columns resting cleanly outside doorway clearance
  addStaticBox(0.32, 3.55, 0.32, -4.1, 1.775, 9.15, mats.titanium);
  addStaticBox(0.32, 3.55, 0.32, 4.1, 1.775, 9.15, mats.titanium);

  // Canopy front HETNARIYA.DEV Illuminated Entrance Fascia
  const canopyTex = createSignTexture(
    "HETNARIYA.DEV",
    "MAIN ENTRANCE · 10 FLOORS",
    "#252930",
    "#dce1e5",
    "#89939d",
  );
  const canopySignMat = track(new THREE.MeshBasicMaterial({ map: canopyTex }));
  const canopySign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.8, 1.1)),
    canopySignMat,
  );
  canopySign.position.set(0, 4.45, 9.56);
  // Backing plate for crisp silhouette from oblique angles
  addStaticBox(7.0, 1.25, 0.18, 0, 4.45, 9.46, mats.graphite);
  scene.add(canopySign);

  // Animated Two-Leaf Sliding Entrance Glass Doors (z = 6.0, x in [-2.2, +2.2])
  const buildDoorLeaf = (initX) => {
    const group = new THREE.Group();
    group.position.set(initX, 0.08, 6.0);

    const glassLeaf = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.12, 3.04, 0.08)),
      mats.glass,
    );
    glassLeaf.position.set(0, 1.54, 0);
    const frameTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.16, 0.12, 0.12)),
      mats.titanium,
    );
    frameTop.position.set(0, 3.02, 0);
    const frameBot = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.16, 0.14, 0.12)),
      mats.graphite,
    );
    frameBot.position.set(0, 0.07, 0);
    const handleBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.07, 0.9, 0.14)),
      mats.iceSilver,
    );
    handleBar.position.set(initX < 0 ? 0.85 : -0.85, 1.15, 0.04);

    [glassLeaf, frameTop, frameBot, handleBar].forEach((m) => {
      m.userData = { interactionType: "entrance_door" };
      interactiveMeshes.push(m);
    });

    group.add(glassLeaf, frameTop, frameBot, handleBar);
    scene.add(group);
    return group;
  };

  const leftEntranceDoor = buildDoorLeaf(-1.08);
  const rightEntranceDoor = buildDoorLeaf(1.08);

  // ========================
  // 4. EXTERIOR PLANTERS, ARCHITECTURAL TREES & BOLLARD LAMPS (InstancedMesh)
  // ========================
  const planterBeds = [
    [-7.6, 8.2],
    [7.6, 8.2],
    [-7.6, 17.8],
    [7.6, 17.8],
  ];
  const planterBoxGeo = track(new THREE.BoxGeometry(4.4, 0.56, 2.6));
  const planterSoilGeo = track(new THREE.BoxGeometry(4.1, 0.58, 2.3));
  const planters = new THREE.InstancedMesh(planterBoxGeo, mats.graphite, planterBeds.length);
  const soils = new THREE.InstancedMesh(planterSoilGeo, mats.darkMetal, planterBeds.length);
  planters.castShadow = quality.shadows;

  planterBeds.forEach(([px, pz], idx) => {
    dummy.position.set(px, 0.34, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    planters.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 0.36, pz);
    dummy.updateMatrix();
    soils.setMatrixAt(idx, dummy.matrix);
  });
  planters.instanceMatrix.needsUpdate = true;
  soils.instanceMatrix.needsUpdate = true;
  scene.add(planters, soils);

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
  const trunkGeo = track(new THREE.CylinderGeometry(0.2, 0.28, 2.1, 8));
  const crownMainGeo = track(new THREE.DodecahedronGeometry(1.35, 0));
  const crownTopGeo = track(new THREE.DodecahedronGeometry(0.95, 0));
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, treeCoords.length);
  const crownsMain = new THREE.InstancedMesh(crownMainGeo, mats.foliageDark, treeCoords.length);
  const crownsTop = new THREE.InstancedMesh(crownTopGeo, mats.foliage, treeCoords.length);
  trunks.castShadow = quality.shadows;
  crownsMain.castShadow = quality.shadows;

  treeCoords.forEach(([tx, tz], idx) => {
    const baseY = Math.abs(tx) < 12 ? 0.58 : 0.08;
    dummy.position.set(tx, baseY + 1.0, tz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, baseY + 2.55, tz);
    dummy.updateMatrix();
    crownsMain.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx + 0.14, baseY + 3.45, tz - 0.1);
    dummy.updateMatrix();
    crownsTop.setMatrixAt(idx, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  crownsMain.instanceMatrix.needsUpdate = true;
  crownsTop.instanceMatrix.needsUpdate = true;
  scene.add(trunks, crownsMain, crownsTop);

  // Avenue Light Bollards along entrance walkway
  const lampCoords = [
    [-4.6, 12.2],
    [4.6, 12.2],
    [-4.6, 18.8],
    [4.6, 18.8],
    [-12, 25.5],
    [12, 25.5],
  ];
  const poleGeo = track(new THREE.BoxGeometry(0.18, 2.5, 0.18));
  const headGeo = track(new THREE.BoxGeometry(0.45, 0.12, 0.45));
  const poles = new THREE.InstancedMesh(poleGeo, mats.graphite, lampCoords.length);
  const heads = new THREE.InstancedMesh(headGeo, mats.lampGlow, lampCoords.length);
  lampCoords.forEach(([lx, lz], idx) => {
    dummy.position.set(lx, 1.32, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx, 2.6, lz);
    dummy.updateMatrix();
    heads.setMatrixAt(idx, dummy.matrix);
  });
  poles.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;
  scene.add(poles, heads);

  // Subtle surrounding corporate skyline silhouette towers
  addStaticBox(16, 22, 16, -34, 11, -10, mats.brickBuilding, false, false);
  addStaticBox(16.4, 0.6, 16.4, -34, 22.3, -10, mats.titanium, false, false);
  addStaticBox(14, 27, 14, 34, 13.5, -8, mats.brickBuilding, false, false);
  addStaticBox(14.4, 0.6, 14.4, 34, 27.3, -8, mats.iceSilver, false, false);

  // ========================
  // 5. REGISTER SOLID COLLISION BOUNDARIES
  // ========================
  if (collisionSystem) {
    // Ground floor left/right front facade walls (leaving x in [-2.2, +2.2] entrance portal)
    collisionSystem.addBox(-11.4, -2.2, 5.4, 6.5, "facade-left");
    collisionSystem.addBox(2.2, 11.4, 5.4, 6.5, "facade-right");
    // Side walls & Phase 1 interior vestibule wall (z <= 1.75)
    collisionSystem.addBox(-11.4, -10.4, 1.2, 6.4, "side-left");
    collisionSystem.addBox(10.4, 11.4, 1.2, 6.4, "side-right");
    collisionSystem.addBox(-11.4, 11.4, -10.5, 1.78, "vestibule-wall");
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
    leftEntranceDoor,
    rightEntranceDoor,
    interactiveMeshes,
  };
}
