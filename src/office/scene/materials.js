import * as THREE from "three";

export function createOfficeMaterials(quality) {
  const disposables = [];
  const track = (resource) => {
    disposables.push(resource);
    return resource;
  };

  const makeStandard = (options) =>
    track(new THREE.MeshStandardMaterial(options));

  const makeBasic = (options) => track(new THREE.MeshBasicMaterial(options));

  const createSignTexture = (
    title,
    subtitle = "",
    bgColor = "#b5ded0",
    textColor = "#134e4a",
    borderColor = "#0f766e",
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 52px Arial, sans-serif";
    ctx.fillText(title, canvas.width / 2, subtitle ? 76 : canvas.height / 2);

    if (subtitle) {
      ctx.font = "600 24px Arial, sans-serif";
      ctx.globalAlpha = 0.85;
      ctx.fillText(subtitle, canvas.width / 2, 134);
      ctx.globalAlpha = 1;
    }

    const texture = track(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };

  const createDashboardPreviewTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 512, 320);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(20, 20, 472, 42);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText("Analytics Dashboard", 36, 48);

    const cardColors = ["#2563eb", "#7c3aed", "#059669"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(20 + i * 160, 80, 146, 86);
      ctx.fillStyle = cardColors[i];
      ctx.fillRect(20 + i * 160, 80, 146, 6);
    }

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(20, 184, 472, 114);
    ctx.fillStyle = "#60a5fa";
    for (let i = 0; i < 8; i++) {
      const barH = 30 + ((i * 23) % 65);
      ctx.fillRect(46 + i * 54, 282 - barH, 32, barH);
    }

    const texture = track(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };

  const textureLoader = new THREE.TextureLoader();

  const loadProjectTexture = (imagePath) => {
    if (!imagePath) {
      return createDashboardPreviewTexture();
    }
    const texture = track(textureLoader.load(imagePath));
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };

  const mats = {
    lawn: makeStandard({ color: 0x263529, roughness: 0.95, metalness: 0.02 }),
    outerGround: makeStandard({ color: 0x161d2b, roughness: 0.95, metalness: 0.03 }),
    asphalt: makeStandard({ color: 0x232936, roughness: 0.88, metalness: 0.06 }),
    sidewalk: makeStandard({ color: 0xcbd5e1, roughness: 0.84, metalness: 0.04 }),
    walkwayTile: makeStandard({ color: 0xe2dcd0, roughness: 0.78, metalness: 0.05 }),
    exteriorWall: makeStandard({ color: 0xe7dfd1, roughness: 0.72, metalness: 0.05 }),
    wallTrim: makeStandard({ color: 0xcbbba4, roughness: 0.68, metalness: 0.08 }),
    darkMetal: makeStandard({ color: 0x1f2937, roughness: 0.45, metalness: 0.55 }),
    gateMetal: makeStandard({ color: 0x2c4a3e, roughness: 0.42, metalness: 0.48 }),
    boothGreen: makeStandard({ color: 0x145343, roughness: 0.55, metalness: 0.12 }),
    interiorFloor: makeStandard({ color: 0xf1eee8, roughness: 0.7, metalness: 0.05 }),
    corridorRunner: makeStandard({ color: 0xe0d6c5, roughness: 0.78, metalness: 0.04 }),
    glass: makeStandard({
      color: 0x93c5fd,
      roughness: 0.14,
      metalness: 0.12,
      transparent: true,
      opacity: 0.28,
    }),
    wood: makeStandard({ color: 0xc49566, roughness: 0.62, metalness: 0.06 }),
    darkWood: makeStandard({ color: 0x7c5432, roughness: 0.58, metalness: 0.08 }),
    chairFabric: makeStandard({ color: 0x1d6b57, roughness: 0.72, metalness: 0.05 }),
    loungeSofa: makeStandard({ color: 0x2b6e5b, roughness: 0.8, metalness: 0.04 }),
    executiveLeather: makeStandard({ color: 0x1e293b, roughness: 0.5, metalness: 0.18 }),
    monitorBody: makeStandard({ color: 0x0f172a, roughness: 0.4, metalness: 0.45 }),
    screenGlow: makeStandard({
      color: 0x38bdf8,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    }),
    plantPot: makeStandard({ color: 0xd6cfc2, roughness: 0.75, metalness: 0.04 }),
    foliage: makeStandard({ color: 0x2d7a4f, roughness: 0.82, metalness: 0.02 }),
    foliageDark: makeStandard({ color: 0x1f5c3a, roughness: 0.85, metalness: 0.02 }),
    trunk: makeStandard({ color: 0x5b402c, roughness: 0.88, metalness: 0.02 }),
    brickBuilding: makeStandard({ color: 0x7c4a3a, roughness: 0.82, metalness: 0.05 }),
    buildingWindow: makeStandard({
      color: 0x1e3a5f,
      emissive: 0x0f172a,
      emissiveIntensity: 0.25,
      roughness: 0.25,
    }),
    roadLine: makeBasic({ color: 0xf8fafc, transparent: true, opacity: 0.82 }),
    parkingLine: makeBasic({ color: 0xfbbf24, transparent: true, opacity: 0.75 }),
    lampGlow: makeBasic({ color: 0xfef08a }),
    ceilingLight: makeBasic({ color: 0xf8fafc }),
    shadowBlob: makeBasic({
      color: 0x020617,
      transparent: true,
      opacity: quality.shadows ? 0.18 : 0.32,
      depthWrite: false,
    }),
  };

  return {
    mats,
    track,
    createSignTexture,
    loadProjectTexture,
    dispose: () => {
      disposables.forEach((item) => {
        if (typeof item.dispose === "function") {
          item.dispose();
        }
      });
    },
  };
}
