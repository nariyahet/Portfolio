import * as THREE from "three";
import { buildInteriorOffice } from "../../../office/scene/buildInterior";
import { buildCharacters } from "../../../office/scene/buildCharacters";

const OFFICE_OFFSET_Z = 9.78;

function toWorldX(localX) {
  return -localX;
}

function toWorldZ(localZ) {
  return OFFICE_OFFSET_Z - localZ;
}

function addMappedBox(
  collisionSystem,
  localMinX,
  localMaxX,
  localMinZ,
  localMaxZ,
  tag,
) {
  const x1 = toWorldX(localMinX);
  const x2 = toWorldX(localMaxX);
  const z1 = toWorldZ(localMinZ);
  const z2 = toWorldZ(localMaxZ);
  collisionSystem.addBox(
    Math.min(x1, x2),
    Math.max(x1, x2),
    Math.min(z1, z2),
    Math.max(z1, z2),
    tag,
    "floor5Office",
  );
}

function addMappedCameraBox(
  collisionSystem,
  localMinX,
  localMaxX,
  minY,
  maxY,
  localMinZ,
  localMaxZ,
  tag,
) {
  const x1 = toWorldX(localMinX);
  const x2 = toWorldX(localMaxX);
  const z1 = toWorldZ(localMinZ);
  const z2 = toWorldZ(localMaxZ);
  collisionSystem.addCameraBox(
    Math.min(x1, x2),
    Math.max(x1, x2),
    minY,
    maxY,
    Math.min(z1, z2),
    Math.max(z1, z2),
    tag,
    "floor5Office",
  );
}

/**
 * Mounts the live, walkable, interactive 7-Zone Main Portfolio Office seamlessly
 * behind Floor 05's two-way sliding glass doors so visitors can walk continuously
 * between Floor 05 Lobby and all 7 Office zones (and turn around to see the real
 * lobby in reverse) with zero screen reload, login gate, or camera cut.
 */
export function buildFloor5OfficePreview(scene, ctx, quality, collisionSystem) {
  const root = new THREE.Group();
  root.name = "floor5-real-office-preview";
  scene.add(root);

  const previewDisposables = [];
  const trackRes = (res) => {
    if (res) previewDisposables.push(res);
    return res;
  };

  // Orient buildInteriorOffice (+Z front entrance -> world -Z facing Floor 05 glass doors)
  // buildInteriorOffice floor (y = 0.16) aligns flush with HQ Floor 05 deck (y = 0.10)
  const officeGroup = new THREE.Group();
  officeGroup.position.set(0, -0.06, OFFICE_OFFSET_Z);
  officeGroup.rotation.y = Math.PI;
  root.add(officeGroup);

  const scopedCtx = {
    ...ctx,
    track: trackRes,
  };

  const interior = buildInteriorOffice(officeGroup, scopedCtx, quality);
  const characters = buildCharacters(officeGroup, scopedCtx, quality);

  // Hide outdoor campus guard & duplicate office visitor avatar (player uses HQ Visitor seamlessly)
  if (characters?.visitor?.root) {
    characters.visitor.root.visible = false;
  }
  if (characters?.guard?.root) {
    characters.guard.root.visible = false;
  }

  // Trim exterior courtyard overhang of the floor/runner slabs (local z > 9.93) so they end flush at z = -0.15
  const maxLocalZ = 9.93;
  officeGroup.children.forEach((child) => {
    if (!child.isMesh || !child.geometry?.parameters) return;
    const { width, height, depth } = child.geometry.parameters;
    if (!depth || height > 0.25) return;
    const zMin = child.position.z - depth * 0.5;
    const zMax = child.position.z + depth * 0.5;
    if (zMax > maxLocalZ && width >= 0.1 && child.position.y < 0.22) {
      const nextDepth = Math.max(1, maxLocalZ - zMin);
      child.scale.z = nextDepth / depth;
      child.position.z = (zMin + maxLocalZ) * 0.5;
    }
  });

  // Ensure interior curtain/corridor glass panes are double-sided & crisp from both sides
  if (ctx?.mats?.glass) {
    ctx.mats.glass.side = THREE.DoubleSide;
    ctx.mats.glass.depthWrite = false;
    ctx.mats.glass.needsUpdate = true;
  }

  // Collect interactive 3D targets inside the live Floor 05 Office (Panels, Boardroom TV & Controls, CEO)
  const interactiveMeshes = [
    ...(interior?.panelMeshes || []),
    ...(characters?.employees?.[8]?.interactiveParts || []),
    ...(interior?.boardroom?.interactiveMeshes || []),
  ];

  // Keep shadow map cost minimal on low/medium integrated GPUs
  if (quality?.tier === "low") {
    officeGroup.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = false;
      }
    });
  }

  // Architectural interior enclosure walls & full-coverage coffered ceiling slab
  const addShellBox = (w, h, d, x, y, z, mat) => {
    const mesh = new THREE.Mesh(trackRes(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = Boolean(quality?.shadows);
    officeGroup.add(mesh);
    return mesh;
  };

  const wallMat = ctx.mats.exteriorWall;
  const trimMat = ctx.mats.titanium;
  // Warm Ivory side perimeter walls (x = ±13.85), rear wall (z = -15.85), and cream acoustic ceiling (y = 3.96)
  addShellBox(0.28, 4.1, 26.2, -13.85, 2.05, -2.95, wallMat);
  addShellBox(0.28, 4.1, 26.2, 13.85, 2.05, -2.95, wallMat);
  addShellBox(28.0, 4.1, 0.28, 0, 2.05, -15.85, wallMat);
  addShellBox(28.0, 0.16, 26.2, 0, 3.96, -2.95, ctx.mats.iceSilverMatte);
  addShellBox(0.08, 0.1, 25.8, -13.68, 2.85, -2.95, trimMat);
  addShellBox(0.08, 0.1, 25.8, 13.68, 2.85, -2.95, trimMat);

  // Register walkable & camera collision bounds across all 7 Floor 05 Office zones
  collisionSystem?.clearLayer("floor5Office");
  if (collisionSystem) {
    // Office outer perimeter walls & wings closing at North (z_off = 9.9 -> world z = -0.12)
    addMappedBox(collisionSystem, -14.2, -13.65, -16.1, 9.9, "f5-off-wall-w");
    addMappedBox(collisionSystem, 13.65, 14.2, -16.1, 9.9, "f5-off-wall-e");
    addMappedBox(collisionSystem, -14.2, 14.2, -16.2, -15.65, "f5-off-wall-rear");
    addMappedBox(collisionSystem, -13.8, -6.35, 9.6, 10.1, "f5-off-north-seal-l");
    addMappedBox(collisionSystem, 6.35, 13.8, 9.6, 10.1, "f5-off-north-seal-r");

    // Interior glass partitions & West Private Offices / Meeting Rooms
    addMappedBox(collisionSystem, -13.6, -8.4, 9.45, 9.75, "f5-off-glass-front-l");
    addMappedBox(collisionSystem, 3.85, 13.15, 9.45, 9.75, "f5-off-glass-front-r");
    addMappedBox(collisionSystem, 3.28, 3.52, -6.95, 5.35, "f5-off-glass-corr-e");
    addMappedBox(collisionSystem, -13.6, -8.4, 4.9, 5.1, "f5-off-west-div-1");
    addMappedBox(collisionSystem, -13.6, -8.4, -0.9, -0.7, "f5-off-west-div-2");
    addMappedBox(collisionSystem, -13.6, -8.4, -5.3, -5.1, "f5-off-west-div-3");
    addMappedBox(collisionSystem, -13.6, -8.4, -9.7, -9.5, "f5-off-west-div-4");
    [
      [8.2, 9.45],
      [5.0, 6.2],
      [2.9, 4.65],
      [-0.85, 0.9],
      [-2.3, -1.15],
      [-5.25, -4.1],
      [-6.7, -5.55],
      [-9.65, -8.5],
    ].forEach(([z0, z1], idx) => {
      addMappedBox(collisionSystem, -8.52, -8.28, z0, z1, `f5-off-west-front-${idx}`);
    });
    addMappedBox(collisionSystem, -13.7, -10.9, -9.95, -9.65, "f5-off-glass-rear-wa");
    addMappedBox(collisionSystem, -7.25, -3.35, -9.95, -9.65, "f5-off-glass-rear-wb");
    addMappedBox(collisionSystem, 3.35, 7.25, -9.95, -9.65, "f5-off-glass-rear-ea");
    addMappedBox(collisionSystem, 10.9, 13.7, -9.95, -9.65, "f5-off-glass-rear-eb");
    addMappedBox(collisionSystem, -7.28, -2.05, -10.35, -10.05, "f5-off-ceo-front-l");
    addMappedBox(collisionSystem, 2.05, 7.28, -10.35, -10.05, "f5-off-ceo-front-r");
    addMappedBox(collisionSystem, -7.35, -7.05, -15.8, -10.1, "f5-off-ceo-side-l");
    addMappedBox(collisionSystem, 7.05, 7.35, -15.8, -10.1, "f5-off-ceo-side-r");

    // Furniture, oak islands, glass rooms, boardroom & CEO suite colliders
    addMappedBox(collisionSystem, 5.5, 10.9, 6.45, 8.95, "f5-off-front-lounge");
    addMappedBox(collisionSystem, -7.55, -5.75, 5.45, 6.55, "f5-off-about-board");
    addMappedBox(collisionSystem, -4.1, -1.9, 5.35, 7.05, "f5-off-collab-table");
    addMappedBox(collisionSystem, -4.95, -2.25, -0.45, 3.25, "f5-off-ws-island-1");
    addMappedBox(collisionSystem, -4.95, -2.25, -6.45, -2.75, "f5-off-ws-island-2");
    addMappedBox(collisionSystem, -7.85, -6.75, -2.75, -0.45, "f5-off-skills-board");
    addMappedBox(collisionSystem, -12.0, -10.6, 6.2, 8.2, "f5-off-w1-desk");
    addMappedBox(collisionSystem, -11.65, -10.35, 0.5, 3.3, "f5-off-w2-table");
    addMappedBox(collisionSystem, -11.8, -10.2, -4.0, -2.4, "f5-off-w3-table");
    addMappedBox(collisionSystem, -12.0, -10.6, -8.6, -6.6, "f5-off-w4-desk");
    addMappedBox(collisionSystem, 6.42, 10.28, -4.85, 2.15, "f5-off-boardroom-table");
    addMappedBox(collisionSystem, 12.82, 13.7, -3.55, 0.85, "f5-off-boardroom-credenza");
    addMappedBox(collisionSystem, 7.35, 11.75, -9.25, -6.55, "f5-off-services-lounge");
    addMappedBox(collisionSystem, 11.75, 12.6, -9.2, -6.4, "f5-off-services-board");
    addMappedBox(collisionSystem, -3.65, 0.45, -14.85, -12.75, "f5-off-ceo-desk");
    addMappedBox(collisionSystem, -2.8, -0.42, -12.75, -11.95, "f5-off-ceo-chairs");
    addMappedBox(collisionSystem, -6.45, -3.55, -15.7, -14.95, "f5-off-ceo-books");
    addMappedBox(collisionSystem, 2.25, 6.05, -14.65, -11.95, "f5-off-ceo-lounge");
    addMappedBox(collisionSystem, -13.65, -12.45, -15.0, -11.0, "f5-off-pantry-counter");
    addMappedBox(collisionSystem, -10.95, -8.95, -13.8, -11.8, "f5-off-pantry-table");
    addMappedBox(collisionSystem, 8.35, 12.45, -14.95, -12.1, "f5-off-rear-lounge");

    // 3D Camera Occluders preventing camera clipping through office walls or ceiling
    addMappedCameraBox(collisionSystem, -14.2, -13.65, 0, 4.15, -16.1, 9.9, "f5-cam-wall-w");
    addMappedCameraBox(collisionSystem, 13.65, 14.2, 0, 4.15, -16.1, 9.9, "f5-cam-wall-e");
    addMappedCameraBox(collisionSystem, -14.2, 14.2, 0, 4.15, -16.2, -15.65, "f5-cam-wall-rear");
    addMappedCameraBox(collisionSystem, -14.2, 14.2, 3.84, 4.3, -16.2, 10.0, "f5-cam-ceiling");
    addMappedCameraBox(collisionSystem, -13.6, -8.4, 0, 2.35, 9.45, 9.75, "f5-cam-glass-fl");
    addMappedCameraBox(collisionSystem, 3.85, 13.15, 0, 2.35, 9.45, 9.75, "f5-cam-glass-fr");
    addMappedCameraBox(collisionSystem, 3.28, 3.52, 0, 2.35, -6.95, 5.35, "f5-cam-corr-e");
  }

  // Bright warm-daylight architectural illumination across all zones
  const interiorLights = [];
  const addInteriorLight = (x, y, z, intensity, distance, color = 0xfff3df) => {
    const light = new THREE.PointLight(color, intensity, distance, 1.35);
    light.position.set(x, y, z);
    officeGroup.add(light);
    interiorLights.push(light);
  };

  const isLow = quality?.tier === "low";
  addInteriorLight(0.6, 3.3, 6.4, isLow ? 26 : 32, 22, 0xfff6e8);
  if (!isLow) {
    addInteriorLight(-1.5, 3.3, 0.2, 26, 21, 0xfff4e2);
    addInteriorLight(-8.2, 3.2, 2.0, 18, 17, 0xfff5e4);
    addInteriorLight(7.6, 3.2, 4.8, 18, 17, 0xfff4e0);
    addInteriorLight(0, 3.15, -12.5, 16, 15, 0xffeed6);
  }

  // Animate seated/standing office staff subtly when on Floor 05
  const onUpdate = (elapsed, _dt, _worldVisitorPos, reducedMotion) => {
    if (!characters || reducedMotion) return;
    const ceo = characters.employees?.[8];
    if (ceo?.headPivot) {
      ceo.headPivot.rotation.y = Math.sin(elapsed * 0.45 + 1.5) * 0.12;
    }
  };

  return {
    floorNumber: 5,
    group: root,
    stations: [
      { id: "f5-about", title: "About Me", interactPos: { x: 5.1, z: 1.83 } },
      { id: "f5-skills", title: "Skills", interactPos: { x: 5.9, z: 10.58 } },
      { id: "f5-projects", title: "Projects", interactPos: { x: -5.35, z: 11.13 } },
      { id: "f5-services", title: "Services & Experience", interactPos: { x: -5.9, z: 17.58 } },
      { id: "f5-contact", title: "Executive Contact", interactPos: { x: 0, z: 21.73 } },
    ],
    boardroom: interior?.boardroom || null,
    interactiveMeshes,
    onUpdate,
    dispose: () => {
      interior?.boardroom?.dispose?.();
      collisionSystem?.clearLayer("floor5Office");
      interiorLights.length = 0;
      officeGroup.traverse((child) => {
        if (child.isInstancedMesh && typeof child.dispose === "function") {
          child.dispose();
        }
      });
      previewDisposables.forEach((res) => {
        if (typeof res?.dispose === "function") {
          res.dispose();
        }
      });
      previewDisposables.length = 0;
      root.parent?.remove(root);
    },
  };
}
