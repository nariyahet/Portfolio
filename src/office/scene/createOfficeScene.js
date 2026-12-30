import * as THREE from "three";
import { createOfficeMaterials } from "./materials";
import { buildExteriorCampus } from "./buildExterior";
import { buildInteriorOffice } from "./buildInterior";
import { buildCharacters } from "./buildCharacters";

export function createOfficeScene(quality) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xece4d8);
  scene.fog = new THREE.FogExp2(0xede5d8, 0.0024);

  const matCtx = createOfficeMaterials(quality);
  const { track } = matCtx;

  // Bright natural daylight + warm architectural studio fill across all office zones
  const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0x8b7b6b, 1.72);
  hemiLight.position.set(0, 32, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xf6ede0, 0.64);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.38);
  sunLight.position.set(-22, 30, 18);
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

  // Soft warm rim/fill light so Light Oak, Travertine, and Human Characters keep crisp volume
  const fillLight = new THREE.DirectionalLight(0xfff1dc, 0.56);
  fillLight.position.set(20, 18, -16);
  scene.add(fillLight);

  // Lightweight warm architectural ceiling lights across Atrium, Open Workspaces & East/West Wings
  const ceilingFillLights = [];
  [
    [0, 3.45, 11.2, 16, 16],
    [-2.0, 3.45, 3.2, 20, 19],
    [-5.5, 3.45, -3.5, 16, 18],
    [8.0, 3.45, -1.8, 15, 16],
  ].forEach(([lx, ly, lz, intensity, dist], idx) => {
    if (quality.tier === "low" && idx > 1) return;
    const pt = new THREE.PointLight(0xfff1dc, quality.tier === "low" ? intensity * 1.15 : intensity, dist, 1.35);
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
