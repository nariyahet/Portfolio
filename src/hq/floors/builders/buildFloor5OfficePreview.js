import * as THREE from "three";
import { buildInteriorOffice } from "../../../office/scene/buildInterior";
import { buildCharacters } from "../../../office/scene/buildCharacters";

/**
 * Mounts the actual 7-Zone Main Portfolio Office behind Floor 05's sliding glass entrance
 * so visitors looking through Floor 05's transparent glass doors and flanking glass wings
 * see the live curved Reception Desk, Concierge, Waiting Lounge, and Office interior.
 * Lazily built when arriving on Floor 05 and disposed automatically on floor exit.
 */
export function buildFloor5OfficePreview(scene, ctx, quality) {
  const root = new THREE.Group();
  root.name = "floor5-real-office-preview";
  scene.add(root);

  const previewDisposables = [];
  const trackRes = (res) => {
    if (res) previewDisposables.push(res);
    return res;
  };

  // Orient buildInteriorOffice (+Z front entrance -> world -Z facing Floor 05 glass doors)
  // buildInteriorOffice interior floor (y = 0.16) aligns flush with HQ Floor 05 deck (y = 0.10)
  // Courtyard glass opening at local z = +9.6 sits at world z = +0.18 directly behind doors (z = -0.15)
  const officeGroup = new THREE.Group();
  officeGroup.position.set(0, -0.06, 9.78);
  officeGroup.rotation.y = Math.PI;
  root.add(officeGroup);

  const scopedCtx = {
    ...ctx,
    track: trackRes,
  };

  const interior = buildInteriorOffice(officeGroup, scopedCtx, quality);
  const characters = buildCharacters(officeGroup, scopedCtx, quality);

  // Hide outdoor campus guard and duplicate visitor avatar inside the preview;
  // Receptionist behind desk + office staff remain visible in their true locations
  if (characters?.visitor?.root) {
    characters.visitor.root.visible = false;
  }
  if (characters?.guard?.root) {
    characters.guard.root.visible = false;
  }

  // Trim only the exterior courtyard overhang of the office floor/runner slabs (local z > 9.93)
  // so nothing protrudes back into Floor 05's elevator landing (world z < -0.15) or z-fights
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

  // Neutral non-interactive preview meshes in HQ (doorway portal handles click interaction)
  officeGroup.traverse((obj) => {
    if (obj.userData) {
      obj.userData.interactionType = undefined;
    }
    // Keep shadow map cost minimal on low/medium integrated GPUs
    if (obj.isMesh && quality?.tier === "low") {
      obj.castShadow = false;
    }
  });

  // Matte architectural interior enclosure shell + ceiling over the real office
  // (prevents outer HQ dusk sky from showing behind side/rear walls inside the building)
  const addShellBox = (w, h, d, x, y, z, mat) => {
    const mesh = new THREE.Mesh(trackRes(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = Boolean(quality?.shadows);
    officeGroup.add(mesh);
    return mesh;
  };

  const wallMat = ctx.mats.graphiteMatte;
  const trimMat = ctx.mats.titanium;
  // Side perimeter walls (x = ±13.85) & rear CEO suite wall (z = -15.85) & ceiling (y = 3.96 flush w/ LED rods)
  addShellBox(0.28, 4.1, 26.2, -13.85, 2.05, -2.95, wallMat);
  addShellBox(0.28, 4.1, 26.2, 13.85, 2.05, -2.95, wallMat);
  addShellBox(28.0, 4.1, 0.28, 0, 2.05, -15.85, wallMat);
  addShellBox(28.0, 0.16, 26.2, 0, 3.96, -2.95, wallMat);
  // Crisp horizontal titanium architectural dado bands along visible side walls
  addShellBox(0.08, 0.1, 25.8, -13.68, 2.85, -2.95, trimMat);
  addShellBox(0.08, 0.1, 25.8, 13.68, 2.85, -2.95, trimMat);

  // Balanced warm-neutral studio lights illuminating the real Reception & Lounge through the glass
  const interiorLights = [];
  const addInteriorLight = (x, y, z, intensity, distance, color = 0xf7f3eb) => {
    const light = new THREE.PointLight(color, intensity, distance, 1.35);
    light.position.set(x, y, z);
    officeGroup.add(light);
    interiorLights.push(light);
  };

  const isLow = quality?.tier === "low";
  addInteriorLight(0, 3.25, 6.2, isLow ? 22 : 28, 19, 0xfaf5ec);
  if (!isLow) {
    addInteriorLight(0, 3.25, 0.2, 20, 18, 0xf1f5f9);
    addInteriorLight(-7.2, 3.15, 5.2, 14, 15, 0xf6efe6);
    addInteriorLight(7.2, 3.15, 5.2, 14, 15, 0xf6efe6);
  }

  return {
    floorNumber: 5,
    group: root,
    stations: [],
    interactiveMeshes: [],
    dispose: () => {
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
