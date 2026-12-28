import * as THREE from "three";
import { createOfficeMaterials } from "../../office/scene/materials";
import { HQ_CONFIG } from "../config/hqConfig";
import { HQCollisionSystem } from "../controllers/HQCollisionSystem";
import { buildBuildingExterior } from "./buildBuildingExterior";
import { buildFloor1Lobby } from "./buildFloor1Lobby";
import { createVisitorAvatar } from "./createVisitorAvatar";
import { buildElevatorAssembly } from "../elevator/ElevatorFloorPanel";

/**
 * Generates a lightweight procedural architectural twilight-sky & horizon PMREM
 * environment map so glass curtain walls and metallic mullions render crisp sky
 * reflections with zero external HDRI downloads.
 */
function createProceduralSkyEnvironment(renderer, quality) {
  if (!renderer || quality?.tier === "low") {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Vertical sky-to-horizon-to-ground architectural gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, "#0b1523");
  grad.addColorStop(0.28, "#1b3350");
  grad.addColorStop(0.46, "#557a9e");
  grad.addColorStop(0.51, "#b8cee3");
  grad.addColorStop(0.54, "#6f8396");
  grad.addColorStop(0.72, "#232b34");
  grad.addColorStop(1.0, "#14181e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle sunlit cloud bands & specular key hotspot for realistic facade glint
  ctx.fillStyle = "rgba(218, 232, 248, 0.34)";
  ctx.fillRect(28, 44, 68, 8);
  ctx.fillRect(142, 36, 84, 7);
  ctx.fillRect(92, 52, 60, 5);

  const sunGlow = ctx.createRadialGradient(185, 42, 2, 185, 42, 34);
  sunGlow.addColorStop(0, "rgba(255, 250, 240, 0.92)");
  sunGlow.addColorStop(0.45, "rgba(186, 214, 244, 0.35)");
  sunGlow.addColorStop(1, "rgba(186, 214, 244, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(145, 8, 80, 72);

  const sourceTex = new THREE.CanvasTexture(canvas);
  sourceTex.mapping = THREE.EquirectangularReflectionMapping;
  sourceTex.colorSpace = THREE.SRGBColorSpace;
  sourceTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRenderTarget = pmrem.fromEquirectangular(sourceTex);

  sourceTex.dispose();
  pmrem.dispose();

  return envRenderTarget;
}

export function createHQScene(quality, renderer = null) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x16212f);
  scene.fog = new THREE.FogExp2(0x16212f, 0.0025);

  const envRenderTarget = createProceduralSkyEnvironment(renderer, quality);
  if (envRenderTarget) {
    scene.environment = envRenderTarget.texture;
  }

  const matCtx = createOfficeMaterials(quality);

  const hemiLight = new THREE.HemisphereLight(0xd8e8f8, 0x262d36, 1.48);
  hemiLight.position.set(0, 52, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xcddae8, 0.42);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfff8ee, 1.78);
  sunLight.position.set(24, 46, 40);
  if (quality.shadows) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 120;
    sunLight.shadow.camera.left = -32;
    sunLight.shadow.camera.right = 32;
    sunLight.shadow.camera.top = 40;
    sunLight.shadow.camera.bottom = -28;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x9ac1e8, 0.56);
  rimLight.position.set(-26, 22, 16);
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
    if (envRenderTarget) {
      envRenderTarget.dispose();
    }
    scene.environment = null;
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
