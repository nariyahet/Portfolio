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

  // Balanced studio architectural lighting under complete indoor roof & ceiling
  const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x30343b, 1.56);
  hemiLight.position.set(0, 32, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xdce1e5, 0.58);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfaf8f5, 1.25);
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
  const fillLight = new THREE.DirectionalLight(0xdce1e5, 0.48);
  fillLight.position.set(-20, 18, -16);
  scene.add(fillLight);

  // Lightweight interior ceiling bounce lights across Atrium, Reception & Wings (no shadow cost)
  const ceilingFillLights = [];
  [
    [0, 3.45, 11.2, 16, 15],
    [0, 3.45, 3.8, 18, 18],
    [-8.0, 3.45, -1.8, 14, 16],
    [8.0, 3.45, -1.8, 14, 16],
  ].forEach(([lx, ly, lz, intensity, dist], idx) => {
    if (quality.tier === "low" && idx > 1) return;
    const pt = new THREE.PointLight(0xf6f4ef, quality.tier === "low" ? intensity * 1.15 : intensity, dist, 1.35);
    pt.position.set(lx, ly, lz);
    scene.add(pt);
    ceilingFillLights.push(pt);
  });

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
    ...(interior.boardroom?.interactiveMeshes || []),
  ];

  const dispose = () => {
    interior.boardroom?.dispose?.();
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
