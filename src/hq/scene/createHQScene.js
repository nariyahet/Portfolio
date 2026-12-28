import * as THREE from "three";
import { createOfficeMaterials } from "../../office/scene/materials";
import { HQ_CONFIG } from "../config/hqConfig";
import { HQCollisionSystem } from "../controllers/HQCollisionSystem";
import { buildBuildingExterior } from "./buildBuildingExterior";
import { buildFloor1Lobby } from "./buildFloor1Lobby";
import { createVisitorAvatar } from "./createVisitorAvatar";
import { buildElevatorAssembly } from "../elevator/ElevatorFloorPanel";

/**
 * Generates an architectural daylight-sky, soft cloud & subtle city-horizon
 * PMREM reflection environment so curved blue-grey curtain walls exhibit rich,
 * realistic multi-layered architectural reflections without external HDRIs.
 */
function createArchitecturalSkyEnvironment(renderer, quality) {
  if (!renderer || quality?.tier === "low") {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Sky zenith -> bright overcast silver-blue cloud deck -> pale horizon -> urban horizon
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, "#355575");
  grad.addColorStop(0.24, "#7ea6ca");
  grad.addColorStop(0.42, "#d0e3f4");
  grad.addColorStop(0.49, "#f8fbfe");
  grad.addColorStop(0.515, "#a9bfd4");
  grad.addColorStop(0.62, "#2f4154");
  grad.addColorStop(0.8, "#1b242f");
  grad.addColorStop(1.0, "#14181e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Diagonal overcast sky & bright cloud reflection sweep across upper-left curtain glass (IMAGE 2 sheen!)
  const sweep = ctx.createLinearGradient(25, 14, 440, 128);
  sweep.addColorStop(0.0, "rgba(255, 255, 255, 0.72)");
  sweep.addColorStop(0.42, "rgba(226, 241, 253, 0.42)");
  sweep.addColorStop(1.0, "rgba(120, 165, 205, 0.08)");
  ctx.fillStyle = sweep;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(410, 118);
  ctx.lineTo(512, 126);
  ctx.lineTo(512, 68);
  ctx.lineTo(210, 8);
  ctx.closePath();
  ctx.fill();

  // Subtle reflected city-block skyline silhouettes along horizon band for realism
  ctx.fillStyle = "rgba(22, 34, 48, 0.55)";
  [
    [30, 108, 42, 26],
    [82, 100, 36, 34],
    [138, 112, 50, 22],
    [225, 104, 44, 30],
    [290, 114, 58, 20],
    [368, 98, 46, 36],
    [434, 110, 48, 24],
  ].forEach(([rx, ry, rw, rh]) => {
    ctx.fillRect(rx, ry, rw, rh);
  });

  // Crisp upper-left key specular skylight
  const sunGlow = ctx.createRadialGradient(130, 68, 4, 130, 68, 72);
  sunGlow.addColorStop(0, "rgba(255, 253, 246, 0.95)");
  sunGlow.addColorStop(0.4, "rgba(218, 236, 252, 0.42)");
  sunGlow.addColorStop(1, "rgba(218, 236, 252, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(40, 0, 180, 150);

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
  scene.background = new THREE.Color(0x1f2b3a);
  scene.fog = new THREE.FogExp2(0x1f2b3a, 0.0022);

  const envRenderTarget = createArchitecturalSkyEnvironment(renderer, quality);
  if (envRenderTarget) {
    scene.environment = envRenderTarget.texture;
  }

  const matCtx = createOfficeMaterials(quality);

  const hemiLight = new THREE.HemisphereLight(0xe4effa, 0x2b333e, 1.38);
  hemiLight.position.set(0, 56, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xd2e0ee, 0.36);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfffaf2, 1.62);
  sunLight.position.set(-22, 46, 44);
  if (quality.shadows) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 125;
    sunLight.shadow.camera.left = -32;
    sunLight.shadow.camera.right = 32;
    sunLight.shadow.camera.top = 42;
    sunLight.shadow.camera.bottom = -28;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xaad0f2, 0.62);
  rimLight.position.set(28, 26, 22);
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
