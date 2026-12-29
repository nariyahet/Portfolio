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
    bgColor = "#30343b",
    textColor = "#dce1e5",
    borderColor = "#89939d",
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
    ctx.font = "bold 50px Arial, sans-serif";
    ctx.fillText(
      title,
      canvas.width / 2,
      subtitle ? 76 : canvas.height / 2,
      canvas.width - 44,
    );

    if (subtitle) {
      ctx.font = "600 23px Arial, sans-serif";
      ctx.globalAlpha = 0.85;
      ctx.fillText(subtitle, canvas.width / 2, 134, canvas.width - 48);
      ctx.globalAlpha = 1;
    }

    const texture = track(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };

  // Architectural large-format Ice Silver porcelain floor tile texture
  const createFloorTileTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#dce1e5";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle stone variation between neighboring slabs
    ctx.fillStyle = "#d4dadf";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);

    // Refined Titanium grout lines
    ctx.strokeStyle = "#b5bec6";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 128, 128);
    ctx.strokeRect(128, 0, 128, 128);
    ctx.strokeRect(0, 128, 128, 128);
    ctx.strokeRect(128, 128, 128, 128);

    const texture = track(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(11, 12);
    texture.needsUpdate = true;
    return texture;
  };

  const createDashboardPreviewTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#30343b";
    ctx.fillRect(0, 0, 512, 320);

    ctx.fillStyle = "#24282e";
    ctx.fillRect(20, 20, 472, 42);
    ctx.fillStyle = "#dce1e5";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText("Analytics Dashboard", 36, 48);

    const cardColors = ["#dce1e5", "#89939d", "#a8b1ba"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#24282e";
      ctx.fillRect(20 + i * 160, 80, 146, 86);
      ctx.fillStyle = cardColors[i];
      ctx.fillRect(20 + i * 160, 80, 146, 6);
    }

    ctx.fillStyle = "#24282e";
    ctx.fillRect(20, 184, 472, 114);
    ctx.fillStyle = "#dce1e5";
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

  const floorTileTex = createFloorTileTexture();

  const mats = {
    // Core Titanium Graphite Corporate Identity
    graphite: makeStandard({ color: 0x30343b, roughness: 0.48, metalness: 0.28 }),
    graphiteMatte: makeStandard({ color: 0x363b43, roughness: 0.72, metalness: 0.08 }),
    titanium: makeStandard({ color: 0x89939d, roughness: 0.34, metalness: 0.56 }),
    titaniumSoft: makeStandard({ color: 0x9ca6b0, roughness: 0.58, metalness: 0.22 }),
    iceSilver: makeStandard({ color: 0xdce1e5, roughness: 0.42, metalness: 0.14 }),
    iceSilverMatte: makeStandard({ color: 0xe6eaed, roughness: 0.72, metalness: 0.04 }),

    // Grounds & Roads
    lawn: makeStandard({ color: 0x2a382e, roughness: 0.94, metalness: 0.02 }),
    outerGround: makeStandard({ color: 0x1e2228, roughness: 0.95, metalness: 0.03 }),
    asphalt: makeStandard({ color: 0x282c33, roughness: 0.88, metalness: 0.06 }),
    sidewalk: makeStandard({ color: 0xc9d0d6, roughness: 0.8, metalness: 0.05 }),
    walkwayTile: makeStandard({ color: 0xdce1e5, roughness: 0.68, metalness: 0.08 }),

    // Building Shell & Interior Floors
    exteriorWall: makeStandard({ color: 0xdce1e5, roughness: 0.62, metalness: 0.08 }),
    wallTrim: makeStandard({ color: 0x89939d, roughness: 0.4, metalness: 0.48 }),
    darkMetal: makeStandard({ color: 0x30343b, roughness: 0.36, metalness: 0.62 }),
    gateMetal: makeStandard({ color: 0x30343b, roughness: 0.38, metalness: 0.58 }),
    boothGreen: makeStandard({ color: 0x30343b, roughness: 0.48, metalness: 0.35 }),
    interiorFloor: makeStandard({
      color: 0xffffff,
      map: floorTileTex,
      roughness: 0.46,
      metalness: 0.08,
    }),
    corridorRunner: makeStandard({ color: 0x89939d, roughness: 0.64, metalness: 0.18 }),
    loungeRug: makeStandard({ color: 0x525a63, roughness: 0.88, metalness: 0.02 }),

    // Architectural Glass & Drapery Curtains
    glass: makeStandard({
      color: 0xcbd5e1,
      roughness: 0.08,
      metalness: 0.18,
      transparent: true,
      opacity: 0.25,
    }),
    curtainLight: makeStandard({ color: 0xdce1e5, roughness: 0.86, metalness: 0.02 }),
    curtainDark: makeStandard({ color: 0x3c424a, roughness: 0.84, metalness: 0.03 }),

    // Corporate Furniture (Balanced Titanium, Graphite, Ice Silver & subtle Ash Wood)
    wood: makeStandard({ color: 0x9ea6ae, roughness: 0.46, metalness: 0.16 }),
    darkWood: makeStandard({ color: 0x30343b, roughness: 0.46, metalness: 0.26 }),
    ashAccent: makeStandard({ color: 0x8c7b6b, roughness: 0.62, metalness: 0.05 }),
    chairFabric: makeStandard({ color: 0x3a4048, roughness: 0.72, metalness: 0.06 }),
    loungeSofa: makeStandard({ color: 0xdce1e5, roughness: 0.76, metalness: 0.03 }),
    loungeChair: makeStandard({ color: 0x626b75, roughness: 0.72, metalness: 0.06 }),
    executiveLeather: makeStandard({ color: 0x262a30, roughness: 0.42, metalness: 0.22 }),

    // Screens & Foliage
    monitorBody: makeStandard({ color: 0x1e2126, roughness: 0.36, metalness: 0.52 }),
    screenGlow: makeStandard({
      color: 0xdce1e5,
      emissive: 0x525c66,
      emissiveIntensity: 0.35,
      roughness: 0.22,
    }),
    plantPot: makeStandard({ color: 0x30343b, roughness: 0.45, metalness: 0.3 }),
    foliage: makeStandard({ color: 0x2f6b4b, roughness: 0.8, metalness: 0.02 }),
    foliageDark: makeStandard({ color: 0x23523a, roughness: 0.82, metalness: 0.02 }),
    trunk: makeStandard({ color: 0x534538, roughness: 0.86, metalness: 0.02 }),

    // Background Skyline Buildings (Industrial Luxury)
    brickBuilding: makeStandard({ color: 0x383d45, roughness: 0.7, metalness: 0.14 }),
    buildingWindow: makeStandard({
      color: 0x89939d,
      emissive: 0x30343b,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.4,
    }),

    // Emissive / Lines / Shadows
    roadLine: makeBasic({ color: 0xdce1e5, transparent: true, opacity: 0.82 }),
    parkingLine: makeBasic({ color: 0x89939d, transparent: true, opacity: 0.8 }),
    lampGlow: makeBasic({ color: 0xf1f5f9 }),
    ceilingLight: makeBasic({ color: 0xf5f7fa }),
    shadowBlob: makeBasic({
      color: 0x121417,
      transparent: true,
      opacity: quality.shadows ? 0.18 : 0.3,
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
