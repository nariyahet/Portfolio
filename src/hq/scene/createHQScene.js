import * as THREE from "three";
import { createOfficeMaterials } from "../../office/scene/materials";
import { HQ_CONFIG } from "../config/hqConfig";
import { HQCollisionSystem } from "../controllers/HQCollisionSystem";
import { buildBuildingExterior } from "./buildBuildingExterior";
import { buildFloor1Lobby } from "./buildFloor1Lobby";
import { createVisitorAvatar } from "./createVisitorAvatar";
import { buildElevatorAssembly } from "../elevator/ElevatorFloorPanel";

export function createHQScene(quality) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1e24);
  scene.fog = new THREE.FogExp2(0x1a1e24, 0.0038);

  const matCtx = createOfficeMaterials(quality);

  const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x30343b, 1.38);
  hemiLight.position.set(0, 48, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xdce1e5, 0.44);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfaf8f5, 1.48);
  sunLight.position.set(28, 44, 34);
  if (quality.shadows) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 115;
    sunLight.shadow.camera.left = -32;
    sunLight.shadow.camera.right = 32;
    sunLight.shadow.camera.top = 38;
    sunLight.shadow.camera.bottom = -28;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xdce1e5, 0.42);
  rimLight.position.set(-24, 24, -18);
  scene.add(rimLight);

  const collisionSystem = new HQCollisionSystem(HQ_CONFIG.worldBounds);
  const exterior = buildBuildingExterior(scene, matCtx, quality, collisionSystem);
  const lobby = buildFloor1Lobby(scene, matCtx, quality, collisionSystem);
  const elevator = buildElevatorAssembly(scene, matCtx, quality, collisionSystem);
  const visitor = createVisitorAvatar(scene, matCtx, quality, HQ_CONFIG.visitorSpawn);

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
    matCtx,
    exterior,
    lobby,
    elevator,
    visitor,
    collisionSystem,
    lights: {
      hemiLight,
      ambientLight,
      sunLight,
      rimLight,
    },
    dispose,
  };
}
