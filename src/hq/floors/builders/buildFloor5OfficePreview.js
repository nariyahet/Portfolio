import * as THREE from "three";
import { buildInteriorOffice } from "../../../office/scene/buildInterior";
import { buildCharacters } from "../../../office/scene/buildCharacters";
import { animateOfficeStaff } from "../../../office/scene/animateOfficeStaff";
import { createLuxuryFurnitureFactory } from "../../../shared/furniture/createLuxuryFurniture";
import { createWarmOfficeMaterials } from "../../../office/scene/createWarmOfficeMaterials";
import {
  OFFICE_AUTO_DOOR_BOXES,
  OFFICE_INTERIOR_BOXES,
} from "../../../office/config/officeLayoutColliders";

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
 * Mounts the 5,877 sq ft (21.00m x 26.00m = 546.00 m²) Luxury Corporate Floor 05
 * seamlessly behind Floor 05's sliding glass portal (x in [-10.50..+10.50], z in [-16.10..+9.90]),
 * with zero plants and zero freestanding portfolio display boards.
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

  // Orient buildInteriorOffice (+Z front entrance -> world -Z facing Floor 05 Lobby glass doors)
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

  if (characters?.visitor?.root) {
    characters.visitor.root.visible = false;
  }
  if (characters?.guard?.root) {
    characters.guard.root.visible = false;
  }

  // Ensure interior curtain/corridor glass panes are double-sided & crisp from both sides
  if (ctx?.mats?.glass) {
    ctx.mats.glass.side = THREE.DoubleSide;
    ctx.mats.glass.depthWrite = false;
    ctx.mats.glass.needsUpdate = true;
  }

  const interactiveMeshes = [
    ...(interior?.panelMeshes || []),
    ...(characters?.ceo?.interactiveParts || []),
    ...(interior?.boardroom?.interactiveMeshes || []),
  ];

  if (quality?.tier === "low") {
    officeGroup.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = false;
      }
    });
  }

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

  // Flanking front wing closure walls at local z = +9.95 where 12.6m Lobby meets 21.0m Office
  addShellBox(0.32, 4.1, 0.3, -6.38, 2.05, 9.9, wallMat);
  addShellBox(0.32, 4.1, 0.3, 6.38, 2.05, 9.9, wallMat);
  [-8.44, 8.44].forEach((fx) => {
    addShellBox(4.32, 0.44, 0.3, fx, 0.22, 9.95, warmMats.stoneSill);
    addShellBox(4.32, 3.36, 0.08, fx, 2.12, 9.95, twoWayGlass);
    addShellBox(4.36, 0.36, 0.32, fx, 3.92, 9.95, wallMat);
  });

  // Full-height sunlit curtain windows flanking the 21.00m x 26.00m Floor 05 suite (x = ±10.58)
  addShellBox(0.32, 0.42, 26.4, -10.58, 0.21, -3.1, warmMats.stoneSill);
  addShellBox(0.32, 0.42, 26.4, 10.58, 0.21, -3.1, warmMats.stoneSill);
  addShellBox(0.36, 0.26, 26.5, -10.58, 3.94, -3.1, wallMat);
  addShellBox(0.36, 0.26, 26.5, 10.58, 3.94, -3.1, wallMat);
  addShellBox(0.08, 3.38, 26.25, -10.58, 2.16, -3.1, twoWayGlass);
  addShellBox(0.08, 3.38, 26.25, 10.58, 2.16, -3.1, twoWayGlass);

  // Rear North panoramic daylight curtain wall (z = -16.18)
  addShellBox(21.4, 0.44, 0.34, 0, 0.22, -16.18, warmMats.stoneSill);
  addShellBox(21.5, 0.28, 0.38, 0, 3.94, -16.18, wallMat);
  [-10.25, -5.3, 5.0, 10.25].forEach((px) => {
    addShellBox(0.62, 3.44, 0.34, px, 2.18, -16.18, wallMat);
  });
  addShellBox(4.35, 3.38, 0.08, -7.8, 2.16, -16.18, twoWayGlass);
  addShellBox(9.7, 3.38, 0.08, -0.15, 2.16, -16.18, twoWayGlass);
  addShellBox(4.65, 3.38, 0.08, 7.65, 2.16, -16.18, twoWayGlass);

  // Instanced Bronze Mullions + Acoustic Coffered Ceiling + Honey Oak Beams
  const mullGeo = trackRes(new THREE.BoxGeometry(0.11, 3.48, 0.11));
  const mullPts = [];
  for (let z = -15.6; z <= 9.6; z += 3.2) {
    mullPts.push([-10.58, 2.18, z], [10.58, 2.18, z]);
  }
  [-9.0, -6.6, -3.1, -0.1, 2.9, 6.4, 8.9].forEach((rx) => {
    mullPts.push([rx, 2.18, -16.18]);
  });
  [-9.2, -7.5, 7.5, 9.2].forEach((fx) => {
    mullPts.push([fx, 2.18, 9.95]);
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

  addShellBox(21.4, 0.16, 26.45, 0, 4.08, -3.1, warmMats.creamCeiling);
  [-5.3, 5.0].forEach((bx) => {
    addShellBox(0.16, 0.14, 25.8, bx, 3.92, -3.1, warmMats.honeyOak);
  });
  [8.2, 3.8, -1.0, -5.6, -10.2, -14.2].forEach((bz) => {
    addShellBox(20.9, 0.14, 0.16, 0, 3.92, bz, warmMats.honeyOak);
  });

  // Register walkable & camera collision bounds across exact 5,877 sq ft Floor 05 suite
  collisionSystem?.clearLayer("floor5Office");
  if (collisionSystem) {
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
    OFFICE_AUTO_DOOR_BOXES.forEach((box) => {
      const x1 = toWorldX(box.minX);
      const x2 = toWorldX(box.maxX);
      const z1 = toWorldZ(box.minZ);
      const z2 = toWorldZ(box.maxZ);
      collisionSystem.addFloor5AutoDoorBox(
        box.id,
        Math.min(x1, x2),
        Math.max(x1, x2),
        Math.min(z1, z2),
        Math.max(z1, z2),
      );
    });
  }

  // Max 6 warm-daylight architectural fill lights (optimized for UHD 630)
  const interiorLights = [];
  const addInteriorLight = (x, y, z, intensity, distance, color = 0xfff3df) => {
    const light = new THREE.PointLight(color, intensity, distance, 1.35);
    light.position.set(x, y, z);
    officeGroup.add(light);
    interiorLights.push(light);
  };

  const isLow = quality?.tier === "low";
  addInteriorLight(0, 3.6, 7.2, isLow ? 26 : 30, 22, 0xfff6e8);
  addInteriorLight(-0.1, 3.6, -2.0, isLow ? 26 : 30, 24, 0xfff4e2);
  addInteriorLight(-0.1, 3.6, -11.5, isLow ? 24 : 28, 22, 0xfff5e4);
  if (!isLow) {
    addInteriorLight(-7.8, 3.5, 1.0, 20, 20, 0xfff5e4);
    addInteriorLight(7.6, 3.5, -0.9, 20, 19, 0xfff4e0);
    addInteriorLight(7.8, 3.5, -10.8, 18, 18, 0xfff4e0);
  }

  const localVisitorPos = new THREE.Vector3();
  const doorActors = [];
  const onUpdate = (elapsed, dt, worldVisitorPos, reducedMotion) => {
    if (!characters) return;
    let ceoGreeting = false;
    doorActors.length = 0;
    if (worldVisitorPos) {
      localVisitorPos.set(-worldVisitorPos.x, 0.16, OFFICE_OFFSET_Z - worldVisitorPos.z);
      doorActors.push(localVisitorPos);
      ceoGreeting =
        worldVisitorPos.x <= -5.0 &&
        worldVisitorPos.z > 15.38;
    }
    if (interior?.updateDoors) {
      const states = interior.updateDoors(dt, doorActors, Boolean(reducedMotion));
      collisionSystem?.setFloor5AutoDoorsState?.(states);
    }
    animateOfficeStaff({
      employees: characters.employees || [],
      patrolWaypoints: characters.patrolWaypoints || [],
      elapsed,
      dt: Math.min(dt || 0.016, 0.05),
      reducedMotion: Boolean(reducedMotion),
      ceoGreeting,
      ceoLookTargetPos: worldVisitorPos ? localVisitorPos : null,
    });
  };

  return {
    floorNumber: 5,
    group: root,
    stations: [
      { id: "f5-about", title: "Private Offices", interactPos: { x: 6.55, z: 2.93 } },
      { id: "f5-skills", title: "Workstations", interactPos: { x: 2.35, z: 10.28 } },
      { id: "f5-projects", title: "Conference Room", interactPos: { x: -5.55, z: 10.68 } },
      { id: "f5-services", title: "Rear Lounge", interactPos: { x: 0.1, z: 22.13 } },
      { id: "f5-contact", title: "CEO Office", interactPos: { x: -6.25, z: 20.28 } },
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
