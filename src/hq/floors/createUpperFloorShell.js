import * as THREE from "three";
import { ELEVATOR_FLOORS } from "../elevator/elevatorConfig";
import { createLuxuryFurnitureFactory } from "../../shared/furniture/createLuxuryFurniture";

/**
 * Shared architectural shell and lightweight furniture/display builders for Floors 2–4 and 6–10.
 * Tracks only per-floor geometries, CanvasTextures, and unique display materials so shared
 * matCtx materials remain cached across floor switches while inactive floor memory disposes cleanly.
 */
export function createUpperFloorShell(scene, ctx, quality, collisionSystem, floorNumber, options = {}) {
  const { mats } = ctx;
  const floorInfo =
    ELEVATOR_FLOORS.find((f) => f.floor === floorNumber) || ELEVATOR_FLOORS[1];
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

  // Single unit box shared across upper floor geometry instances to avoid per-box GPU allocations
  const unitBoxGeo = trackRes(new THREE.BoxGeometry(1, 1, 1));
  const furniture = createLuxuryFurnitureFactory(quality, trackRes);
  const loungeFabricMat = furniture.makeFabricMat(0xe5dfd6, 0xcfc7bc, 0.88);
  const loungePillowWarm = furniture.makeFabricMat(0x9b6448, 0x7f5038, 0.85);
  const loungePillowDark = furniture.makeLeatherMat(0x3b3532, 0.45);
  const marbleTableMat = furniture.makeMarbleMat(0xebe4da, 0xcac0b3, 0.25);

  // Clear previous active upper-floor colliders before populating this floor
  collisionSystem?.clearLayer("upperFloor");

  const addBox = (
    w,
    h,
    d,
    x,
    y,
    z,
    mat,
    { parent = group, castShadow = false, receiveShadow = true, colliderTag = null } = {},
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
      if (parent === group && (h >= 1.1 || y + h / 2 >= 1.3)) {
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

  const addCollider = (minX, maxX, minZ, maxZ, tag = "furniture") => {
    collisionSystem?.addBox(minX, maxX, minZ, maxZ, tag, "upperFloor");
  };

  const registerInteractive = (meshes, stationPayload) => {
    const interactId = stationPayload.id;
    const list = Array.isArray(meshes) ? meshes : [meshes];
    list.forEach((m) => {
      m.userData = {
        interactionType: "floor_station",
        stationId: interactId,
      };
      interactiveMeshes.push(m);
    });
    stations.push(stationPayload);
  };

  const makeRichScreenMaterial = (
    heading,
    subline = "",
    bullets = [],
    {
      bg = "#1e232a",
      accent = "#dce1e5",
      muted = "#97a2ad",
      badge = "",
      width = 640,
      height = 384,
    } = {},
  ) => {
    const canvasScale = quality.tier === "low" ? 0.65 : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(128, Math.round(width * canvasScale));
    canvas.height = Math.max(64, Math.round(height * canvasScale));
    const c = canvas.getContext("2d");
    if (c) {
      c.save();
      c.scale(canvasScale, canvasScale);
      c.fillStyle = bg;
      c.fillRect(0, 0, width, height);

      c.strokeStyle = "#89939d";
      c.lineWidth = 6;
      c.strokeRect(10, 10, width - 20, height - 20);

      // Subtle header strip
      c.fillStyle = "rgba(137, 147, 157, 0.16)";
      c.fillRect(14, 14, width - 28, 66);

      if (badge) {
        c.fillStyle = accent;
        c.font = "bold 16px Arial, sans-serif";
        c.textAlign = "right";
        c.fillText(badge.toUpperCase(), width - 28, 50, Math.floor(width * 0.34));
      }

      const maxHeadWidth = badge
        ? Math.floor(width * 0.56)
        : width - 60;
      c.fillStyle = accent;
      c.textAlign = "left";
      c.font = "bold 26px Arial, sans-serif";
      c.fillText(heading, 30, 52, maxHeadWidth);

      let yCursor = 112;
      if (subline) {
        c.fillStyle = muted;
        c.font = "600 19px Arial, sans-serif";
        c.fillText(subline, 30, yCursor, width - 60);
        yCursor += 42;
      }

      c.font = "500 19px Arial, sans-serif";
      bullets.slice(0, 5).forEach((line, idx) => {
        c.fillStyle = accent;
        c.fillRect(30, yCursor - 8 + idx * 42, 8, 8);
        c.fillStyle = "#dce1e5";
        c.fillText(String(line), 48, yCursor + idx * 42, width - 76);
      });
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
  // 1. ARCHITECTURAL FLOORPLATE, CEILING, LIGHTING & PANORAMIC GLAZING
  // Interior bounds: x in [-10.2, 10.2], z in [-6.5, 5.7], height 3.98m
  // Aligns cleanly with Elevator Portal at z = -6.55 (x in [-6.4, 6.4])
  // ========================
  addBox(20.6, 0.1, 12.6, 0, 0.05, -0.45, mats.interiorFloor);
  // Subtle runner carpet in elevator vestibule leading into main floorplate
  addBox(4.4, 0.02, 2.9, 0, 0.108, -5.0, mats.loungeRug);

  // Coffered Graphite Ceiling + Recessed Ice Silver LEDs
  addBox(20.6, 0.12, 12.6, 0, 4.02, -0.45, mats.graphiteMatte, { receiveShadow: false });
  const ledGeo = trackRes(new THREE.BoxGeometry(4.2, 0.045, 0.24));
  const ledPositions = [
    [-5.4, 3.94, -2.5],
    [5.4, 3.94, -2.5],
    [-5.4, 3.94, 2.2],
    [5.4, 3.94, 2.2],
    [0, 3.94, -0.2],
  ];
  const leds = trackRes(new THREE.InstancedMesh(ledGeo, mats.ceilingLight, ledPositions.length));
  ledPositions.forEach(([lx, ly, lz], idx) => {
    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    leds.setMatrixAt(idx, dummy.matrix);
  });
  leds.instanceMatrix.needsUpdate = true;
  group.add(leds);

  // Non-shadow interior illumination (optimized for Intel UHD 630)
  const lightIntensity = quality.tier === "low" ? 16 : 22;
  const centerLight = new THREE.PointLight(0xeef2f6, lightIntensity, 24, 1.45);
  centerLight.position.set(0, 3.45, -1.0);
  group.add(centerLight);

  if (quality.tier !== "low") {
    const frontLight = new THREE.PointLight(0xdce1e5, 16, 18, 1.5);
    frontLight.position.set(0, 3.45, 3.6);
    group.add(frontLight);
  }

  // East & West Architectural Side Walls + Titanium Pilasters
  addBox(0.32, 3.95, 12.6, -10.2, 2.02, -0.45, mats.graphite, { colliderTag: "west-wall" });
  addBox(0.32, 3.95, 12.6, 10.2, 2.02, -0.45, mats.graphite, { colliderTag: "east-wall" });

  // North Rear Flanking Walls beside Portal Bay (x < -6.3 and x > +6.3)
  addBox(4.0, 3.95, 0.34, -8.3, 2.02, -6.58, mats.graphiteMatte, { colliderTag: "north-west-wall" });
  addBox(4.0, 3.95, 0.34, 8.3, 2.02, -6.58, mats.graphiteMatte, { colliderTag: "north-east-wall" });

  // Titanium Structural Wall Pilasters (instanced for minimal draw calls)
  const pilasterGeo = trackRes(new THREE.BoxGeometry(0.16, 3.88, 0.28));
  const pilasterCoords = [
    [-9.98, -4.4],
    [-9.98, 0],
    [-9.98, 4.2],
    [9.98, -4.4],
    [9.98, 0],
    [9.98, 4.2],
  ];
  const pilasters = trackRes(new THREE.InstancedMesh(pilasterGeo, mats.titanium, pilasterCoords.length));
  pilasterCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 2.0, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pilasters.setMatrixAt(idx, dummy.matrix);
  });
  pilasters.instanceMatrix.needsUpdate = true;
  group.add(pilasters);

  // South Floor-to-Ceiling Panoramic Glass Facade (z = 5.65)
  addBox(20.6, 0.42, 0.26, 0, 0.26, 5.68, mats.graphite, { colliderTag: "south-glass-curb" });
  addBox(20.6, 0.16, 0.28, 0, 3.9, 5.68, mats.titanium);
  addBox(20.2, 3.45, 0.08, 0, 2.15, 5.68, mats.glass, { receiveShadow: false });

  // South Glass Curtain-Wall Mullions
  const mullionGeo = trackRes(new THREE.BoxGeometry(0.14, 3.6, 0.2));
  const mullionXs = [-8.4, -4.2, 0, 4.2, 8.4];
  const mullions = trackRes(new THREE.InstancedMesh(mullionGeo, mats.titanium, mullionXs.length));
  mullionXs.forEach((mx, idx) => {
    dummy.position.set(mx, 2.1, 5.68);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mullions.setMatrixAt(idx, dummy.matrix);
  });
  mullions.instanceMatrix.needsUpdate = true;
  group.add(mullions);

  // Backlit Floor Header Sign & Elevator Return Beacon on Left Portal Wing
  const headerMat = makeRichScreenMaterial(
    `FL ${floorInfo.code} · ${floorInfo.title.toUpperCase()}`,
    options.headerSubline || floorInfo.subtitle,
    [],
    { badge: options.headerBadge || "HETNARIYA.DEV HQ", width: 640, height: 180 },
  );
  addBox(3.7, 1.15, 0.12, -3.9, 2.2, -6.34, mats.graphite);
  const headerPlane = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(3.45, 0.96)), headerMat);
  headerPlane.position.set(-3.9, 2.2, -6.27);
  group.add(headerPlane);

  const returnMat = makeRichScreenMaterial(
    "← ELEVATOR BANK",
    "Approach Doors (E) · Travel Floors 1–10",
    [],
    { badge: "RETURN ACCESS", width: 512, height: 140 },
  );
  addBox(3.1, 0.88, 0.12, 3.9, 2.2, -6.34, mats.graphite);
  const returnPlane = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(2.86, 0.72)), returnMat);
  returnPlane.position.set(3.9, 2.2, -6.27);
  returnPlane.userData = { interactionType: "elevator_call" };
  group.add(returnPlane);
  interactiveMeshes.push(returnPlane);

  // Perimeter Boundary Collider Fallback guards
  addCollider(-10.5, 10.5, 5.42, 6.1, "south-facade-wall");
  // Upper-floor ceiling and full-height south glass facade camera occluders
  collisionSystem?.addCameraBox(-10.5, 10.5, 3.9, 4.25, -6.8, 6.0, "cam-upper-ceiling", "upperFloor");
  collisionSystem?.addCameraBox(-10.5, 10.5, 0, 4.1, 5.52, 5.88, "cam-upper-south-glass", "upperFloor");

  // Optional Subtle Exterior City Skyline View beyond South panoramic glass
  const addSkylineView = ({ extraDense = false } = {}) => {
    const towerSpecs = extraDense
      ? [
          [-18, -8, 18, 4.5, 4.2, 18],
          [-11, -3.5, 22, 5.2, 5.0, 21],
          [-3, 1.2, 24, 4.8, 4.5, 23],
          [5, 0.5, 20, 5.6, 4.8, 22],
          [13, -6, 19, 4.8, 4.4, 19],
          [20, -4, 21, 5.0, 5.0, 24],
        ]
      : [
          [-14, -5, 19, 4.6, 4.4, 20],
          [0, -4, 21, 5.2, 4.8, 24],
          [14, -5, 18, 4.8, 4.5, 21],
        ];
    towerSpecs.forEach(([tx, ty, tz, tw, td, th]) => {
      addBox(tw, th, td, tx, ty, tz, mats.brickBuilding, { receiveShadow: false });
      addBox(tw * 0.76, th * 0.72, td + 0.08, tx, ty + 0.3, tz, mats.buildingWindow, {
        receiveShadow: false,
      });
    });
  };

  // ========================
  // 2. REUSABLE ARCHITECTURAL FURNITURE HELPERS
  // ========================
  const addWallScreen = ({
    x,
    y = 2.05,
    z,
    rotY = 0,
    w = 3.2,
    h = 1.9,
    heading,
    subline = "",
    bullets = [],
    badge = "",
    imageMat = null,
    station = null,
  }) => {
    const screenGroup = new THREE.Group();
    screenGroup.position.set(x, y, z);
    screenGroup.rotation.y = rotY;
    group.add(screenGroup);

    const frame = addBox(w + 0.24, h + 0.24, 0.12, 0, 0, 0, mats.graphite, {
      parent: screenGroup,
      castShadow: true,
    });
    const trim = addBox(w + 0.28, h + 0.28, 0.06, 0, 0, -0.02, mats.titanium, {
      parent: screenGroup,
    });
    const displayMat =
      imageMat || makeRichScreenMaterial(heading, subline, bullets, { badge });
    const face = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(w, h)), displayMat);
    face.position.set(0, 0, 0.07);
    screenGroup.add(face);

    if (station) {
      registerInteractive([frame, trim, face], station);
    }
    return screenGroup;
  };

  const addInfoStand = ({
    x,
    z,
    rotY = 0,
    heading,
    subline = "",
    bullets = [],
    badge = "",
    customTexture = null,
    station = null,
    tag = "kiosk",
  }) => {
    const kGroup = new THREE.Group();
    kGroup.position.set(x, 0.1, z);
    kGroup.rotation.y = rotY;
    group.add(kGroup);

    const base = addBox(1.15, 0.12, 0.72, 0, 0.06, 0, mats.graphite, { parent: kGroup });
    const pillar = addBox(0.24, 1.05, 0.22, 0, 0.62, -0.1, mats.titanium, {
      parent: kGroup,
      castShadow: true,
    });
    const bezel = addBox(1.42, 0.94, 0.1, 0, 1.38, 0.02, mats.graphite, {
      parent: kGroup,
      castShadow: true,
    });

    const screenMat = customTexture
      ? trackRes(new THREE.MeshBasicMaterial({ map: customTexture }))
      : makeRichScreenMaterial(heading, subline, bullets, { badge, width: 512, height: 320 });
    const screen = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(1.26, 0.78)), screenMat);
    screen.position.set(0, 1.38, 0.08);
    kGroup.add(screen);

    addCollider(x - 0.72, x + 0.72, z - 0.52, z + 0.52, tag);
    if (station) {
      registerInteractive([base, pillar, bezel, screen], station);
    }
    return kGroup;
  };

  const addWorkstation = ({
    x,
    z,
    rotY = 0,
    monitorCount = 2,
    chairFacing = "front",
    screenTitle = "DEV SYSTEM",
    screenSub = "",
    station = null,
    tag = "desk",
  }) => {
    const dGroup = new THREE.Group();
    dGroup.position.set(x, 0.1, z);
    dGroup.rotation.y = rotY;
    group.add(dGroup);

    const { primaryMesh: deskTop } = furniture.buildWorkstationDesk({
      x: 0,
      y: 0,
      z: 0,
      width: 2.35,
      depth: 1.05,
      height: 0.72,
      topMat: mats.iceSilver,
      legMat: mats.graphite,
      trimMat: mats.titanium,
      parent: dGroup,
    });

    const interactiveParts = [deskTop];
    const offsets =
      monitorCount === 1
        ? [0]
        : monitorCount === 3
          ? [-0.72, 0, 0.72]
          : [-0.46, 0.46];

    offsets.forEach((mx, idx) => {
      const mBody = addBox(0.76, 0.46, 0.05, mx, 1.12, -0.24, mats.monitorBody, {
        parent: dGroup,
        castShadow: true,
      });
      addBox(0.08, 0.18, 0.06, mx, 0.88, -0.24, mats.titanium, { parent: dGroup });
      const mMat = makeRichScreenMaterial(
        idx === 0 ? screenTitle : "SYSTEM TELEMETRY",
        screenSub,
        [],
        { width: 384, height: 240 },
      );
      const mFace = new THREE.Mesh(trackRes(new THREE.PlaneGeometry(0.7, 0.4)), mMat);
      mFace.position.set(mx, 1.12, -0.21);
      dGroup.add(mFace);
      interactiveParts.push(mBody, mFace);
    });

    // Keyboard & mouse
    addBox(0.56, 0.02, 0.18, 0, 0.78, 0.14, mats.graphiteMatte, { parent: dGroup });
    addBox(0.08, 0.02, 0.12, 0.4, 0.78, 0.14, mats.titanium, { parent: dGroup });

    // Contoured ergonomic chair behind desk
    const chairZ = chairFacing === "front" ? 0.88 : -0.88;
    const { primaryMesh: chair } = furniture.buildExecutiveChair({
      x: 0,
      y: 0,
      z: chairZ,
      rotY: chairFacing === "front" ? Math.PI : 0,
      outerMat: mats.graphite,
      cushionMat: mats.chairFabric,
      metalMat: mats.titanium,
      highBack: false,
      parent: dGroup,
    });
    interactiveParts.push(chair);

    const cos = Math.abs(Math.cos(rotY));
    const sin = Math.abs(Math.sin(rotY));
    const halfX = 1.25 * cos + 0.95 * sin;
    const halfZ = 1.25 * sin + 0.95 * cos;
    addCollider(x - halfX, x + halfX, z - halfZ, z + halfZ, tag);

    if (station) {
      registerInteractive(interactiveParts, station);
    }
    return dGroup;
  };

  const addLoungeSet = ({ x, z, rotY = 0, station = null, tag = "lounge" }) => {
    const lGroup = new THREE.Group();
    lGroup.position.set(x, 0.1, z);
    lGroup.rotation.y = rotY;
    group.add(lGroup);

    addBox(4.2, 0.02, 3.0, 0, 0.015, 0, mats.loungeRug, { parent: lGroup });
    const { primaryMesh: sofaSeat } = furniture.buildCurvedLoungeSofa({
      x: 0,
      y: 0.02,
      z: -0.78,
      rotY: 0,
      upholsteryMat: loungeFabricMat,
      baseMat: mats.graphite,
      pillowMats: [loungePillowWarm, loungePillowDark, loungeFabricMat],
      seatWidth: 2.5,
      seatDepth: 0.9,
      pillowCount: 3,
      parent: lGroup,
    });
    const { primaryMesh: tableTop } = furniture.buildLuxuryCoffeeTable({
      x: 0,
      y: 0.02,
      z: 0.35,
      width: 1.44,
      depth: 0.84,
      height: 0.36,
      topMat: marbleTableMat,
      baseMat: mats.titanium,
      woodMat: mats.graphite,
      accentMat: loungePillowWarm,
      withDecor: true,
      parent: lGroup,
    });

    addCollider(x - 1.55, x + 1.55, z - 1.4, z + 1.1, tag);
    if (station) {
      registerInteractive([sofaSeat, tableTop], station);
    }
    return lGroup;
  };

  const addPlant = (x, z, scale = 1) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(x, 0.1, z);
    group.add(pGroup);

    const pot = new THREE.Mesh(
      trackRes(new THREE.CylinderGeometry(0.26 * scale, 0.2 * scale, 0.44 * scale, 8)),
      mats.plantPot,
    );
    pot.position.y = 0.22 * scale;
    const crown = new THREE.Mesh(
      trackRes(new THREE.IcosahedronGeometry(0.38 * scale, 1)),
      mats.foliage,
    );
    crown.position.y = 0.68 * scale;
    pGroup.add(pot, crown);
    addCollider(x - 0.35 * scale, x + 0.35 * scale, z - 0.35 * scale, z + 0.35 * scale, "plant");
  };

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
    furniture,
    trackRes,
    addBox,
    addCollider,
    registerInteractive,
    makeRichScreenMaterial,
    addSkylineView,
    addWallScreen,
    addInfoStand,
    addWorkstation,
    addLoungeSet,
    addPlant,
    dispose,
  };
}
