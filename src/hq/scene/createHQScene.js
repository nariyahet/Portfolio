import * as THREE from "three";
import { createOfficeMaterials } from "../../office/scene/materials";
import { HQ_CONFIG } from "../config/hqConfig";
import { HQCollisionSystem } from "../controllers/HQCollisionSystem";
import { buildBuildingExterior } from "./buildBuildingExterior";
import { buildFloor1Lobby } from "./buildFloor1Lobby";
import { createVisitorAvatar } from "./createVisitorAvatar";
import { buildElevatorAssembly } from "../elevator/ElevatorFloorPanel";

/**
 * Generates an equirectangular blue-hour dusk sky map (deep indigo zenith,
 * twilight mauve clouds, and warm sunset horizon band) shared by both the
 * background sky dome and PMREM glass reflections.
 */
function createDuskSkyCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Blue-hour twilight sky gradient -> warm subtle sunset clouds near horizon -> dusk ground bounce
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, "#0b1426");
  grad.addColorStop(0.18, "#162645");
  grad.addColorStop(0.32, "#273b5f");
  grad.addColorStop(0.42, "#46486b");
  grad.addColorStop(0.465, "#745968");
  grad.addColorStop(0.492, "#9a7169");
  grad.addColorStop(0.51, "#5c4c5d");
  grad.addColorStop(0.58, "#1e293b");
  grad.addColorStop(0.78, "#121822");
  grad.addColorStop(1.0, "#0d1117");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Smooth horizontal twilight sunset cloud wisps across the horizon (no boxy geometric mountains)
  const sunsetSweep = ctx.createLinearGradient(0, 92, 512, 134);
  sunsetSweep.addColorStop(0.0, "rgba(232, 148, 108, 0.28)");
  sunsetSweep.addColorStop(0.32, "rgba(182, 128, 144, 0.16)");
  sunsetSweep.addColorStop(0.65, "rgba(124, 148, 192, 0.12)");
  sunsetSweep.addColorStop(1.0, "rgba(226, 152, 118, 0.24)");
  ctx.fillStyle = sunsetSweep;
  ctx.fillRect(0, 96, 512, 34);

  // Soft twilight key glint upper-left & subtle horizon mist band
  const sunGlow = ctx.createRadialGradient(96, 104, 6, 96, 104, 110);
  sunGlow.addColorStop(0, "rgba(255, 208, 168, 0.34)");
  sunGlow.addColorStop(0.5, "rgba(155, 186, 224, 0.14)");
  sunGlow.addColorStop(1, "rgba(155, 186, 224, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 10, 230, 180);

  return canvas;
}

export function createHQScene(quality, renderer = null) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x131d30);
  scene.fog = new THREE.FogExp2(0x1b273c, 0.002);

  let envRenderTarget = null;
  let skyTex = null;

  const skyCanvas = createDuskSkyCanvas();
  if (skyCanvas) {
    skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.mapping = THREE.EquirectangularReflectionMapping;
    skyTex.colorSpace = THREE.SRGBColorSpace;
    skyTex.needsUpdate = true;

    // Assign equirectangular dusk sky directly as infinite-depth scene background (zero far-plane clipping)
    scene.background = skyTex;

    if (renderer && quality?.tier !== "low") {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      envRenderTarget = pmrem.fromEquirectangular(skyTex);
      scene.environment = envRenderTarget.texture;
      pmrem.dispose();
    }
  }

  const matCtx = createOfficeMaterials(quality);

  const hemiLight = new THREE.HemisphereLight(0x7ca2d6, 0x202731, 1.24);
  hemiLight.position.set(0, 56, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0x9fb8d8, 0.34);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xdfeafa, 1.38);
  sunLight.position.set(-24, 48, 42);
  if (quality.shadows) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 145;
    sunLight.shadow.camera.left = -46;
    sunLight.shadow.camera.right = 46;
    sunLight.shadow.camera.top = 46;
    sunLight.shadow.camera.bottom = -36;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xffb587, 0.56);
  rimLight.position.set(34, 18, -42);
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
    if (skyTex) skyTex.dispose();
    scene.background = null;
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
