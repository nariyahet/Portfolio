import * as THREE from "three";
import { ELEVATOR_FLOORS } from "../../elevator/elevatorConfig";
import { UNIFIED_FLOOR_LOBBIES } from "../floorContentData";
import { createLuxuryFurnitureFactory } from "../../../shared/furniture/createLuxuryFurniture";

/**
 * Unified 3-Zone Architectural Floor Layout for Floors 02–04 and 06–10
 * following the Central Elevator Lobby floor plan:
 *
 *   [ LEFT OFFICE ROOM ]  |  [ CENTRAL ELEVATOR LOBBY ]  |  [ RIGHT OFFICE ROOM ]
 *      x in [+3.2,+10.0]  |     x in [-3.15, +3.15]      |    x in [-10.0,-3.2]
 *   (Door faces -X into   | (Elevator exit at z=-6.55 -> | (Door faces +X into
 *    Central Lobby)       |  clear walk to South window) |  Central Lobby)
 *
 * Warm Luxury Corporate Palette: Warm Ivory (#E9DED0), Sand Beige (#D5BBA5),
 * Warm Walnut (#5B3C28), Dark Espresso (#432F26), Terracotta (#B97858),
 * and Brushed Champagne Gold (#C5A477) paired cleanly with the elevator core.
 */
export function buildUnifiedOfficeLobby(
  floorNumber,
  scene,
  ctx,
  quality,
  collisionSystem,
) {
  const { mats } = ctx;
  const floorInfo =
    ELEVATOR_FLOORS.find((f) => f.floor === floorNumber) || ELEVATOR_FLOORS[1];
  const lobbyConfig =
    UNIFIED_FLOOR_LOBBIES[floorNumber] || UNIFIED_FLOOR_LOBBIES[2];

  const group = new THREE.Group();
  scene.add(group);

  const floorDisposables = [];
  const interactiveMeshes = [];
  const stations = [];
  const dummy = new THREE.Object3D();

  const trackRes = (res) => {
    if (res) floorDisposables.push(res);
    return res;
  };

  // Clear active upper-floor colliders before populating this floor
  collisionSystem?.clearLayer("upperFloor");

  const unitBoxGeo = trackRes(new THREE.BoxGeometry(1, 1, 1));
  const furniture = createLuxuryFurnitureFactory(quality, trackRes);

  // Harmonized Luxury Materials
  const ivoryMarbleMat = furniture.makeMarbleMat(0xe9ded0, 0xcab69c, 0.24);
  const sandCarpetMat = furniture.makeFabricMat(0xd5bba5, 0xc2a58c, 0.9);
  const roomCarpetMat = furniture.makeFabricMat(0xdfd6c9, 0xc8bca9, 0.9);
  const ivoryPlasterMat = trackRes(
    new THREE.MeshStandardMaterial({ color: 0xebe2d6, roughness: 0.72, metalness: 0.02 }),
  );
  const warmWalnutMat = furniture.makeWoodMat(0x5b3c28, 0x3f2819, 0.38);
  const deepWalnutMat = trackRes(
    new THREE.MeshStandardMaterial({ color: 0x432f26, roughness: 0.52, metalness: 0.06 }),
  );
  const champagneGoldMat = furniture.makeMetalMat(0xc5a477, 0.28, 0.84);
  const terracottaAccentMat = furniture.makeFabricMat(0xb97858, 0x995e42, 0.82);
  const cognacLeatherMat = furniture.makeLeatherMat(0x824d31, 0.42);
  const espressoLeatherMat = furniture.makeLeatherMat(0x49352c, 0.44);
  const ivoryBoucleMat = furniture.makeFabricMat(0xede4d8, 0xd8cab7, 0.88);
  const warmCoveGlowMat = trackRes(new THREE.MeshBasicMaterial({ color: 0xffe8c8 }));
  const doorGlassMat = trackRes(
    new THREE.MeshPhysicalMaterial({
      color: 0x9db4c4,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.08,
      reflectivity: 0.75,
      depthWrite: false,
    }),
  );
  const frostedBandMat = trackRes(
    new THREE.MeshStandardMaterial({
      color: 0xe8dfd5,
      transparent: true,
      opacity: 0.55,
      roughness: 0.55,
      metalness: 0.05,
      depthWrite: false,
    }),
  );

  const addBox = (
    w,
    h,
    d,
    x,
    y,
    z,
    mat,
    {
      parent = group,
      castShadow = false,
      receiveShadow = true,
      colliderTag = null,
      camCollider = false,
    } = {},
  ) => {
    const mesh = new THREE.Mesh(unitBoxGeo, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && castShadow);
    mesh.receiveShadow = Boolean(quality.shadows && receiveShadow);
    parent.add(mesh);

    if (colliderTag && collisionSystem) {
      collisionSystem.addBox(
        x - w / 2,
        x + w / 2,
        z - d / 2,
        z + d / 2,
        colliderTag,
        "upperFloor",
      );
      if (camCollider || (parent === group && (h >= 1.1 || y + h / 2 >= 1.3))) {
        collisionSystem.addCameraBox(
          x - w / 2,
          x + w / 2,
          Math.max(0, y - h / 2),
          y + h / 2,
          z - d / 2,
          z + d / 2,
          `cam-${colliderTag}`,
          "upperFloor",
        );
      }
    }
    return mesh;
  };

  const addCollider = (minX, maxX, minZ, maxZ, tag = "lobby-obstacle") => {
    collisionSystem?.addBox(minX, maxX, minZ, maxZ, tag, "upperFloor");
  };

  const registerInteractive = (meshes, stationPayload) => {
    const list = Array.isArray(meshes) ? meshes : [meshes];
    list.forEach((m) => {
      if (!m) return;
      m.userData = {
        interactionType: "floor_station",
        stationId: stationPayload.id,
      };
      interactiveMeshes.push(m);
    });
    stations.push(stationPayload);
  };

  const makePlaqueMaterial = (
    topLabel,
    titleText,
    subText = "",
    {
      bg = "#3B2921",
      border = "#C5A477",
      titleColor = "#F5EDE3",
      subColor = "#D5BBA5",
      topColor = "#C5A477",
      width = 640,
      height = 220,
      align = "center",
    } = {},
  ) => {
    const scale = quality.tier === "low" ? 0.65 : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(128, Math.round(width * scale));
    canvas.height = Math.max(64, Math.round(height * scale));
    const c = canvas.getContext("2d");
    if (c) {
      c.save();
      c.scale(scale, scale);

      c.fillStyle = bg;
      c.fillRect(0, 0, width, height);

      c.strokeStyle = border;
      c.lineWidth = 6;
      c.strokeRect(10, 10, width - 20, height - 20);

      c.fillStyle = "rgba(197, 164, 119, 0.16)";
      c.fillRect(14, 14, width - 28, Math.round(height * 0.28));

      const xAnchor = align === "center" ? width / 2 : 34;
      c.textAlign = align;
      c.textBaseline = "middle";

      c.fillStyle = topColor;
      c.font = "bold 20px Arial, sans-serif";
      c.fillText(topLabel.toUpperCase(), xAnchor, Math.round(height * 0.21), width - 56);

      c.fillStyle = titleColor;
      c.font = "bold 32px Arial, sans-serif";
      c.fillText(titleText, xAnchor, Math.round(height * 0.56), width - 56);

      if (subText) {
        c.fillStyle = subColor;
        c.font = "600 20px Arial, sans-serif";
        c.fillText(subText, xAnchor, Math.round(height * 0.8), width - 56);
      }
      c.restore();
    }

    const tex = trackRes(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    if (quality.tier === "low") {
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
    }
    tex.needsUpdate = true;
    return trackRes(new THREE.MeshBasicMaterial({ map: tex }));
  };

  // ========================
  // 1. CONTINUOUS SLAB FLOOR, COFFERED CEILING & WARM CHANDELIER AXIS
  // Overall floorplate: x in [-10.2, 10.2], z in [-6.58, 5.75], height 3.96m
  // ========================
  addBox(20.6, 0.1, 12.6, 0, 0.05, -0.45, ivoryMarbleMat);
  // Central Elevator Lobby Runner Carpet (x in [-1.85, +1.85], z in [-5.4, +3.7])
  addBox(3.76, 0.012, 9.1, 0, 0.106, -0.85, champagneGoldMat);
  addBox(3.56, 0.014, 8.9, 0, 0.111, -0.85, sandCarpetMat);

  // Coffered Graphite Perimeter Ceiling + Warm Illuminated Central Coffer Trench
  addBox(20.6, 0.14, 12.6, 0, 4.03, -0.45, mats.graphiteMatte, { receiveShadow: false });
  addBox(5.6, 0.06, 11.4, 0, 3.94, -0.5, ivoryPlasterMat, { receiveShadow: false });

  // Recessed Linear Warm 2900K Coves across Central Lobby + Left/Right Rooms (instanced)
  const coveGeo = trackRes(new THREE.BoxGeometry(0.14, 0.035, 8.8));
  const coveXPositions = [-6.6, -2.55, 2.55, 6.6];
  const coves = trackRes(
    new THREE.InstancedMesh(coveGeo, warmCoveGlowMat, coveXPositions.length),
  );
  coveXPositions.forEach((cx, idx) => {
    dummy.position.set(cx, 3.94, -0.45);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    coves.setMatrixAt(idx, dummy.matrix);
  });
  coves.instanceMatrix.needsUpdate = true;
  group.add(coves);

  // Twin Champagne-Gold Ring Chandeliers along Central Elevator Lobby Sightline
  const buildLobbyChandelier = (cz) => {
    const ch = new THREE.Group();
    ch.position.set(0, 3.12, cz);
    group.add(ch);

    const outer = new THREE.Mesh(
      trackRes(new THREE.TorusGeometry(1.12, 0.038, 10, quality.tier === "low" ? 24 : 38)),
      champagneGoldMat,
    );
    outer.rotation.x = Math.PI / 2;
    const outerEmissive = new THREE.Mesh(
      trackRes(new THREE.TorusGeometry(1.12, 0.02, 6, quality.tier === "low" ? 24 : 38)),
      warmCoveGlowMat,
    );
    outerEmissive.rotation.x = Math.PI / 2;
    outerEmissive.position.y = -0.024;

    const inner = new THREE.Mesh(
      trackRes(new THREE.TorusGeometry(0.64, 0.032, 8, quality.tier === "low" ? 20 : 30)),
      champagneGoldMat,
    );
    inner.rotation.x = Math.PI / 2;
    inner.position.y = -0.12;
    const innerEmissive = new THREE.Mesh(
      trackRes(new THREE.TorusGeometry(0.64, 0.016, 6, quality.tier === "low" ? 20 : 30)),
      warmCoveGlowMat,
    );
    innerEmissive.rotation.x = Math.PI / 2;
    innerEmissive.position.y = -0.142;

    const rodGeo = trackRes(new THREE.CylinderGeometry(0.011, 0.011, 0.84, 6));
    for (let r = 0; r < 4; r += 1) {
      const a = (r * Math.PI) / 2 + Math.PI / 4;
      const rod = new THREE.Mesh(rodGeo, champagneGoldMat);
      rod.position.set(Math.cos(a) * 1.08, 0.41, Math.sin(a) * 1.08);
      ch.add(rod);
    }
    ch.add(outer, outerEmissive, inner, innerEmissive);
  };
  buildLobbyChandelier(-2.05);
  buildLobbyChandelier(2.25);

  // Warm 2900K Interior Illumination (optimized non-shadow point lights)
  const centerKey = new THREE.PointLight(0xffe7c8, quality.tier === "low" ? 18 : 26, 22, 1.35);
  centerKey.position.set(0, 3.25, -0.8);
  group.add(centerKey);

  if (quality.tier !== "low") {
    const leftRoomLight = new THREE.PointLight(0xffe9ce, 16, 15, 1.45);
    leftRoomLight.position.set(6.6, 3.2, 0.1);
    const rightRoomLight = new THREE.PointLight(0xffe9ce, 16, 15, 1.45);
    rightRoomLight.position.set(-6.6, 3.2, 0.1);
    group.add(leftRoomLight, rightRoomLight);
  }

  // ========================
  // 2. OUTER PERIMETER ENCLOSURE & NORTH ELEVATOR HEADER SIGNS
  // ========================
  addBox(0.32, 3.95, 12.6, -10.2, 2.02, -0.45, ivoryPlasterMat, { colliderTag: "west-wall" });
  addBox(0.32, 3.95, 12.6, 10.2, 2.02, -0.45, ivoryPlasterMat, { colliderTag: "east-wall" });
  // North Backing Walls across Left & Right Rooms behind outer portal wings
  addBox(4.0, 3.95, 0.34, -8.3, 2.02, -6.58, ivoryPlasterMat, { colliderTag: "north-west-wall" });
  addBox(4.0, 3.95, 0.34, 8.3, 2.02, -6.58, ivoryPlasterMat, { colliderTag: "north-east-wall" });

  // Central Lobby Flanking North Plaques tucked neatly inside x in [-3.1, +3.1]
  // Note: Elevator doorframe is [-1.35..+1.35], Call plate is at x = +1.56, y = 1.34
  const headerMat = makePlaqueMaterial(
    lobbyConfig.badge,
    floorInfo.title.toUpperCase(),
    "Central Elevator Lobby",
    { bg: "#2B221D", border: "#C5A477", width: 512, height: 196 },
  );
  addBox(1.48, 0.92, 0.1, 2.34, 2.24, -6.34, deepWalnutMat);
  const headerPlane = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(1.36, 0.8)), headerMat);
  headerPlane.position.set(2.34, 2.24, -6.28);
  group.add(headerPlane);

  const returnMat = makePlaqueMaterial(
    "RETURN ACCESS",
    "← ELEVATOR",
    "Travel Floors 1–10 (E)",
    { bg: "#232830", border: "#C5A477", width: 512, height: 196 },
  );
  addBox(1.48, 0.92, 0.1, -2.34, 2.24, -6.34, mats.graphite);
  const returnPlane = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(1.36, 0.8)), returnMat);
  returnPlane.position.set(-2.34, 2.24, -6.28);
  returnPlane.userData = { interactionType: "elevator_call" };
  group.add(returnPlane);
  interactiveMeshes.push(returnPlane);

  // ========================
  // 3. LEFT & RIGHT PARTITION WALLS, FACING GLASS ENTRANCES, SIGNAGE & ENCLOSED ROOM INTERIORS
  // Visitor faces +Z from Elevator: +X = Visitor LEFT, -X = Visitor RIGHT
  // Central Lobby: x in [-3.15, +3.15] (full z in [-6.58, +5.68])
  // Left Office Room: x in [+3.15, +10.05] | Right Office Room: x in [-10.05, -3.15]
  // ========================
  const buildSideOfficeSection = (sideSign, doorCfg, isLeftRoom) => {
    const partX = sideSign * 3.15; // +3.15 = Left partition, -3.15 = Right partition
    const inwardDir = -sideSign; // -1 for Left room (+X facing -X); +1 for Right room (-X facing +X)
    const doorZ = 0.15; // Centered along lobby corridor depth, clearly visible from elevator exit
    const roomCenterX = sideSign * 6.6;
    const outerWallX = sideSign * 10.04;

    // A. Continuous North-to-South Partition Wall at x = ±3.15 (separating Central Lobby from Office Room)
    // North bay: z = -6.45 .. -0.75 (length 5.7m)
    const northLen = 5.7;
    const northMidZ = -3.6;
    addBox(0.22, 0.98, northLen, partX, 0.59, northMidZ, deepWalnutMat);
    addBox(0.26, 0.08, northLen, partX, 1.1, northMidZ, champagneGoldMat);
    addBox(0.08, 1.98, northLen - 0.1, partX, 2.12, northMidZ, doorGlassMat, {
      receiveShadow: false,
    });
    addBox(0.24, 0.86, northLen, partX, 3.52, northMidZ, ivoryPlasterMat);

    // South bay: z = +1.05 .. +5.62 (length 4.57m)
    const southLen = 4.57;
    const southMidZ = 3.335;
    addBox(0.22, 0.98, southLen, partX, 0.59, southMidZ, deepWalnutMat);
    addBox(0.26, 0.08, southLen, partX, 1.1, southMidZ, champagneGoldMat);
    addBox(0.08, 1.98, southLen - 0.1, partX, 2.12, southMidZ, doorGlassMat, {
      receiveShadow: false,
    });
    addBox(0.24, 0.86, southLen, partX, 3.52, southMidZ, ivoryPlasterMat);

    // Structural Walnut Mullions along partition wall
    const mullionGeo = trackRes(new THREE.BoxGeometry(0.26, 2.02, 0.14));
    [-5.0, -2.6, 2.8, 4.7].forEach((mz) => {
      const m = new THREE.Mesh(mullionGeo, warmWalnutMat);
      m.position.set(partX, 2.12, mz);
      group.add(m);
    });

    // B. Projected Doorway Portal & Tempered Glass Entrance Door Facing Central Lobby (z = -0.75..+1.05)
    // Protrudes subtly toward center lobby (`inwardDir * 0.18`) echoing the architectural vestibule boxes in AFTER drawing
    const portalX = partX + inwardDir * 0.06;
    const jambN = addBox(0.42, 3.86, 0.24, portalX, 2.02, -0.78, deepWalnutMat);
    const jambS = addBox(0.42, 3.86, 0.24, portalX, 2.02, 1.08, deepWalnutMat);
    const transomBulkhead = addBox(0.42, 1.24, 1.72, portalX, 3.34, doorZ, ivoryPlasterMat);
    const transomTrim = addBox(0.44, 0.08, 1.88, portalX, 2.74, doorZ, champagneGoldMat);

    // Metallic Door Frame & Brass Floor Threshold Sill
    const frameN = addBox(0.28, 2.64, 0.12, partX, 1.42, doorZ - 0.78, champagneGoldMat);
    const frameS = addBox(0.28, 2.64, 0.12, partX, 1.42, doorZ + 0.78, champagneGoldMat);
    const frameTop = addBox(0.28, 0.14, 1.68, partX, 2.71, doorZ, mats.graphite);
    addBox(0.32, 0.024, 1.56, partX, 0.116, doorZ, champagneGoldMat);

    // Glass Door Leaf, Stile Rails, Frosted Center Band & Vertical Bronze Pull Handles
    const doorLeaf = addBox(0.06, 2.52, 1.42, partX, 1.38, doorZ, doorGlassMat, {
      receiveShadow: false,
    });
    const frostedBand = addBox(0.068, 0.34, 1.41, partX, 1.42, doorZ, frostedBandMat, {
      receiveShadow: false,
    });
    addBox(0.08, 2.52, 0.055, partX, 1.38, doorZ - 0.68, mats.graphite);
    addBox(0.08, 2.52, 0.055, partX, 1.38, doorZ + 0.68, mats.graphite);
    const handleOuter = addBox(
      0.09,
      0.78,
      0.045,
      partX + inwardDir * 0.085,
      1.36,
      doorZ - 0.48,
      champagneGoldMat,
    );
    addBox(
      0.09,
      0.78,
      0.045,
      partX - inwardDir * 0.085,
      1.36,
      doorZ - 0.48,
      champagneGoldMat,
    );

    // C. Dual Doorway Signage:
    // 1) Projecting Corridor Blade Sign mounted on brass bracket cleanly outside jambN toward Central Lobby
    const bladeX = partX + inwardDir * 0.78;
    const bladeBracket = addBox(
      0.16,
      0.06,
      0.06,
      partX + inwardDir * 0.28,
      2.38,
      -0.78,
      champagneGoldMat,
    );
    const bladeMat = makePlaqueMaterial(
      `${doorCfg.suiteCode} · ${isLeftRoom ? "LEFT OFFICE" : "RIGHT OFFICE"}`,
      doorCfg.signTitle,
      doorCfg.badge,
      { bg: "#2B201B", border: "#C5A477", width: 580, height: 220, align: "center" },
    );
    const bladeBacking = addBox(0.94, 0.54, 0.09, bladeX, 2.38, -0.78, deepWalnutMat);
    addBox(0.98, 0.58, 0.04, bladeX, 2.38, -0.78, champagneGoldMat);
    const bladeFaceNorth = new THREE.Mesh(
      trackRes(new THREE.PlaneGeometry(0.86, 0.46)),
      bladeMat,
    );
    bladeFaceNorth.position.set(bladeX, 2.38, -0.832);
    bladeFaceNorth.rotation.y = Math.PI;
    const bladeFaceSouth = new THREE.Mesh(
      trackRes(new THREE.PlaneGeometry(0.86, 0.46)),
      bladeMat,
    );
    bladeFaceSouth.position.set(bladeX, 2.38, -0.728);
    group.add(bladeFaceNorth, bladeFaceSouth);

    // 2) Over-Door Header Sign & Eye-Level Wall Plaque facing Central Lobby (rotation.y = inwardDir * PI/2)
    const headerPlaqueMat = makePlaqueMaterial(
      `${doorCfg.suiteCode} · ${isLeftRoom ? "LEFT ROOM" : "RIGHT ROOM"}`,
      doorCfg.signTitle,
      doorCfg.signSub,
      { bg: "#3B2921", border: "#C5A477", width: 640, height: 196, align: "center" },
    );
    const headerBacking = addBox(
      0.07,
      0.52,
      1.66,
      partX + inwardDir * 0.25,
      3.06,
      doorZ,
      deepWalnutMat,
    );
    const headerSignFace = new THREE.Mesh(
      trackRes(new THREE.PlaneGeometry(1.56, 0.44)),
      headerPlaqueMat,
    );
    headerSignFace.position.set(partX + inwardDir * 0.292, 3.06, doorZ);
    headerSignFace.rotation.y = inwardDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(headerSignFace);

    const wallPlaqueMat = makePlaqueMaterial(
      doorCfg.suiteCode,
      doorCfg.signTitle,
      doorCfg.badge,
      { bg: "#2B201B", border: "#C5A477", width: 512, height: 240, align: "center" },
    );
    const wallPlaqueBacking = addBox(
      0.07,
      0.54,
      0.86,
      partX + inwardDir * 0.145,
      1.64,
      -1.46,
      deepWalnutMat,
    );
    const wallPlaqueFace = new THREE.Mesh(
      trackRes(new THREE.PlaneGeometry(0.78, 0.46)),
      wallPlaqueMat,
    );
    wallPlaqueFace.position.set(partX + inwardDir * 0.186, 1.64, -1.46);
    wallPlaqueFace.rotation.y = inwardDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(wallPlaqueFace);

    // D. Enclosed Room Collider & Camera Ray Occluder along Partition Wall (keeps Visitor & Camera inside Central Lobby)
    const minColX = Math.min(partX - 0.24, portalX - 0.24);
    const maxColX = Math.max(partX + 0.24, portalX + 0.24);
    addCollider(minColX, maxColX, -6.58, 5.75, `${doorCfg.id}-partition`);
    collisionSystem?.addCameraBox(
      partX - 0.18,
      partX + 0.18,
      0,
      3.98,
      -6.58,
      5.75,
      `cam-${doorCfg.id}-partition`,
      "upperFloor",
    );

    // E. FULL SEPARATE ENCLOSED OFFICE ROOM INTERIOR (x = ±3.25 .. ±10.05, z = -6.45 .. +5.65)
    // Woven Room Rug + Architectural Walnut Accent Wall
    addBox(4.8, 0.016, 5.8, roomCenterX, 0.108, 0.15, champagneGoldMat);
    addBox(4.6, 0.018, 5.6, roomCenterX, 0.112, 0.15, roomCarpetMat);

    addBox(0.14, 2.8, 4.6, outerWallX - sideSign * 0.08, 1.5, 0.15, deepWalnutMat);
    addBox(0.06, 2.65, 0.06, outerWallX - sideSign * 0.14, 1.5, -2.18, warmCoveGlowMat, {
      receiveShadow: false,
    });
    addBox(0.06, 2.65, 0.06, outerWallX - sideSign * 0.14, 1.5, 2.48, warmCoveGlowMat, {
      receiveShadow: false,
    });

    // Fluted Wood Slats on Room Feature Wall (instanced per room)
    const slatGeo = trackRes(new THREE.BoxGeometry(0.08, 2.55, 0.09));
    const slatCoords = [];
    for (let s = 0; s < 10; s += 1) {
      slatCoords.push(-1.85 + s * 0.41);
    }
    const slats = trackRes(new THREE.InstancedMesh(slatGeo, warmWalnutMat, slatCoords.length));
    slatCoords.forEach((sz, idx) => {
      dummy.position.set(outerWallX - sideSign * 0.16, 1.5, 0.15 + sz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      slats.setMatrixAt(idx, dummy.matrix);
    });
    slats.instanceMatrix.needsUpdate = true;
    group.add(slats);

    // Room Signage Emblem mounted on Feature Wall inside Room (visible straight through glass entrance!)
    const roomEmblemMat = makePlaqueMaterial(
      doorCfg.suiteCode,
      doorCfg.signTitle,
      doorCfg.badge,
      { bg: "#2B201B", border: "#C5A477", width: 540, height: 190 },
    );
    const roomEmblem = new THREE.Mesh(
      trackRes(new THREE.PlaneGeometry(2.35, 0.82)),
      roomEmblemMat,
    );
    roomEmblem.position.set(outerWallX - sideSign * 0.19, 2.22, 0.15);
    roomEmblem.rotation.y = inwardDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(roomEmblem);

    // Primary Office Desk + Contoured Chair + Twin Visitor Chairs directly visible through Glass Entrance
    const deskX = roomCenterX + sideSign * 0.75; // ±7.35 (near outer wall, facing central door)
    const deskZ = isLeftRoom ? 0.15 : -0.15;
    const deskRotY = inwardDir > 0 ? Math.PI / 2 : -Math.PI / 2; // Open chair side faces outerWall, desk front faces Central Lobby!

    furniture.buildExecutiveDesk({
      x: deskX,
      y: 0.11,
      z: deskZ,
      rotY: deskRotY,
      width: 2.85,
      depth: 1.15,
      topMat: ivoryMarbleMat,
      woodMat: warmWalnutMat,
      trimMat: champagneGoldMat,
      chairFacingSide: "back",
      castShadow: quality.shadows && quality.tier === "high",
      parent: group,
    });

    // Sleek Monitor + Desk Blotter on Executive Desk
    addBox(0.32, 0.02, 0.82, deskX - sideSign * 0.12, 0.895, deskZ, espressoLeatherMat);
    addBox(0.05, 0.42, 0.78, deskX + sideSign * 0.25, 1.18, deskZ - 0.65, mats.monitorBody);
    addBox(0.22, 0.018, 0.34, deskX + sideSign * 0.18, 0.895, deskZ + 0.65, champagneGoldMat);

    // Ergonomic High-Back Executive Chair behind Desk
    furniture.buildExecutiveChair({
      x: deskX + sideSign * 0.72,
      y: 0.11,
      z: deskZ,
      rotY: deskRotY,
      outerMat: espressoLeatherMat,
      cushionMat: ivoryBoucleMat,
      metalMat: champagneGoldMat,
      highBack: true,
      castShadow: false,
      parent: group,
    });

    // Twin Visitor Barrel Armchairs in front of Desk (facing desk outward toward outer wall)
    [-0.72, 0.72].forEach((dz) => {
      furniture.buildVisitorArmchair({
        x: deskX - sideSign * 1.38,
        y: 0.11,
        z: deskZ + dz,
        rotY: sideSign > 0 ? Math.PI / 2 : -Math.PI / 2,
        upholsteryMat: isLeftRoom ? cognacLeatherMat : espressoLeatherMat,
        accentMat: deepWalnutMat,
        frameMat: champagneGoldMat,
        backDirection: "back",
        castShadow: false,
        parent: group,
      });
    });

    // South Room Corner Seating Area (overlooking Skyline Curtain Wall, visible through glass corridor)
    if (isLeftRoom) {
      furniture.buildCurvedLoungeSofa({
        x: roomCenterX,
        y: 0.11,
        z: 4.15,
        rotY: Math.PI,
        upholsteryMat: ivoryBoucleMat,
        baseMat: champagneGoldMat,
        pillowMats: [terracottaAccentMat, espressoLeatherMat, ivoryBoucleMat],
        seatWidth: 2.35,
        seatDepth: 0.84,
        pillowCount: 2,
        castShadow: false,
        parent: group,
      });
      furniture.buildLuxuryCoffeeTable({
        x: roomCenterX,
        y: 0.11,
        z: 2.85,
        width: 1.25,
        depth: 0.74,
        height: 0.36,
        topMat: ivoryMarbleMat,
        baseMat: champagneGoldMat,
        woodMat: warmWalnutMat,
        accentMat: terracottaAccentMat,
        withDecor: true,
        castShadow: false,
        parent: group,
      });
    } else {
      furniture.buildRoundedArmchair({
        x: roomCenterX - 0.85,
        y: 0.11,
        z: 3.55,
        rotY: Math.PI * 0.78,
        upholsteryMat: ivoryBoucleMat,
        baseMat: champagneGoldMat,
        pillowMat: terracottaAccentMat,
        castShadow: false,
        parent: group,
      });
      furniture.buildRoundedArmchair({
        x: roomCenterX + 0.85,
        y: 0.11,
        z: 3.55,
        rotY: -Math.PI * 0.78,
        upholsteryMat: cognacLeatherMat,
        baseMat: champagneGoldMat,
        pillowMat: ivoryBoucleMat,
        castShadow: false,
        parent: group,
      });
      furniture.buildLuxuryCoffeeTable({
        x: roomCenterX,
        y: 0.11,
        z: 2.65,
        width: 0.86,
        depth: 0.86,
        height: 0.38,
        topMat: ivoryMarbleMat,
        baseMat: champagneGoldMat,
        woodMat: warmWalnutMat,
        round: true,
        withDecor: true,
        accentMat: terracottaAccentMat,
        castShadow: false,
        parent: group,
      });
    }

    // Corner Credenza + Indoor Planter inside North Corner of Each Room
    addBox(1.8, 0.78, 0.56, roomCenterX + sideSign * 0.35, 0.5, -5.85, deepWalnutMat);
    addBox(1.86, 0.05, 0.6, roomCenterX + sideSign * 0.35, 0.91, -5.85, champagneGoldMat);

    const potGeo = trackRes(new THREE.CylinderGeometry(0.26, 0.2, 0.48, 10));
    const leafGeo = trackRes(new THREE.IcosahedronGeometry(0.39, 1));
    [
      [outerWallX - sideSign * 0.75, -5.45],
      [outerWallX - sideSign * 0.75, 4.75],
    ].forEach(([px, pz]) => {
      const pot = new THREE.Mesh(potGeo, ivoryPlasterMat);
      pot.position.set(px, 0.34, pz);
      const crown = new THREE.Mesh(leafGeo, mats.foliage);
      crown.position.set(px, 0.88, pz);
      group.add(pot, crown);
    });

    // Click & Proximity Registration at Each Office Entrance facing Central Lobby
    registerInteractive(
      [
        doorLeaf,
        frostedBand,
        frameN,
        frameS,
        frameTop,
        handleOuter,
        jambN,
        jambS,
        transomBulkhead,
        transomTrim,
        bladeBacking,
        bladeBracket,
        bladeFaceNorth,
        bladeFaceSouth,
        headerBacking,
        headerSignFace,
        wallPlaqueBacking,
        wallPlaqueFace,
      ],
      {
        ...doorCfg,
        interactPos: { x: partX + inwardDir * 1.15, z: doorZ },
      },
    );
  };

  // Visitor exits facing +Z -> +X is LEFT Office Room, -X is RIGHT Office Room
  buildSideOfficeSection(1, lobbyConfig.leftDoor, true);
  buildSideOfficeSection(-1, lobbyConfig.rightDoor, false);

  // ========================
  // 4. CENTRAL LOBBY PLANTERS, SOUTH PANORAMIC CURTAIN WALL & FLOOR DIRECTORY CONSOLE
  // ========================
  [-1, 1].forEach((sideSign) => {
    const px = sideSign * 2.65;
    [-5.55, 4.85].forEach((pz, pIdx) => {
      const pot = new THREE.Mesh(
        trackRes(new THREE.CylinderGeometry(0.24, 0.19, 0.44, 10)),
        ivoryPlasterMat,
      );
      pot.position.set(px, 0.32, pz);
      const crown = new THREE.Mesh(
        trackRes(new THREE.IcosahedronGeometry(0.35, 1)),
        mats.foliage,
      );
      crown.position.set(px, 0.8, pz);
      group.add(pot, crown);
      addCollider(px - 0.32, px + 0.32, pz - 0.32, pz + 0.32, `lobby-plant-${sideSign}-${pIdx}`);
    });
  });

  // Full-Width South Floor-to-Ceiling Skyline Curtain Wall (z = +5.68)
  addBox(20.6, 0.42, 0.26, 0, 0.26, 5.68, mats.graphite, { colliderTag: "south-glass-curb" });
  addBox(20.6, 0.16, 0.28, 0, 3.9, 5.68, mats.titanium);
  addBox(20.2, 3.45, 0.08, 0, 2.15, 5.68, mats.glass, { receiveShadow: false });

  const southMullionGeo = trackRes(new THREE.BoxGeometry(0.14, 3.6, 0.2));
  const southMullionXs = [-8.4, -5.6, -3.15, -1.55, 1.55, 3.15, 5.6, 8.4];
  const southMullions = trackRes(
    new THREE.InstancedMesh(southMullionGeo, mats.titanium, southMullionXs.length),
  );
  southMullionXs.forEach((mx, idx) => {
    dummy.position.set(mx, 2.1, 5.68);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    southMullions.setMatrixAt(idx, dummy.matrix);
  });
  southMullions.instanceMatrix.needsUpdate = true;
  group.add(southMullions);

  // Waist-High Floor Overview Console at South End of Central Lobby (z = +4.65)
  const podBase = addBox(1.18, 0.94, 0.56, 0, 0.57, 4.65, deepWalnutMat, {
    castShadow: true,
    colliderTag: "floor-directory-console",
  });
  const podTrim = addBox(1.24, 0.06, 0.62, 0, 1.06, 4.65, champagneGoldMat);
  const podTray = addBox(1.1, 0.05, 0.48, 0, 1.16, 4.65, deepWalnutMat);
  podTray.rotation.x = Math.PI * 0.24;
  const podScreenMat = makePlaqueMaterial(
    `FLOOR ${lobbyConfig.code} · DIRECTORY`,
    lobbyConfig.title,
    "Press E or Click to Inspect Floor Brief",
    { bg: "#2B201B", border: "#C5A477", width: 512, height: 220, align: "center" },
  );
  const podFace = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(1.02, 0.44)), podScreenMat);
  podFace.position.set(0, 1.185, 4.625);
  podFace.rotation.order = "YXZ";
  podFace.rotation.y = Math.PI;
  podFace.rotation.x = -Math.PI * 0.26;
  group.add(podFace);

  registerInteractive([podBase, podTrim, podFace], {
    ...lobbyConfig.overviewStation,
    id: `fl${floorNumber}-overview`,
    interactPos: { x: 0, z: 3.55 },
  });

  // Dusk City Skyline Towers Visible Outside Full-Width South Glazing
  const towerSpecs = [
    [-16, -6, 18, 4.5, 4.2, 18],
    [-9, -2, 22, 4.8, 4.5, 22],
    [0, 1.0, 24, 5.2, 4.5, 24],
    [9, -1, 20, 5.4, 4.8, 22],
    [16, -5, 19, 4.6, 4.4, 19],
  ];
  towerSpecs.forEach(([tx, ty, tz, tw, td, th]) => {
    addBox(tw, th, td, tx, ty, tz, mats.graphiteMatte, { receiveShadow: false });
    addBox(tw + 0.12, 0.18, td + 0.12, tx, ty + th / 2 + 0.08, tz, mats.titanium, {
      receiveShadow: false,
    });
  });

  // Perimeter Boundary & Ceiling Camera Occluders
  addCollider(-10.5, 10.5, 5.42, 6.1, "south-facade-wall");
  collisionSystem?.addCameraBox(-10.5, 10.5, 3.9, 4.25, -6.8, 6.0, "cam-upper-ceiling", "upperFloor");
  collisionSystem?.addCameraBox(-10.5, 10.5, 0, 4.1, 5.52, 5.88, "cam-upper-south-glass", "upperFloor");
  collisionSystem?.addCameraBox(-10.5, -9.95, 0, 4.1, -6.8, 6.0, "cam-upper-west-wall", "upperFloor");
  collisionSystem?.addCameraBox(9.95, 10.5, 0, 4.1, -6.8, 6.0, "cam-upper-east-wall", "upperFloor");

  const dispose = () => {
    group.traverse((child) => {
      if (child.isInstancedMesh && typeof child.dispose === "function") {
        child.dispose();
      }
    });
    scene.remove(group);
    floorDisposables.forEach((item) => {
      if (typeof item.dispose === "function") {
        item.dispose();
      }
    });
    floorDisposables.length = 0;
  };

  return {
    floorNumber,
    group,
    stations,
    interactiveMeshes,
    dispose,
  };
}
