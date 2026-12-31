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
  seatId = null,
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
    seatId,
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
 * Mounts the 6,510 sq ft (22.40m x 27.00m = 604.80 m²) Luxury Corporate Floor 05
 * seamlessly behind Floor 05's sliding glass portal (x in [-11.20..+11.20], z in [-17.10..+9.90]),
 * cleanly synced with colliders, smart doors, and enlarged Meeting/Conference rooms.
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

  // Flanking front wing closure walls at local z = +9.95 where 12.6m Lobby meets 22.4m Office
  addShellBox(0.32, 4.1, 0.3, -6.38, 2.05, 9.9, wallMat);
  addShellBox(0.32, 4.1, 0.3, 6.38, 2.05, 9.9, wallMat);
  [-8.79, 8.79].forEach((fx) => {
    addShellBox(5.02, 0.44, 0.3, fx, 0.22, 9.95, warmMats.stoneSill);
    addShellBox(5.02, 3.36, 0.08, fx, 2.12, 9.95, twoWayGlass);
    addShellBox(5.06, 0.36, 0.32, fx, 3.92, 9.95, wallMat);
  });

  // Full-height sunlit curtain windows flanking the 22.40m x 27.00m Floor 05 suite (x = ±11.28)
  addShellBox(0.32, 0.42, 27.4, -11.28, 0.21, -3.6, warmMats.stoneSill);
  addShellBox(0.32, 0.42, 27.4, 11.28, 0.21, -3.6, warmMats.stoneSill);
  addShellBox(0.36, 0.26, 27.5, -11.28, 3.94, -3.6, wallMat);
  addShellBox(0.36, 0.26, 27.5, 11.28, 3.94, -3.6, wallMat);
  addShellBox(0.08, 3.38, 27.25, -11.28, 2.16, -3.6, twoWayGlass);
  addShellBox(0.08, 3.38, 27.25, 11.28, 2.16, -3.6, twoWayGlass);

  // Rear North panoramic daylight curtain wall (z = -17.18)
  addShellBox(22.8, 0.44, 0.34, 0, 0.22, -17.18, warmMats.stoneSill);
  addShellBox(22.9, 0.28, 0.38, 0, 3.94, -17.18, wallMat);
  [-10.95, -5.65, 5.45, 10.95].forEach((px) => {
    addShellBox(0.62, 3.44, 0.34, px, 2.18, -17.18, wallMat);
  });
  addShellBox(4.7, 3.38, 0.08, -8.3, 2.16, -17.18, twoWayGlass);
  addShellBox(10.5, 3.38, 0.08, -0.1, 2.16, -17.18, twoWayGlass);
  addShellBox(4.9, 3.38, 0.08, 8.2, 2.16, -17.18, twoWayGlass);

  // Instanced Bronze Mullions + Acoustic Coffered Ceiling + Honey Oak Beams
  const mullGeo = trackRes(new THREE.BoxGeometry(0.11, 3.48, 0.11));
  const mullPts = [];
  for (let z = -16.6; z <= 9.6; z += 3.2) {
    mullPts.push([-11.28, 2.18, z], [11.28, 2.18, z]);
  }
  [-9.5, -7.1, -3.1, -0.1, 2.9, 6.8, 9.4].forEach((rx) => {
    mullPts.push([rx, 2.18, -17.18]);
  });
  [-9.7, -7.7, 7.7, 9.7].forEach((fx) => {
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

  addShellBox(22.8, 0.16, 27.45, 0, 4.08, -3.6, warmMats.creamCeiling);
  [-5.65, 5.45].forEach((bx) => {
    addShellBox(0.16, 0.14, 26.8, bx, 3.92, -3.6, warmMats.honeyOak);
  });
  [8.2, 3.8, -1.0, -5.9, -10.5, -15.0].forEach((bz) => {
    addShellBox(22.3, 0.14, 0.16, 0, 3.92, bz, warmMats.honeyOak);
  });

  // Register walkable & camera collision bounds across exact 5,877 sq ft Floor 05 suite
  collisionSystem?.clearLayer("floor5Office");
  if (collisionSystem) {
    OFFICE_INTERIOR_BOXES.forEach((box) => {
      if (box.blocksWalk !== false) {
        addMappedBox(
          collisionSystem,
          box.minX,
          box.maxX,
          box.minZ,
          box.maxZ,
          `f5-off-${box.id}`,
          box.seatId || null,
        );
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
  addInteriorLight(-0.1, 3.6, -12.0, isLow ? 24 : 28, 22, 0xfff5e4);
  if (!isLow) {
    addInteriorLight(-8.5, 3.5, 0.5, 20, 20, 0xfff5e4);
    addInteriorLight(8.25, 3.5, -1.0, 20, 19, 0xfff4e0);
    addInteriorLight(8.5, 3.5, -11.5, 18, 18, 0xfff4e0);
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
        worldVisitorPos.x <= -5.45 &&
        worldVisitorPos.z > 15.68;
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
      visitorPos: worldVisitorPos ? localVisitorPos : null,
      resolveNpcWalk: collisionSystem
        ? (nx, nz, _cx, _cz, radius) => {
            const worldResolved = collisionSystem.resolve(toWorldX(nx), toWorldZ(nz), radius);
            return { x: toWorldX(worldResolved.x), z: OFFICE_OFFSET_Z - worldResolved.z };
          }
        : null,
    });
  };

  return {
    floorNumber: 5,
    group: root,
    interior,
    stations: [
      { id: "f5-about", title: "Private Offices", interactPos: { x: 6.75, z: 2.93 } },
      { id: "f5-skills", title: "Workstations", interactPos: { x: 2.45, z: 10.28 } },
      { id: "f5-projects", title: "Conference Room", interactPos: { x: -6.0, z: 10.78 } },
      { id: "f5-services", title: "Rear Lounge", interactPos: { x: 0.1, z: 22.38 } },
      { id: "f5-contact", title: "CEO Office", interactPos: { x: -6.75, z: 20.98 } },
    ],
    boardroom: interior?.boardroom || null,
    interactiveMeshes,
    setDoorManualOverride: interior?.setDoorManualOverride,
    getDoorStates: interior?.getDoorStates,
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
