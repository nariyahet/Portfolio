import * as THREE from "three";
import { OFFICE_ZONES } from "../config/officeZones";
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

  // Subtle CatmullRom path guide line through visible zone markers (stops cleanly before CEO cabin)
  const curvePoints = OFFICE_ZONES.filter((z) => z.showMarker !== false).map(
    (z) => new THREE.Vector3(...z.markerPos).add(new THREE.Vector3(0, 0.14, 0)),
  );
  const tourCurve = new THREE.CatmullRomCurve3(curvePoints);
  const pathPoints = tourCurve.getPoints(72);
  const pathGeo = track(new THREE.BufferGeometry().setFromPoints(pathPoints));
  const pathMat = track(
    new THREE.LineBasicMaterial({
      color: 0x89939d,
      transparent: true,
      opacity: 0.48,
    }),
  );
  scene.add(new THREE.Line(pathGeo, pathMat));

  // Interactive Zone Waypoint Markers
  const zoneMarkers = [];
  const ringGeo = track(new THREE.RingGeometry(0.55, 0.8, 28));
  const discGeo = track(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 24));

  OFFICE_ZONES.forEach((zone, index) => {
    const markerGroup = new THREE.Group();
    markerGroup.position.set(...zone.markerPos);
    const isVisible = zone.showMarker !== false;
    markerGroup.visible = isVisible;

    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: zone.accentColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      }),
    );
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    ring.visible = isVisible;

    const discMat = track(
      new THREE.MeshStandardMaterial({
        color: zone.accentColor,
        emissive: zone.accentColor,
        emissiveIntensity: 0.5,
        roughness: 0.35,
      }),
    );
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = 0.1;
    disc.visible = isVisible;
    disc.userData = { interactionType: "zone", zoneIndex: index };
    ring.userData = { interactionType: "zone", zoneIndex: index };

    markerGroup.add(ring, disc);
    scene.add(markerGroup);

    zoneMarkers.push({
      zoneIndex: index,
      visible: isVisible,
      group: markerGroup,
      ring,
      disc,
      ringMat,
      discMat,
    });
  });

  const interactiveObjects = [
    ...zoneMarkers.filter((m) => m.visible).flatMap((m) => [m.disc, m.ring]),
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
    dispose,
  };
}
