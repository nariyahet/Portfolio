import * as THREE from "three";

/**
 * Isolated Warm Ivory / Honey Oak / Beige Travertine / Champagne Bronze material set
 * scoped strictly to Floor 05 Main Portfolio Office & standalone /office so Floor 01
 * Grand Reception, HQ Exterior, Elevator, and Unified Floors remain untouched.
 */
export function createWarmOfficeMaterials(track, furniture) {
  const createTravertineTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#eee3d4";
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#e6d8c6";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);

    ctx.strokeStyle = "rgba(182, 162, 138, 0.26)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 32);
    ctx.quadraticCurveTo(68, 48, 118, 26);
    ctx.moveTo(140, 166);
    ctx.quadraticCurveTo(192, 152, 244, 182);
    ctx.stroke();

    ctx.strokeStyle = "#d3c3ad";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 0, 128, 128);
    ctx.strokeRect(128, 0, 128, 128);
    ctx.strokeRect(0, 128, 128, 128);
    ctx.strokeRect(128, 128, 128, 128);

    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 10);
    tex.needsUpdate = true;
    return tex;
  };

  const makeStd = (opts) => track(new THREE.MeshStandardMaterial(opts));
  const travertineTex = createTravertineTexture();

  return {
    floorTile: makeStd({
      color: 0xffffff,
      map: travertineTex,
      roughness: 0.42,
      metalness: 0.04,
    }),
    ivoryWall: makeStd({ color: 0xf2eae0, roughness: 0.72, metalness: 0.03 }),
    creamCeiling: makeStd({ color: 0xf6f0e7, roughness: 0.78, metalness: 0.02 }),
    stoneSill: makeStd({ color: 0xe6dac9, roughness: 0.52, metalness: 0.06 }),
    walkwayCarpet: makeStd({ color: 0xe3d6c4, roughness: 0.86, metalness: 0.02 }),
    wovenRug: furniture.makeFabricMat(0xded1be, 0xcabaa3, 0.9),
    honeyOak: furniture.makeWoodMat(0xc8a074, 0xa87e52, 0.42),
    darkOak: furniture.makeWoodMat(0x9b7146, 0x77532f, 0.46),
    walnut: furniture.makeWoodMat(0x5d3e2a, 0x3f2718, 0.4),
    bronzeFrame: furniture.makeMetalMat(0x463c34, 0.42, 0.56),
    champagneGold: furniture.makeMetalMat(0xc5a477, 0.3, 0.82),
    sageGreen: furniture.makeFabricMat(0x566b50, 0x43543d, 0.8),
    creamBoucle: furniture.makeFabricMat(0xf0e8dc, 0xdfd3c0, 0.84),
    taupeLinen: furniture.makeFabricMat(0xd5c5af, 0xc0ae95, 0.84),
    travertineTop: furniture.makeMarbleMat(0xede3d4, 0xd4c3ab, 0.26),
    charcoalMesh: furniture.makeMetalMat(0x282b31, 0.46, 0.4),
    monitorBody: makeStd({ color: 0x202329, roughness: 0.36, metalness: 0.5 }),
    screenGlow: makeStd({
      color: 0xf3eee6,
      emissive: 0x748596,
      emissiveIntensity: 0.38,
      roughness: 0.2,
    }),
    ceramicPot: makeStd({ color: 0xe3d7c6, roughness: 0.58, metalness: 0.06 }),
    foliage: makeStd({ color: 0x4b7447, roughness: 0.78, metalness: 0.02 }),
    foliageDark: makeStd({ color: 0x355834, roughness: 0.82, metalness: 0.02 }),
    trunk: makeStd({ color: 0x69513c, roughness: 0.86, metalness: 0.02 }),
    curtainLight: makeStd({ color: 0xf4ede2, roughness: 0.88, metalness: 0.02 }),
    warmLightStrip: track(
      new THREE.MeshBasicMaterial({ color: 0xfff5e4 }),
    ),
    warmCove: makeStd({
      color: 0xfff3de,
      emissive: 0xffd599,
      emissiveIntensity: 0.95,
      roughness: 0.36,
    }),
    glass: makeStd({
      color: 0xe3ecf2,
      roughness: 0.06,
      metalness: 0.14,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  };
}
