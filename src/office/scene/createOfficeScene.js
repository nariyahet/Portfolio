import * as THREE from "three";
import { createOfficeMaterials } from "./materials";
import { createWarmOfficeMaterials } from "./createWarmOfficeMaterials";
import { createLuxuryFurnitureFactory } from "../../shared/furniture/createLuxuryFurniture";
import { buildExteriorCampus } from "./buildExterior";
import { buildInteriorOffice } from "./buildInterior";
import { buildCharacters } from "./buildCharacters";

export function createOfficeScene(quality) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xefe7db);
  scene.fog = new THREE.FogExp2(0xefe7db, 0.0014);

  const matCtx = createOfficeMaterials(quality);
  const { track } = matCtx;
  const furniture = createLuxuryFurnitureFactory(quality, track);
  const warmMats = createWarmOfficeMaterials(track, furniture);
  matCtx.warmMats = warmMats;
  matCtx.furniture = furniture;

  // Bright natural daylight + warm studio fill across 5,877 sq ft corporate floor plate
  const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0x9b8b7b, 1.78);
  hemiLight.position.set(0, 38, -6);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xf8efe2, 0.7);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfff3de, 1.44);
  sunLight.position.set(-28, 36, 14);
  if (quality.shadows) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 120;
    sunLight.shadow.camera.left = -36;
    sunLight.shadow.camera.right = 36;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -36;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xfff1dc, 0.56);
  fillLight.position.set(26, 20, -24);
  scene.add(fillLight);

  // Max 6 lightweight warm architectural ceiling fill lights (zero shadow overhead)
  const ceilingFillLights = [];
  [
    [0, 3.6, 7.2, 22, 22],
    [-0.1, 3.6, -2.0, 26, 24],
    [-0.1, 3.6, -11.5, 24, 22],
    [-7.8, 3.5, 1.0, 18, 20],
    [7.6, 3.5, -0.9, 18, 19],
    [7.8, 3.5, -10.8, 16, 18],
  ].forEach(([lx, ly, lz, intensity, dist], idx) => {
    if (quality.tier === "low" && idx > 2) return;
    const pt = new THREE.PointLight(
      0xfff2de,
      quality.tier === "low" ? intensity * 1.15 : intensity,
      dist,
      1.32,
    );
    pt.position.set(lx, ly, lz);
    scene.add(pt);
    ceilingFillLights.push(pt);
  });

  const exterior = buildExteriorCampus(scene, matCtx, quality);
  const interior = buildInteriorOffice(scene, matCtx, quality);
  const characters = buildCharacters(scene, matCtx, quality);

  const zoneMarkers = [];

  const interactiveObjects = [
    ...(exterior.gateMeshes || []),
    ...(interior.receptionMeshes || []),
    ...(interior.panelMeshes || []),
    ...(characters.interactiveMeshes || []),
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
