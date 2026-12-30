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

  // Architectural large-format Warm Beige Travertine Marble floor tile texture
  const createFloorTileTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ece2d3";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle natural stone variation between neighboring slabs
    ctx.fillStyle = "#e4d7c5";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);

    // Whisper-soft marble veining lines
    ctx.strokeStyle = "rgba(182, 162, 138, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 34);
    ctx.quadraticCurveTo(68, 52, 118, 28);
    ctx.moveTo(138, 168);
    ctx.quadraticCurveTo(192, 152, 246, 184);
    ctx.stroke();

    // Warm champagne-taupe grout lines
    ctx.strokeStyle = "#d1c1ab";
    ctx.lineWidth = 2.5;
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
    // Core Warm Corporate Palette (Ivory Plaster, Bronze Frame, Honey Oak, Champagne Trim)
    graphite: makeStandard({ color: 0x453d37, roughness: 0.46, metalness: 0.34 }),
    graphiteMatte: makeStandard({ color: 0xefe7da, roughness: 0.78, metalness: 0.04 }),
    titanium: makeStandard({ color: 0xc2a378, roughness: 0.34, metalness: 0.62 }),
    titaniumSoft: makeStandard({ color: 0xd5c5ae, roughness: 0.56, metalness: 0.24 }),
    iceSilver: makeStandard({ color: 0xf0e8dc, roughness: 0.5, metalness: 0.08 }),
    iceSilverMatte: makeStandard({ color: 0xf5efe6, roughness: 0.72, metalness: 0.03 }),

    // Grounds & Roads
    lawn: makeStandard({ color: 0x3b533e, roughness: 0.92, metalness: 0.02 }),
    outerGround: makeStandard({ color: 0x2a2723, roughness: 0.95, metalness: 0.03 }),
    asphalt: makeStandard({ color: 0x302d2a, roughness: 0.88, metalness: 0.06 }),
    sidewalk: makeStandard({ color: 0xdfd3c2, roughness: 0.8, metalness: 0.04 }),
    walkwayTile: makeStandard({ color: 0xeadfce, roughness: 0.68, metalness: 0.06 }),

    // Building Shell & Interior Floors
    exteriorWall: makeStandard({ color: 0xf2eae0, roughness: 0.68, metalness: 0.04 }),
    wallTrim: makeStandard({ color: 0xc5a477, roughness: 0.38, metalness: 0.56 }),
    darkMetal: makeStandard({ color: 0x433b35, roughness: 0.38, metalness: 0.6 }),
    gateMetal: makeStandard({ color: 0x433b35, roughness: 0.38, metalness: 0.58 }),
    boothGreen: makeStandard({ color: 0x4d5d48, roughness: 0.52, metalness: 0.22 }),
    interiorFloor: makeStandard({
      color: 0xffffff,
      map: floorTileTex,
      roughness: 0.44,
      metalness: 0.05,
    }),
    corridorRunner: makeStandard({ color: 0xdfd2c0, roughness: 0.74, metalness: 0.04 }),
    loungeRug: makeStandard({ color: 0xd9cbb8, roughness: 0.9, metalness: 0.02 }),

    // Architectural Glass & Drapery Curtains
    glass: makeStandard({
      color: 0xdde7ee,
      roughness: 0.06,
      metalness: 0.14,
      transparent: true,
      opacity: 0.22,
    }),
    curtainLight: makeStandard({ color: 0xf3ece1, roughness: 0.88, metalness: 0.02 }),
    curtainDark: makeStandard({ color: 0x6f6155, roughness: 0.84, metalness: 0.03 }),

    // Corporate Furniture (Honey Oak, Warm Walnut, Cream Linen, Olive Sage, Ergonomic Charcoal)
    wood: makeStandard({ color: 0xc79e72, roughness: 0.46, metalness: 0.06 }),
    darkWood: makeStandard({ color: 0x5c3e2b, roughness: 0.44, metalness: 0.12 }),
    ashAccent: makeStandard({ color: 0xd9c5ad, roughness: 0.58, metalness: 0.04 }),
    chairFabric: makeStandard({ color: 0x2c3036, roughness: 0.7, metalness: 0.08 }),
    loungeSofa: makeStandard({ color: 0xefe7da, roughness: 0.8, metalness: 0.02 }),
    loungeChair: makeStandard({ color: 0x586b51, roughness: 0.76, metalness: 0.03 }),
    executiveLeather: makeStandard({ color: 0x25282e, roughness: 0.42, metalness: 0.18 }),

    // Screens & Foliage
    monitorBody: makeStandard({ color: 0x202329, roughness: 0.36, metalness: 0.5 }),
    screenGlow: makeStandard({
      color: 0xf3eee6,
      emissive: 0x748596,
      emissiveIntensity: 0.38,
      roughness: 0.2,
    }),
    plantPot: makeStandard({ color: 0xdfd3c3, roughness: 0.58, metalness: 0.08 }),
    foliage: makeStandard({ color: 0x4b7447, roughness: 0.78, metalness: 0.02 }),
    foliageDark: makeStandard({ color: 0x355834, roughness: 0.82, metalness: 0.02 }),
    trunk: makeStandard({ color: 0x69513c, roughness: 0.86, metalness: 0.02 }),

    // Background Skyline Buildings
    brickBuilding: makeStandard({ color: 0x4d4742, roughness: 0.7, metalness: 0.1 }),
    buildingWindow: makeStandard({
      color: 0xc2b6a6,
      emissive: 0x4a4036,
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.35,
    }),

    // Emissive / Lines / Shadows
    roadLine: makeBasic({ color: 0xf0e7d8, transparent: true, opacity: 0.82 }),
    parkingLine: makeBasic({ color: 0xc2a378, transparent: true, opacity: 0.8 }),
    lampGlow: makeBasic({ color: 0xfff5e4 }),
    ceilingLight: makeBasic({ color: 0xfff4e0 }),
    shadowBlob: makeBasic({
      color: 0x2a231c,
      transparent: true,
      opacity: quality.shadows ? 0.16 : 0.26,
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
