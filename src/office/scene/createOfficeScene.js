import * as THREE from "three";
import { createOfficeMaterials } from "./materials";
import { buildExteriorCampus } from "./buildExterior";
import { buildInteriorOffice } from "./buildInterior";
import { buildCharacters } from "./buildCharacters";

export function createOfficeScene(quality) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f2329);
  scene.fog = new THREE.FogExp2(0x1f2329, 0.0055);

  const matCtx = createOfficeMaterials(quality);
  const { track } = matCtx;

  // Balanced studio architectural lighting (bright Ice Silver interiors, crisp Graphite contrast)
  const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x30343b, 1.42);
  hemiLight.position.set(0, 32, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xdce1e5, 0.44);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfaf8f5, 1.48);
  sunLight.position.set(22, 32, 22);
  if (quality.shadows) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 95;
    sunLight.shadow.camera.left = -30;
    sunLight.shadow.camera.right = 30;
    sunLight.shadow.camera.top = 30;
    sunLight.shadow.camera.bottom = -30;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  // Subtle rim/fill light so Titanium trims & sculpted human characters keep clean 3D volume
  const fillLight = new THREE.DirectionalLight(0xdce1e5, 0.45);
  fillLight.position.set(-20, 18, -16);
  scene.add(fillLight);

  // Build Exterior Campus, Cutaway Interior, and Characters
  const exterior = buildExteriorCampus(scene, matCtx, quality);
  const interior = buildInteriorOffice(scene, matCtx, quality);
  const characters = buildCharacters(scene, matCtx, quality);

  // Visual floor waypoint discs, navigation rings, and tour-path floor line omitted
  // globally to keep every zone floor clean while preserving zone navigation targets.
  const zoneMarkers = [];

  const interactiveObjects = [
    ...exterior.gateMeshes,
    ...interior.receptionMeshes,
    ...interior.panelMeshes,
    ...characters.interactiveMeshes,
    ...interior.projectKiosks.flatMap((k) => k.meshes),
  ];

  const dispose = () => {
    scene.traverse((child) => {
      if (child.isInstancedMesh && typeof child.dispose === "function") {
        child.dispose();
      }
    });
    matCtx.dispose();
    scene.clear();
  };

  return {
    scene,
    zoneMarkers,
    exterior,
    interior,
    characters,
    interactiveObjects,
    lights: {
      hemiLight,
      ambientLight,
      sunLight,
      fillLight,
    },
    dispose,
  };
}
