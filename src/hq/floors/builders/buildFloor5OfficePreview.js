import * as THREE from "three";
import { buildInteriorOffice } from "../../../office/scene/buildInterior";
import { buildCharacters } from "../../../office/scene/buildCharacters";
import { createLuxuryFurnitureFactory } from "../../../shared/furniture/createLuxuryFurniture";
import { createWarmOfficeMaterials } from "../../../office/scene/createWarmOfficeMaterials";
import { OFFICE_INTERIOR_BOXES } from "../../../office/config/officeLayoutColliders";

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

  const furniture = createLuxuryFurnitureFactory(quality, trackRes);
  const warmMats = createWarmOfficeMaterials(trackRes, furniture);
  const scopedCtx = {
    ...ctx,
    furniture,
    warmMats,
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

  // Architectural 2x-expanded warm daylight interior shell, windows & full-coverage coffered ceiling
  const addShellBox = (w, h, d, x, y, z, mat) => {
    const mesh = new THREE.Mesh(trackRes(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = Boolean(quality?.shadows);
    officeGroup.add(mesh);
    return mesh;
  };

  const wallMat = warmMats.ivoryWall;
  const trimMat = warmMats.bronzeFrame;
  const twoWayGlass = warmMats.glass;
  twoWayGlass.side = THREE.DoubleSide;
  twoWayGlass.depthWrite = false;
  twoWayGlass.needsUpdate = true;

  // Close perimeter masonry piers where 12.6m Lobby meets 12.0m Office entrance (x = ±6.15, z = 9.85)
  addShellBox(0.55, 4.1, 0.3, -6.15, 2.05, 9.85, wallMat);
  addShellBox(0.55, 4.1, 0.3, 6.15, 2.05, 9.85, wallMat);

  // Full-height sunlit curtain windows flanking the 12.00m x 15.48m Floor 05 usable office (x = ±6.08)
  addShellBox(0.32, 0.42, 15.65, -6.08, 0.21, 2.1, warmMats.stoneSill);
  addShellBox(0.32, 0.42, 15.65, 6.08, 0.21, 2.1, warmMats.stoneSill);
  addShellBox(0.36, 0.24, 15.75, -6.08, 3.92, 2.1, wallMat);
  addShellBox(0.36, 0.24, 15.75, 6.08, 3.92, 2.1, wallMat);
  addShellBox(0.08, 3.36, 15.5, -6.08, 2.16, 2.1, twoWayGlass);
  addShellBox(0.08, 3.36, 15.5, 6.08, 2.16, 2.1, twoWayGlass);

  // Rear North triple-bay daylight curtain wall (z = -5.68)
  addShellBox(12.3, 0.44, 0.34, 0, 0.22, -5.68, warmMats.stoneSill);
  addShellBox(12.4, 0.26, 0.38, 0, 3.9, -5.68, wallMat);
  [-5.75, -3.1, 2.9, 5.75].forEach((px) => {
    addShellBox(0.65, 3.4, 0.34, px, 2.16, -5.68, wallMat);
  });
  addShellBox(2.3, 3.36, 0.08, -4.42, 2.16, -5.68, twoWayGlass);
  addShellBox(5.6, 3.36, 0.08, -0.1, 2.16, -5.68, twoWayGlass);
  addShellBox(2.4, 3.36, 0.08, 4.35, 2.16, -5.68, twoWayGlass);

  // Vertical bronze mullions + acoustic ceiling slab + honey oak trusses
  const mullGeo = trackRes(new THREE.BoxGeometry(0.11, 3.46, 0.11));
  const mullPts = [];
  for (let z = -5.2; z <= 9.6; z += 2.9) {
    mullPts.push([-6.08, 2.16, z], [6.08, 2.16, z]);
  }
  [-4.4, -1.6, 0.0, 1.4, 4.4].forEach((rx) => {
    mullPts.push([rx, 2.16, -5.68]);
  });
  const mullions = new THREE.InstancedMesh(mullGeo, trimMat, mullPts.length);
  const dummy = new THREE.Object3D();
  mullPts.forEach(([mx, my, mz], idx) => {
    dummy.position.set(mx, my, mz);
    dummy.updateMatrix();
    mullions.setMatrixAt(idx, dummy.matrix);
  });
  mullions.instanceMatrix.needsUpdate = true;
  officeGroup.add(mullions);

  addShellBox(12.25, 0.16, 15.7, 0, 4.06, 2.1, warmMats.creamCeiling);
  for (let z = -3.0; z <= 7.0; z += 3.3) {
    addShellBox(11.9, 0.12, 0.16, 0, 3.91, z, warmMats.honeyOak);
  }

  // Register walkable & camera collision bounds across exact 12.00m x 15.48m (185.76 m²) Floor 05 suite
  collisionSystem?.clearLayer("floor5Office");
  if (collisionSystem) {
    addMappedBox(collisionSystem, -6.35, -5.95, 9.6, 10.0, "f5-off-north-seal-l");
    addMappedBox(collisionSystem, 5.95, 6.35, 9.6, 10.0, "f5-off-north-seal-r");

    OFFICE_INTERIOR_BOXES.forEach((box) => {
      if (box.blocksWalk !== false) {
        addMappedBox(collisionSystem, box.minX, box.maxX, box.minZ, box.maxZ, `f5-off-${box.id}`);
      }
      if (box.blocksCamera !== false) {
        const camMaxZ = Math.min(box.maxZ, 9.93);
        if (camMaxZ > box.minZ) {
          addMappedCameraBox(
            collisionSystem,
            box.minX,
            box.maxX,
            box.minY,
            box.maxY,
            box.minZ,
            camMaxZ,
            `f5-cam-${box.id}`,
          );
        }
      }
    });
  }

  // Bright warm-daylight architectural illumination across 185.76 m² Floor 05 suite
  const interiorLights = [];
  const addInteriorLight = (x, y, z, intensity, distance, color = 0xfff3df) => {
    const light = new THREE.PointLight(color, intensity, distance, 1.35);
    light.position.set(x, y, z);
    officeGroup.add(light);
    interiorLights.push(light);
  };

  const isLow = quality?.tier === "low";
  addInteriorLight(0, 3.4, 7.6, isLow ? 22 : 28, 18, 0xfff6e8);
  if (!isLow) {
    addInteriorLight(0, 3.4, 1.6, 28, 19, 0xfff4e2);
    addInteriorLight(-0.1, 3.4, -3.5, 22, 16, 0xfff5e4);
    addInteriorLight(-4.4, 3.3, 0.2, 14, 13, 0xfff5e4);
    addInteriorLight(4.4, 3.3, 1.2, 16, 14, 0xfff4e0);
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
      { id: "f5-about", title: "About Me", interactPos: { x: 1.15, z: 0.88 } },
      { id: "f5-skills", title: "Skills", interactPos: { x: 1.85, z: 8.18 } },
      { id: "f5-projects", title: "Projects", interactPos: { x: -3.15, z: 9.0 } },
      { id: "f5-services", title: "Services & Experience", interactPos: { x: 1.15, z: 12.93 } },
      { id: "f5-contact", title: "Executive Contact", interactPos: { x: -3.12, z: 12.93 } },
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
