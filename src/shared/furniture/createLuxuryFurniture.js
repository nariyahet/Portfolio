import * as THREE from "three";

function shiftHex(hex, dr, dg, db) {
  const c = new THREE.Color(hex);
  c.r = Math.max(0, Math.min(1, c.r + dr));
  c.g = Math.max(0, Math.min(1, c.g + dg));
  c.b = Math.max(0, Math.min(1, c.b + db));
  return `#${c.getHexString()}`;
}

function toCssHex(val) {
  if (typeof val === "string") return val;
  return `#${new THREE.Color(val).getHexString()}`;
}

function makeRoundedRectShape(width, depth, radius) {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.max(0.005, Math.min(radius, hw * 0.85, hd * 0.85));
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

/**
 * Shared Extruded Rounded Slab / Cushion centered at origin (flat on XZ plane).
 */
export function createRoundedSlabGeometry(
  width,
  depth,
  thickness,
  cornerRadius = 0.08,
  bevelSize = 0.024,
  curveSegments = 5,
  bevelSegments = 2,
) {
  const b = Math.min(bevelSize, thickness * 0.36, width * 0.14, depth * 0.14);
  const w = Math.max(0.02, width - b * 2);
  const d = Math.max(0.02, depth - b * 2);
  const extrudeDepth = Math.max(0.006, thickness - b * 2);
  const shape = makeRoundedRectShape(w, d, Math.max(0.006, cornerRadius - b));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: b > 0.001,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments,
    curveSegments,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Pinched Accent Pillow with puffed crown and pinched center seam.
 */
export function createPinchedPillowGeometry(width = 0.42, height = 0.38, thickness = 0.14, segs = 10) {
  const geo = new THREE.BoxGeometry(width, height, thickness, segs, segs, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i) / (width * 0.5);
    const ny = pos.getY(i) / (height * 0.5);
    const nz = pos.getZ(i) / (thickness * 0.5);
    const r2 = nx * nx + ny * ny;
    const bulge = Math.max(0.18, 1.0 - r2 * 0.42);
    const cornerPinchX = 1.0 + 0.08 * Math.abs(nx * ny);
    const cornerPinchY = 1.0 + 0.06 * Math.abs(nx * ny);
    const pinchDimple = 1.0 - 0.14 * Math.exp(-r2 * 5.0);
    pos.setXYZ(
      i,
      pos.getX(i) * cornerPinchX,
      pos.getY(i) * cornerPinchY,
      nz * (thickness * 0.5) * bulge * pinchDimple,
    );
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth Curved Barrel Tub Backrest / Wrap Shell.
 */
export function createBarrelBackGeometry(
  innerR,
  outerR,
  height,
  thetaStart,
  thetaLength,
  curveSegments = 16,
  bevelSize = 0.022,
) {
  const midStart = thetaStart;
  const midEnd = thetaStart + thetaLength;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, midStart, midEnd, false);
  const capAngle = (midEnd - midStart) * 0.02;
  const midR = (innerR + outerR) * 0.5;
  shape.quadraticCurveTo(
    Math.cos(midEnd + capAngle) * midR,
    Math.sin(midEnd + capAngle) * midR,
    Math.cos(midEnd) * innerR,
    Math.sin(midEnd) * innerR,
  );
  shape.absarc(0, 0, innerR, midEnd, midStart, true);
  shape.quadraticCurveTo(
    Math.cos(midStart - capAngle) * midR,
    Math.sin(midStart - capAngle) * midR,
    Math.cos(midStart) * outerR,
    Math.sin(midStart) * outerR,
  );

  const b = Math.min(bevelSize, (outerR - innerR) * 0.3, height * 0.2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, height - b * 2),
    bevelEnabled: b > 0.001,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const cy = (geo.boundingBox.min.y + geo.boundingBox.max.y) * 0.5;
    geo.translate(0, -cy, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved Wedge / Curved Sectional Module extruded symmetrically on XZ.
 */
export function createCurvedSofaArcGeometry(
  innerR,
  outerR,
  height,
  thetaStart,
  thetaLength,
  curveSegments = 18,
  bevelSize = 0.024,
) {
  return createBarrelBackGeometry(
    innerR,
    outerR,
    height,
    thetaStart,
    thetaLength,
    curveSegments,
    bevelSize,
  );
}

function createWovenTextures(track, baseColor, weaveColor) {
  if (typeof document === "undefined") return { map: null, bumpMap: null };
  const baseHex = toCssHex(baseColor);
  const weaveHex = weaveColor ? toCssHex(weaveColor) : shiftHex(baseHex, -0.05, -0.05, -0.05);

  const dCanvas = document.createElement("canvas");
  dCanvas.width = 128;
  dCanvas.height = 128;
  const dCtx = dCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = 128;
  bCanvas.height = 128;
  const bCtx = bCanvas.getContext("2d");

  if (!dCtx || !bCtx) return { map: null, bumpMap: null };
  dCtx.fillStyle = baseHex;
  dCtx.fillRect(0, 0, 128, 128);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 4) {
    dCtx.fillStyle = y % 8 === 0 ? weaveHex : shiftHex(baseHex, 0.03, 0.03, 0.02);
    dCtx.globalAlpha = 0.35;
    dCtx.fillRect(0, y, 128, 2);
    bCtx.fillStyle = y % 8 === 0 ? "#6c6c6c" : "#969696";
    bCtx.fillRect(0, y, 128, 2);
  }
  for (let x = 0; x < 128; x += 4) {
    dCtx.fillStyle = x % 8 === 0 ? shiftHex(baseHex, -0.03, -0.03, -0.03) : shiftHex(baseHex, 0.025, 0.02, 0.02);
    dCtx.globalAlpha = 0.25;
    dCtx.fillRect(x, 0, 2, 128);
    bCtx.fillStyle = x % 8 === 0 ? "#727272" : "#8f8f8f";
    bCtx.fillRect(x, 0, 2, 128);
  }
  dCtx.globalAlpha = 1;
  for (let i = 0; i < 220; i += 1) {
    const px = (i * 37) % 128;
    const py = (i * 71) % 128;
    dCtx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
    dCtx.fillRect(px, py, 2, 2);
  }

  const map = track(new THREE.CanvasTexture(dCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 4);
  map.needsUpdate = true;

  const bumpMap = track(new THREE.CanvasTexture(bCanvas));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createLeatherTextures(track, baseColor) {
  if (typeof document === "undefined") return { map: null, bumpMap: null };
  const baseHex = toCssHex(baseColor);

  const dCanvas = document.createElement("canvas");
  dCanvas.width = 128;
  dCanvas.height = 128;
  const dCtx = dCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = 128;
  bCanvas.height = 128;
  const bCtx = bCanvas.getContext("2d");

  if (!dCtx || !bCtx) return { map: null, bumpMap: null };
  dCtx.fillStyle = baseHex;
  dCtx.fillRect(0, 0, 128, 128);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 128, 128);

  const subtleLight = shiftHex(baseHex, 0.03, 0.025, 0.02);
  const subtleDark = shiftHex(baseHex, -0.03, -0.025, -0.02);
  for (let i = 0; i < 360; i += 1) {
    const px = (i * 53) % 128;
    const py = (i * 89) % 128;
    dCtx.fillStyle = i % 2 === 0 ? subtleLight : subtleDark;
    dCtx.globalAlpha = 0.22;
    dCtx.fillRect(px, py, 2, 2);
    bCtx.fillStyle = i % 2 === 0 ? "#8e8e8e" : "#707070";
    bCtx.fillRect(px, py, 2, 2);
  }
  dCtx.globalAlpha = 1;

  const map = track(new THREE.CanvasTexture(dCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.needsUpdate = true;

  const bumpMap = track(new THREE.CanvasTexture(bCanvas));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createWoodGrainTexture(track, baseColor, grainColor) {
  if (typeof document === "undefined") return null;
  const baseHex = toCssHex(baseColor);
  const grainHex = grainColor ? toCssHex(grainColor) : shiftHex(baseHex, -0.08, -0.06, -0.04);

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 128);

  for (let y = 0; y < 128; y += 3) {
    ctx.strokeStyle = y % 6 === 0 ? grainHex : shiftHex(baseHex, 0.03, 0.02, 0.015);
    ctx.globalAlpha = y % 9 === 0 ? 0.34 : 0.18;
    ctx.lineWidth = y % 12 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(y * 0.15) * 3, 170, y - Math.cos(y * 0.12) * 3, 256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const map = track(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.needsUpdate = true;
  return map;
}

function createMarbleTexture(track, baseColor = 0xe9ded0, veinColor = 0xcbb79e) {
  if (typeof document === "undefined") return null;
  const baseHex = toCssHex(baseColor);
  const veinHex = toCssHex(veinColor);

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 150);
  g.addColorStop(0, shiftHex(baseHex, 0.02, 0.015, 0.01));
  g.addColorStop(1, shiftHex(baseHex, -0.02, -0.02, -0.02));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = veinHex;
  for (let v = 0; v < 5; v += 1) {
    ctx.globalAlpha = 0.22 - v * 0.025;
    ctx.lineWidth = 1.6 - v * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, 32 + v * 46);
    ctx.bezierCurveTo(75, 18 + v * 52, 165, 68 + v * 36, 256, 24 + v * 48);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const map = track(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return map;
}

function createQuiltedCreamTextures(track, baseColor = 0xf1e8da) {
  if (typeof document === "undefined") return { map: null, bumpMap: null };
  const baseHex = toCssHex(baseColor);

  const dCanvas = document.createElement("canvas");
  dCanvas.width = 128;
  dCanvas.height = 128;
  const dCtx = dCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = 128;
  bCanvas.height = 128;
  const bCtx = bCanvas.getContext("2d");

  if (!dCtx || !bCtx) return { map: null, bumpMap: null };

  dCtx.fillStyle = baseHex;
  dCtx.fillRect(0, 0, 128, 128);
  bCtx.fillStyle = "#b0b0b0";
  bCtx.fillRect(0, 0, 128, 128);

  const step = 32;
  dCtx.strokeStyle = "rgba(135, 114, 92, 0.24)";
  dCtx.lineWidth = 1.6;
  bCtx.strokeStyle = "#484848";
  bCtx.lineWidth = 2.4;

  for (let offset = -128; offset <= 256; offset += step) {
    dCtx.beginPath();
    dCtx.moveTo(offset, 0);
    dCtx.lineTo(offset + 128, 128);
    dCtx.stroke();
    dCtx.beginPath();
    dCtx.moveTo(offset + 128, 0);
    dCtx.lineTo(offset, 128);
    dCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(offset, 0);
    bCtx.lineTo(offset + 128, 128);
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(offset + 128, 0);
    bCtx.lineTo(offset, 128);
    bCtx.stroke();
  }

  for (let y = 0; y <= 128; y += step) {
    for (let x = 0; x <= 128; x += step) {
      dCtx.fillStyle = "rgba(122, 98, 76, 0.34)";
      dCtx.beginPath();
      dCtx.arc(x, y, 2.2, 0, Math.PI * 2);
      dCtx.fill();

      bCtx.fillStyle = "#262626";
      bCtx.beginPath();
      bCtx.arc(x, y, 3.0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = track(new THREE.CanvasTexture(dCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.needsUpdate = true;

  const bumpMap = track(new THREE.CanvasTexture(bCanvas));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createContactShadowTexture(track) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  g.addColorStop(0, "rgba(28, 20, 14, 0.34)");
  g.addColorStop(0.58, "rgba(28, 20, 14, 0.14)");
  g.addColorStop(1, "rgba(28, 20, 14, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared Procedural Luxury Furniture Factory (HQ + Office).
 * Reuses cached geometries & materials to deliver sculpted curved silhouettes,
 * natural fabric/leather/walnut/marble textures, contact shadows, and Intel UHD 630 speed.
 */
export function createLuxuryFurnitureFactory(quality, trackResource = (r) => r) {
  const shadows = Boolean(quality?.shadows);
  const useTextures = quality?.tier !== "low";
  const curveSeg = quality?.tier === "low" ? 4 : 6;
  const bevelSeg = quality?.tier === "low" ? 2 : 3;
  const arcSeg = quality?.tier === "low" ? 12 : 18;
  const cylSeg = quality?.tier === "low" ? 8 : 12;

  const track = (res) => (trackResource ? trackResource(res) : res);
  const geoCache = new Map();
  const cachedGeo = (key, builder) => {
    if (!geoCache.has(key)) {
      geoCache.set(key, track(builder()));
    }
    return geoCache.get(key);
  };

  const contactTex = createContactShadowTexture(track);
  const contactShadowGeo = cachedGeo("contactPlane", () => new THREE.PlaneGeometry(1, 1));
  const contactShadowMat = contactTex
    ? track(
        new THREE.MeshBasicMaterial({
          map: contactTex,
          transparent: true,
          depthWrite: false,
        }),
      )
    : null;

  const addShadowDecal = (parent, w, d, y = 0.004) => {
    if (!contactShadowMat) return;
    const decal = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    decal.rotation.x = -Math.PI / 2;
    decal.scale.set(w, d, 1);
    decal.position.y = y;
    parent.add(decal);
  };

  const makeFabricMat = (color, weaveColor = null, roughness = 0.86) => {
    const tex = useTextures ? createWovenTextures(track, color, weaveColor) : {};
    return track(
      new THREE.MeshStandardMaterial({
        color: tex.map ? 0xffffff : color,
        ...(tex.map ? { map: tex.map } : {}),
        ...(tex.bumpMap ? { bumpMap: tex.bumpMap, bumpScale: 0.012 } : {}),
        roughness,
        metalness: 0.01,
      }),
    );
  };

  const makeLeatherMat = (color, roughness = 0.42) => {
    const tex = useTextures ? createLeatherTextures(track, color) : {};
    return track(
      new THREE.MeshStandardMaterial({
        color: tex.map ? 0xffffff : color,
        ...(tex.map ? { map: tex.map } : {}),
        ...(tex.bumpMap ? { bumpMap: tex.bumpMap, bumpScale: 0.008 } : {}),
        roughness,
        metalness: 0.07,
      }),
    );
  };

  const makeWoodMat = (color, grainColor = null, roughness = 0.36) => {
    const map = useTextures ? createWoodGrainTexture(track, color, grainColor) : null;
    return track(
      new THREE.MeshStandardMaterial({
        color: map ? 0xffffff : color,
        ...(map ? { map } : {}),
        roughness,
        metalness: 0.06,
      }),
    );
  };

  const makeMarbleMat = (color = 0xe9ded0, veinColor = 0xcbb79e, roughness = 0.25) => {
    const map = useTextures ? createMarbleTexture(track, color, veinColor) : null;
    return track(
      new THREE.MeshStandardMaterial({
        color: map ? 0xffffff : color,
        ...(map ? { map } : {}),
        roughness,
        metalness: 0.05,
      }),
    );
  };

  const makeMetalMat = (color = 0xc5a477, roughness = 0.28, metalness = 0.84) =>
    track(
      new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
      }),
    );

  const makeQuiltedFabricMat = (color = 0xf1e8da, roughness = 0.78) => {
    const tex = useTextures ? createQuiltedCreamTextures(track, color) : {};
    return track(
      new THREE.MeshStandardMaterial({
        color: tex.map ? 0xffffff : color,
        ...(tex.map ? { map: tex.map } : {}),
        ...(tex.bumpMap ? { bumpMap: tex.bumpMap, bumpScale: 0.02 } : {}),
        roughness,
        metalness: 0.01,
      }),
    );
  };

  // Shared materials cached per factory for Reference Image 7 Sofa & Reference Image 8 Chairs
  let sharedExecChairMats = null;
  const getSharedExecChairMats = () => {
    if (!sharedExecChairMats) {
      sharedExecChairMats = {
        creamLeather: makeLeatherMat(0xf0e7d7, 0.38),
        walnutShell: makeWoodMat(0x432b1c, 0x26170e, 0.34),
        polishedChrome: makeMetalMat(0xe5eaf0, 0.16, 0.92),
        casterDark: makeMetalMat(0x1f2228, 0.55, 0.25),
      };
    }
    return sharedExecChairMats;
  };

  let sharedExecSofaMats = null;
  const getSharedExecSofaMats = () => {
    if (!sharedExecSofaMats) {
      sharedExecSofaMats = {
        creamUpholstery: makeFabricMat(0xf1e8da, 0xe2d4be, 0.82),
        tuftedCream: makeQuiltedFabricMat(0xf1e8da, 0.78),
        chocolateWood: makeWoodMat(0x362219, 0x20130d, 0.34),
        chocolateBand: makeLeatherMat(0x2a1b14, 0.54),
        pipingDark: makeLeatherMat(0x412c22, 0.52),
        champagneFoot: makeMetalMat(0xc8aa7b, 0.26, 0.86),
      };
    }
    return sharedExecSofaMats;
  };

  // ========================
  // 1. HIGH-BACK CONTOURED EXECUTIVE & OFFICE CHAIR (5-Star Base + Casters + Lumbar)
  // ========================
  const buildExecutiveChair = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    scale = 1.0,
    outerMat,
    cushionMat = null,
    metalMat,
    wheelMat = null,
    highBack = true,
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    group.scale.setScalar(scale);

    const innerMat = cushionMat || outerMat;
    const finalWheelMat = wheelMat || makeMetalMat(0x23252a, 0.55, 0.25);

    addShadowDecal(group, 0.86, 0.86);

    // 5-Star Radial Base + Twin-Wheel Casters
    const hubGeo = cachedGeo(`chairHub-${cylSeg}`, () => new THREE.CylinderGeometry(0.055, 0.06, 0.055, cylSeg));
    const hub = new THREE.Mesh(hubGeo, metalMat);
    hub.position.y = 0.075;
    group.add(hub);

    const legGeo = cachedGeo("chairStarLeg", () => createRoundedSlabGeometry(0.32, 0.045, 0.028, 0.02, 0.008, 3, 1));
    const casterGeo = cachedGeo("chairCaster", () => new THREE.CylinderGeometry(0.025, 0.025, 0.036, 8));
    casterGeo.rotateZ(Math.PI / 2);

    for (let i = 0; i < 5; i += 1) {
      const ang = (i * Math.PI * 2) / 5;
      const spoke = new THREE.Mesh(legGeo, metalMat);
      spoke.position.set(Math.sin(ang) * 0.16, 0.062, Math.cos(ang) * 0.16);
      spoke.rotation.y = ang + Math.PI / 2;
      spoke.rotation.z = -0.06;

      const caster = new THREE.Mesh(casterGeo, finalWheelMat);
      caster.position.set(Math.sin(ang) * 0.295, 0.026, Math.cos(ang) * 0.295);
      caster.rotation.y = ang;
      group.add(spoke, caster);
    }

    // Pneumatic Column & Tilted Tilt-Plate
    const stemGeo = cachedGeo(`chairStem-${cylSeg}`, () => new THREE.CylinderGeometry(0.028, 0.034, 0.27, cylSeg));
    const stem = new THREE.Mesh(stemGeo, metalMat);
    stem.position.y = 0.225;
    group.add(stem);

    // Sculpted Seat Shell + Padded Rounded Seat Cushion
    const shellGeo = cachedGeo("execSeatShell", () => createRoundedSlabGeometry(0.66, 0.6, 0.08, 0.13, 0.022, curveSeg, bevelSeg));
    const shell = new THREE.Mesh(shellGeo, outerMat);
    shell.position.set(0, 0.375, 0.02);
    shell.castShadow = Boolean(shadows && castShadow);

    const seatPadGeo = cachedGeo("execSeatPad", () => createRoundedSlabGeometry(0.61, 0.54, 0.085, 0.12, 0.028, curveSeg, bevelSeg));
    const seatPad = new THREE.Mesh(seatPadGeo, innerMat);
    seatPad.position.set(0, 0.422, 0.032);
    seatPad.castShadow = Boolean(shadows && castShadow);
    group.add(shell, seatPad);

    // Gently Reclined Contoured Backrest Shell + Ribbed Lumbar Cushion + Headrest Pillow
    const backTilt = -0.11;
    const backGroup = new THREE.Group();
    backGroup.position.set(0, 0.42, -0.25);
    backGroup.rotation.x = backTilt;
    group.add(backGroup);

    const backHeight = highBack ? 0.78 : 0.56;
    const backShellGeo = cachedGeo(
      `execBackShell-${highBack}`,
      () => createRoundedSlabGeometry(0.6, 0.08, backHeight, 0.036, 0.022, curveSeg, bevelSeg),
    );
    const backShell = new THREE.Mesh(backShellGeo, outerMat);
    backShell.position.set(0, backHeight * 0.5 + 0.03, -0.022);
    backShell.castShadow = Boolean(shadows && castShadow);

    const backPadGeo = cachedGeo(
      `execBackPad-${highBack}`,
      () => createRoundedSlabGeometry(0.52, 0.07, backHeight - 0.1, 0.032, 0.022, curveSeg, bevelSeg),
    );
    const backPad = new THREE.Mesh(backPadGeo, innerMat);
    backPad.position.set(0, backHeight * 0.5 + 0.03, 0.024);

    // Ergonomic Lumbar Curve Bolster
    const lumbarGeo = cachedGeo("execLumbar", () => createRoundedSlabGeometry(0.46, 0.07, 0.16, 0.03, 0.02, 4, 2));
    const lumbar = new THREE.Mesh(lumbarGeo, innerMat);
    lumbar.position.set(0, 0.22, 0.048);
    backGroup.add(backShell, backPad, lumbar);

    if (highBack) {
      const headGeo = cachedGeo("execHeadrest", () => createRoundedSlabGeometry(0.42, 0.085, 0.18, 0.036, 0.024, curveSeg, bevelSeg));
      const headPad = new THREE.Mesh(headGeo, innerMat);
      headPad.position.set(0, backHeight + 0.06, 0.022);

      const trimGeo = cachedGeo("execHeadTrim", () => createRoundedSlabGeometry(0.44, 0.055, 0.15, 0.025, 0.014, 4, 1));
      const headTrim = new THREE.Mesh(trimGeo, metalMat);
      headTrim.position.set(0, backHeight + 0.055, -0.026);
      backGroup.add(headPad, headTrim);
    }

    // Swept Cast-Metal Armrest Struts + Padded Leather/Upholstered Arm Pads
    const strutGeo = cachedGeo("armStrut", () => new THREE.CylinderGeometry(0.018, 0.022, 0.2, 8));
    const armPadGeo = cachedGeo("armPad", () => createRoundedSlabGeometry(0.085, 0.36, 0.048, 0.036, 0.014, 4, 2));
    [-1, 1].forEach((side) => {
      const strut = new THREE.Mesh(strutGeo, metalMat);
      strut.position.set(side * 0.32, 0.485, 0.01);
      strut.rotation.z = side * -0.14;

      const pad = new THREE.Mesh(armPadGeo, outerMat);
      pad.position.set(side * 0.338, 0.59, 0.03);
      pad.castShadow = Boolean(shadows && castShadow);
      group.add(strut, pad);
    });

    if (parent) parent.add(group);
    return { group, primaryMesh: seatPad, backMesh: backPad };
  };

  // ========================
  // 2. SCULPTED CURVED BARREL VISITOR / DINING ARMCHAIR
  // ========================
  const buildVisitorArmchair = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    scale = 1.0,
    upholsteryMat,
    accentMat = null,
    frameMat,
    backDirection = "back", // "back" means solid wrap on -Z opening to +Z; "front" opens -Z
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    group.scale.setScalar(scale);

    addShadowDecal(group, 0.82, 0.82);

    // Slender Tapered 4-Leg Champagne-Gold / Titanium Frame with Perimeter Stretcher Ring
    const legGeo = cachedGeo("visLeg", () => new THREE.CylinderGeometry(0.016, 0.011, 0.36, 8));
    const ringGeo = cachedGeo("visFrameRing", () => new THREE.TorusGeometry(0.24, 0.012, 6, 16));
    const corners = [
      [-0.22, -0.2],
      [0.22, -0.2],
      [-0.24, 0.2],
      [0.24, 0.2],
    ];
    corners.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(lx, 0.18, lz);
      leg.rotation.z = lx > 0 ? -0.06 : 0.06;
      leg.rotation.x = lz > 0 ? 0.06 : -0.06;
      group.add(leg);
    });
    const underRing = new THREE.Mesh(ringGeo, frameMat);
    underRing.rotation.x = Math.PI / 2;
    underRing.position.y = 0.31;
    group.add(underRing);

    // Sculpted Upholstered Round Seat Cushion + Soft Piping Base
    const basePlinthGeo = cachedGeo("visPlinth", () => createRoundedSlabGeometry(0.58, 0.56, 0.06, 0.24, 0.016, curveSeg, 2));
    const seatBase = new THREE.Mesh(basePlinthGeo, accentMat || frameMat);
    seatBase.position.set(0, 0.36, 0);

    const cushionGeo = cachedGeo("visSeatCushion", () => createRoundedSlabGeometry(0.56, 0.54, 0.105, 0.22, 0.032, curveSeg, bevelSeg));
    const seat = new THREE.Mesh(cushionGeo, upholsteryMat);
    seat.position.set(0, 0.425, 0.01);
    seat.castShadow = Boolean(shadows && castShadow);
    group.add(seatBase, seat);

    // Continuous Horseshoe Barrel Backrest Wrapping Around Seat
    const barrelGeo = cachedGeo(
      `visBarrel-${arcSeg}`,
      () => createBarrelBackGeometry(0.245, 0.345, 0.38, -Math.PI * 0.18, Math.PI * 1.36, arcSeg, 0.028),
    );
    const barrelBack = new THREE.Mesh(barrelGeo, upholsteryMat);
    barrelBack.position.set(0, 0.575, 0);
    if (backDirection === "front") {
      barrelBack.rotation.y = Math.PI;
    }
    barrelBack.castShadow = Boolean(shadows && castShadow);
    group.add(barrelBack);

    if (parent) parent.add(group);
    return { group, primaryMesh: seat, backMesh: barrelBack };
  };

  // ========================
  // 3. CURVED LUXURY BOUCLÉ SECTIONAL SOFA (Ref 4-6 Rounded Architectural Design)
  // ========================
  const buildCurvedLoungeSofa = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    scale = 1.0,
    upholsteryMat,
    baseMat,
    pillowMats = [],
    seatWidth = 2.46,
    seatDepth = 0.88,
    pillowCount = 3,
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    group.scale.setScalar(scale);

    addShadowDecal(group, seatWidth + 0.55, seatDepth + 0.45);

    // Recessed Architectural Plinth + Tapered Metallic Feet
    const plinthGeo = cachedGeo(
      `sofaPlinth-${seatWidth}-${seatDepth}`,
      () => createRoundedSlabGeometry(seatWidth - 0.08, seatDepth - 0.08, 0.08, 0.18, 0.018, curveSeg, 2),
    );
    const plinth = new THREE.Mesh(plinthGeo, baseMat);
    plinth.position.set(0, 0.065, 0);
    group.add(plinth);

    const footGeo = cachedGeo("sofaFoot", () => new THREE.CylinderGeometry(0.024, 0.015, 0.08, 8));
    [
      [-seatWidth * 0.4, -seatDepth * 0.34],
      [seatWidth * 0.4, -seatDepth * 0.34],
      [-seatWidth * 0.4, seatDepth * 0.34],
      [seatWidth * 0.4, seatDepth * 0.34],
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeo, baseMat);
      foot.position.set(fx, 0.04, fz);
      group.add(foot);
    });

    // Upholstered Curved Apron Deck
    const deckGeo = cachedGeo(
      `sofaDeck-${seatWidth}-${seatDepth}`,
      () => createRoundedSlabGeometry(seatWidth, seatDepth, 0.16, 0.24, 0.03, curveSeg, bevelSeg),
    );
    const deck = new THREE.Mesh(deckGeo, upholsteryMat);
    deck.position.set(0, 0.18, 0);
    deck.castShadow = Boolean(shadows && castShadow);
    group.add(deck);

    // 3 Individual Plump Beveled Seat Cushions (seamless alignment along curved front)
    const innerSpan = seatWidth - 0.44;
    const cushionW = innerSpan / 3 + 0.015;
    const seatGeo = cachedGeo(
      `sofaSeatSeg-${seatWidth}`,
      () => createRoundedSlabGeometry(cushionW, seatDepth - 0.14, 0.16, 0.13, 0.036, curveSeg, bevelSeg),
    );
    for (let i = 0; i < 3; i += 1) {
      const cx = (i - 1) * (innerSpan / 3);
      const cz = i === 1 ? 0.03 : 0.012;
      const segMesh = new THREE.Mesh(seatGeo, upholsteryMat);
      segMesh.position.set(cx, 0.33, cz);
      segMesh.rotation.y = (1 - i) * 0.025;
      segMesh.castShadow = Boolean(shadows && castShadow);
      group.add(segMesh);
    }

    // Continuous Swept Wrap Backrest & Flush Curved Bolster Armrests (Zero V-gaps or floating steps)
    const backSpan = seatWidth - 0.14;
    const backSegments = 5;
    const segSpan = backSpan / backSegments;
    const backSegGeo = cachedGeo(
      `sofaBackContinuous-${seatWidth}`,
      () => createRoundedSlabGeometry(segSpan + 0.14, 0.23, 0.48, 0.1, 0.034, curveSeg, bevelSeg),
    );
    for (let i = 0; i < backSegments; i += 1) {
      const t = (i / (backSegments - 1)) * 2 - 1; // -1 .. +1
      const bx = t * (backSpan * 0.46);
      const bz = -seatDepth * 0.36 + t * t * 0.065;
      const backMesh = new THREE.Mesh(backSegGeo, upholsteryMat);
      backMesh.position.set(bx, 0.505, bz);
      backMesh.rotation.y = -t * 0.16;
      backMesh.rotation.x = -0.08;
      backMesh.castShadow = Boolean(shadows && castShadow);
      group.add(backMesh);
    }

    // Soft Continuous Top Lumbar Crest Bolster bridging backrest + corners
    const crestGeo = cachedGeo(
      `sofaBackCrest-${seatWidth}`,
      () => createRoundedSlabGeometry(backSpan + 0.02, 0.17, 0.15, 0.08, 0.028, curveSeg, bevelSeg),
    );
    const crestMesh = new THREE.Mesh(crestGeo, upholsteryMat);
    crestMesh.position.set(0, 0.68, -seatDepth * 0.34);
    crestMesh.castShadow = Boolean(shadows && castShadow);
    group.add(crestMesh);

    const armGeo = cachedGeo(
      `sofaArm-${seatDepth}`,
      () => createRoundedSlabGeometry(0.24, seatDepth - 0.04, 0.42, 0.11, 0.036, curveSeg, bevelSeg),
    );
    [-1, 1].forEach((side) => {
      const arm = new THREE.Mesh(armGeo, upholsteryMat);
      arm.position.set(side * (seatWidth * 0.5 - 0.11), 0.44, -0.01);
      arm.rotation.z = side * -0.03;
      arm.castShadow = Boolean(shadows && castShadow);
      group.add(arm);
    });

    // Plump Pinched Throw Pillows nested cleanly against backrest without clipping
    if (pillowCount > 0 && pillowMats.length > 0) {
      const pGeo = cachedGeo("sofaThrowPillow", () => createPinchedPillowGeometry(0.36, 0.32, 0.12, 8));
      const positions =
        pillowCount === 2
          ? [-seatWidth * 0.25, seatWidth * 0.25]
          : [-seatWidth * 0.29, 0, seatWidth * 0.29];
      positions.forEach((px, idx) => {
        const pillow = new THREE.Mesh(pGeo, pillowMats[idx % pillowMats.length]);
        pillow.scale.set(0.9, 0.86, 0.9);
        pillow.position.set(px, 0.535, -seatDepth * 0.17);
        pillow.rotation.set(-0.2, px > 0 ? -0.26 : px < 0 ? 0.26 : 0, idx % 2 === 0 ? 0.05 : -0.04);
        pillow.castShadow = Boolean(shadows && castShadow);
        group.add(pillow);
      });
    }

    if (parent) parent.add(group);
    return { group, primaryMesh: deck };
  };

  // ========================
  // 4. ROUNDED BARREL LOUNGE ARMCHAIR (Coordinated Ref 4-6 Accent Chair)
  // ========================
  const buildRoundedArmchair = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    scale = 1.0,
    upholsteryMat,
    baseMat,
    pillowMat = null,
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    group.scale.setScalar(scale);

    addShadowDecal(group, 1.08, 1.08);

    const plinthGeo = cachedGeo("loungeChairPlinth", () => createRoundedSlabGeometry(0.74, 0.72, 0.08, 0.34, 0.018, curveSeg, 2));
    const plinth = new THREE.Mesh(plinthGeo, baseMat);
    plinth.position.y = 0.07;

    const footGeo = cachedGeo("sofaFoot", () => new THREE.CylinderGeometry(0.024, 0.015, 0.08, 8));
    [
      [-0.24, -0.22],
      [0.24, -0.22],
      [-0.24, 0.22],
      [0.24, 0.22],
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeo, baseMat);
      foot.position.set(fx, 0.04, fz);
      group.add(foot);
    });

    const baseDeckGeo = cachedGeo("loungeChairDeck", () => createRoundedSlabGeometry(0.84, 0.82, 0.17, 0.38, 0.032, curveSeg, bevelSeg));
    const baseDeck = new THREE.Mesh(baseDeckGeo, upholsteryMat);
    baseDeck.position.y = 0.19;
    baseDeck.castShadow = Boolean(shadows && castShadow);

    const cushionGeo = cachedGeo("loungeChairCushion", () => createRoundedSlabGeometry(0.68, 0.68, 0.15, 0.3, 0.036, curveSeg, bevelSeg));
    const cushion = new THREE.Mesh(cushionGeo, upholsteryMat);
    cushion.position.set(0, 0.34, 0.04);
    cushion.castShadow = Boolean(shadows && castShadow);

    const barrelGeo = cachedGeo(
      `loungeBarrel-${arcSeg}`,
      () => createBarrelBackGeometry(0.32, 0.45, 0.45, -Math.PI * 0.16, Math.PI * 1.32, arcSeg, 0.032),
    );
    const barrel = new THREE.Mesh(barrelGeo, upholsteryMat);
    barrel.position.set(0, 0.48, 0);
    barrel.castShadow = Boolean(shadows && castShadow);
    group.add(plinth, baseDeck, cushion, barrel);

    if (pillowMat) {
      const pGeo = cachedGeo("sofaThrowPillow", () => createPinchedPillowGeometry(0.4, 0.36, 0.13, 8));
      const pillow = new THREE.Mesh(pGeo, pillowMat);
      pillow.scale.set(0.66, 0.66, 0.7);
      pillow.position.set(0, 0.47, -0.095);
      pillow.rotation.set(-0.2, 0.08, 0.04);
      group.add(pillow);
    }

    if (parent) parent.add(group);
    return { group, primaryMesh: baseDeck };
  };

  // ========================
  // 5. WATERFALL BEVELED LUXURY EXECUTIVE DESK (Honed Marble + Fluted Walnut + Gold)
  // ========================
  const buildExecutiveDesk = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    width = 3.9,
    depth = 1.3,
    topMat,
    woodMat,
    trimMat,
    chairFacingSide = "back", // "back": open cavity on -Z, decorative front apron on +Z
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    addShadowDecal(group, width + 0.35, depth + 0.35);

    const topGeo = cachedGeo(
      `execTop-${width}-${depth}`,
      () => createRoundedSlabGeometry(width, depth, 0.09, 0.16, 0.022, curveSeg, bevelSeg),
    );
    const trimGeo = cachedGeo(
      `execTrim-${width}-${depth}`,
      () => createRoundedSlabGeometry(width - 0.04, depth - 0.04, 0.045, 0.15, 0.012, curveSeg, 1),
    );

    const topSlab = new THREE.Mesh(topGeo, topMat);
    topSlab.position.y = 0.725;
    topSlab.castShadow = Boolean(shadows && castShadow);
    topSlab.receiveShadow = shadows;

    const goldReveal = new THREE.Mesh(trimGeo, trimMat);
    goldReveal.position.y = 0.672;
    group.add(topSlab, goldReveal);

    // Sculpted Rounded Side Pedestals + Recessed Gold Drawer Pulls
    const pedW = Math.min(0.92, width * 0.24);
    const pedGeo = cachedGeo(
      `execPed-${width}-${depth}`,
      () => createRoundedSlabGeometry(pedW, depth - 0.16, 0.64, 0.14, 0.02, curveSeg, 2),
    );
    const pedX = width * 0.5 - pedW * 0.5 - 0.12;
    const pedFootGeo = cachedGeo(
      `execPedFoot-${width}-${depth}`,
      () => createRoundedSlabGeometry(pedW - 0.08, depth - 0.24, 0.05, 0.12, 0.012, curveSeg, 1),
    );

    [-1, 1].forEach((side) => {
      const ped = new THREE.Mesh(pedGeo, woodMat);
      ped.position.set(side * pedX, 0.34, 0);
      ped.castShadow = Boolean(shadows && castShadow);

      const pedBase = new THREE.Mesh(pedFootGeo, trimMat);
      pedBase.position.set(side * pedX, 0.025, 0);
      group.add(ped, pedBase);
    });

    // Fluted Front Modesty Panel facing visitor + Dual Champagne Inlay Reveals
    const zSign = chairFacingSide === "back" ? 1 : -1;
    const modW = width - pedW * 2 - 0.14;
    const modGeo = cachedGeo(
      `execMod-${width}`,
      () => createRoundedSlabGeometry(modW, 0.12, 0.56, 0.05, 0.014, 3, 1),
    );
    const mod = new THREE.Mesh(modGeo, woodMat);
    mod.position.set(0, 0.35, zSign * (depth * 0.5 - 0.14));
    mod.castShadow = Boolean(shadows && castShadow);
    group.add(mod);

    const railGeo = cachedGeo(
      `execRail-${width}`,
      () => createRoundedSlabGeometry(width - 0.34, 0.04, 0.032, 0.02, 0.008, 3, 1),
    );
    [0.52, 0.22].forEach((ry) => {
      const rail = new THREE.Mesh(railGeo, trimMat);
      rail.position.set(0, ry, zSign * (depth * 0.5 - 0.08));
      group.add(rail);
    });

    // Vertical Architectural Fluted Rib Strips on Front Modesty Panel
    const slatGeo = cachedGeo("execFrontFlute", () => new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6));
    const fluteCount = Math.max(4, Math.floor((modW - 0.24) / 0.18));
    for (let i = 0; i < fluteCount; i += 1) {
      const fx = -modW * 0.5 + 0.16 + i * ((modW - 0.32) / Math.max(1, fluteCount - 1));
      const slat = new THREE.Mesh(slatGeo, woodMat);
      slat.position.set(fx, 0.35, zSign * (depth * 0.5 - 0.075));
      group.add(slat);
    }

    if (parent) parent.add(group);
    return { group, topMesh: topSlab, frontMesh: mod };
  };

  // ========================
  // 6. LUXURY HONED MARBLE & BRASS COFFEE / SIDE TABLES
  // ========================
  const buildLuxuryCoffeeTable = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    width = 1.48,
    depth = 0.86,
    height = 0.38,
    topMat,
    baseMat,
    woodMat = null,
    round = false,
    withDecor = true,
    accentMat = null,
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    addShadowDecal(group, width + 0.32, depth + 0.32);

    const radius = round ? Math.min(width, depth) * 0.49 : Math.min(width, depth) * 0.32;
    const topGeo = cachedGeo(
      `tableTop-${width}-${depth}-${round}`,
      () => createRoundedSlabGeometry(width, depth, 0.055, radius, 0.016, curveSeg, 2),
    );
    const apronGeo = cachedGeo(
      `tableApron-${width}-${depth}-${round}`,
      () => createRoundedSlabGeometry(width - 0.08, depth - 0.08, 0.032, Math.max(0.04, radius - 0.04), 0.01, curveSeg, 1),
    );

    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = height - 0.025;
    top.castShadow = Boolean(shadows && castShadow);
    top.receiveShadow = shadows;

    const apron = new THREE.Mesh(apronGeo, baseMat);
    apron.position.y = height - 0.062;
    group.add(top, apron);

    if (round || width < 1.05) {
      const pedGeo = cachedGeo(
        `roundTablePed-${height}`,
        () => new THREE.CylinderGeometry(width * 0.14, width * 0.24, height - 0.06, cylSeg),
      );
      const ped = new THREE.Mesh(pedGeo, woodMat || baseMat);
      ped.position.y = (height - 0.06) * 0.5;
      ped.castShadow = Boolean(shadows && castShadow);
      group.add(ped);
    } else {
      const legMat = woodMat || baseMat;
      const legGeo = cachedGeo(
        `pillTableLeg-${height}`,
        () => createRoundedSlabGeometry(0.18, depth * 0.48, height - 0.065, 0.08, 0.012, 4, 1),
      );
      [-width * 0.3, width * 0.3].forEach((lx) => {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(lx, (height - 0.065) * 0.5, 0);
        leg.castShadow = Boolean(shadows && castShadow);
        group.add(leg);
      });
    }

    if (withDecor) {
      const bookGeo = cachedGeo("tableBook", () => createRoundedSlabGeometry(0.32, 0.24, 0.036, 0.02, 0.008, 3, 1));
      const book = new THREE.Mesh(bookGeo, woodMat || accentMat || baseMat);
      book.position.set(-width * 0.16, height + 0.018, 0.04);
      book.rotation.y = 0.2;

      const bowlGeo = cachedGeo(`tableBowl-${cylSeg}`, () => new THREE.CylinderGeometry(0.13, 0.07, 0.085, cylSeg));
      const bowl = new THREE.Mesh(bowlGeo, accentMat || baseMat);
      bowl.position.set(width * 0.18, height + 0.042, -0.04);
      group.add(book, bowl);
    }

    if (parent) parent.add(group);
    return { group, primaryMesh: top };
  };

  // ========================
  // 7. BEVELED STUDIO WORKSTATION DESK (Clean Architectural Apron & Tapered Legs)
  // ========================
  const buildWorkstationDesk = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    width = 2.4,
    depth = 1.15,
    height = 0.76,
    topMat,
    legMat,
    trimMat = null,
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const topGeo = cachedGeo(
      `wsTop-${width}-${depth}`,
      () => createRoundedSlabGeometry(width, depth, 0.075, 0.09, 0.016, curveSeg, 2),
    );
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = height;
    top.castShadow = Boolean(shadows && castShadow);
    top.receiveShadow = shadows;
    group.add(top);

    if (trimMat) {
      const revealGeo = cachedGeo(
        `wsTrim-${width}-${depth}`,
        () => createRoundedSlabGeometry(width - 0.04, depth - 0.04, 0.028, 0.08, 0.008, curveSeg, 1),
      );
      const reveal = new THREE.Mesh(revealGeo, trimMat);
      reveal.position.y = height - 0.045;
      group.add(reveal);
    }

    const panelGeo = cachedGeo(
      `wsPanel-${depth}-${height}`,
      () => createRoundedSlabGeometry(0.11, depth - 0.14, height - 0.04, 0.045, 0.012, 3, 1),
    );
    [-width * 0.44, width * 0.44].forEach((px) => {
      const panel = new THREE.Mesh(panelGeo, legMat);
      panel.position.set(px, (height - 0.04) * 0.5, 0);
      panel.castShadow = Boolean(shadows && castShadow);
      group.add(panel);
    });

    if (parent) parent.add(group);
    return { group, primaryMesh: top };
  };

  // ========================
  // 8. GRAND ARCHITECTURAL BOARDROOM CONFERENCE TABLE
  // ========================
  const buildConferenceTable = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    width = 5.6,
    depth = 2.2,
    height = 0.74,
    cornerRadius = null,
    topMat,
    trimMat,
    pedestalMat,
    inlayMat,
    castShadow = true,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    addShadowDecal(group, width + 0.6, depth + 0.6);

    const r = cornerRadius !== null ? cornerRadius : depth * 0.46;
    const topGeo = cachedGeo(
      `confTop-${width}-${depth}-${r}`,
      () => createRoundedSlabGeometry(width, depth, 0.1, r, 0.022, curveSeg + 2, bevelSeg),
    );
    const bevelGeo = cachedGeo(
      `confTrim-${width}-${depth}-${r}`,
      () => createRoundedSlabGeometry(width - 0.06, depth - 0.06, 0.045, Math.max(0.06, r - 0.04), 0.012, curveSeg + 2, 1),
    );
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = height;
    top.castShadow = Boolean(shadows && castShadow);
    top.receiveShadow = shadows;

    const rim = new THREE.Mesh(bevelGeo, trimMat);
    rim.position.y = height - 0.055;
    group.add(top, rim);

    // Fluted Oval Pedestal Columns
    const pedGeo = cachedGeo(
      `confPed-${height}`,
      () => createRoundedSlabGeometry(0.65, 1.05, height - 0.06, 0.28, 0.018, curveSeg, 2),
    );
    const baseGeo = cachedGeo(
      `confPedBase`,
      () => createRoundedSlabGeometry(0.76, 1.16, 0.05, 0.32, 0.012, curveSeg, 1),
    );
    [-width * 0.3, width * 0.3].forEach((px) => {
      const ped = new THREE.Mesh(pedGeo, pedestalMat);
      ped.position.set(px, (height - 0.06) * 0.5, 0);
      ped.castShadow = Boolean(shadows && castShadow);
      const base = new THREE.Mesh(baseGeo, trimMat);
      base.position.set(px, 0.025, 0);
      group.add(ped, base);
    });

    // Recessed Center Illuminated Presentation / Marble Inlay Runner
    const ledGeo = cachedGeo(
      `confLed-${width}`,
      () => createRoundedSlabGeometry(width * 0.68, depth * 0.28, 0.024, 0.1, 0.008, 4, 1),
    );
    const ledBar = new THREE.Mesh(ledGeo, inlayMat);
    ledBar.position.y = height + 0.048;
    group.add(ledBar);

    if (parent) parent.add(group);
    return { group, primaryMesh: top };
  };

  // ========================
  // 9. IMAGE 7 VISIONNAIRE-STYLE LUXURY EXECUTIVE SOFA
  // (Flared Dark Chocolate Exterior + Champagne Reveal & Feet + Cream Tufted Interior + 2 Piped Cushions)
  // ========================
  const buildLuxuryExecutiveSofa = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    scale = 1.0,
    seatWidth = 2.68,
    seatDepth = 0.96,
    oneSeater = false,
    upholsteryMat = null,
    tuftedMat = null,
    woodFrameMat = null,
    bandMat = null,
    accentMat = null,
    pipingMat = null,
    castShadow = false,
    parent = null,
  }) => {
    const isSingleSeat = Boolean(oneSeater) || seatWidth <= 1.45;
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    group.scale.setScalar(scale);

    const defaults = getSharedExecSofaMats();
    const creamMat = upholsteryMat || defaults.creamUpholstery;
    const quiltMat = tuftedMat || defaults.tuftedCream;
    const woodMat = woodFrameMat || defaults.chocolateWood;
    const lowerBandMat = bandMat || defaults.chocolateBand;
    const goldMat = accentMat || defaults.champagneFoot;
    const weltMat = pipingMat || defaults.pipingDark;

    addShadowDecal(group, seatWidth + 0.48, seatDepth + 0.42);

    // 1. Dark Plinth Base + Stepped Champagne-Gold Corner Feet
    const plinthGeo = cachedGeo(
      `luxSofaPlinth-${seatWidth}-${seatDepth}`,
      () => createRoundedSlabGeometry(seatWidth - 0.14, seatDepth - 0.12, 0.085, 0.08, 0.014, curveSeg, 2),
    );
    const plinth = new THREE.Mesh(plinthGeo, lowerBandMat);
    plinth.position.set(0, 0.045, 0.01);
    group.add(plinth);

    const cornerFootGeo = cachedGeo(
      "luxSofaCornerFoot",
      () => createRoundedSlabGeometry(0.11, 0.11, 0.095, 0.025, 0.01, 3, 1),
    );
    [
      [-seatWidth * 0.5 + 0.09, seatDepth * 0.5 - 0.09],
      [seatWidth * 0.5 - 0.09, seatDepth * 0.5 - 0.09],
      [-seatWidth * 0.5 + 0.09, -seatDepth * 0.5 + 0.09],
      [seatWidth * 0.5 - 0.09, -seatDepth * 0.5 + 0.09],
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(cornerFootGeo, goldMat);
      foot.position.set(fx, 0.048, fz);
      group.add(foot);
    });

    // 2. Lower Textured Dark-Chocolate Wrap Waist + Champagne-Gold Trim Divider
    const lowerBackGeo = cachedGeo(
      `luxSofaLowerBack-${seatWidth}`,
      () => createRoundedSlabGeometry(seatWidth - 0.04, 0.14, 0.3, 0.04, 0.012, 3, 1),
    );
    const lowerBack = new THREE.Mesh(lowerBackGeo, lowerBandMat);
    lowerBack.position.set(0, 0.23, -seatDepth * 0.5 + 0.09);
    lowerBack.rotation.x = -0.1;

    const lowerTrimBackGeo = cachedGeo(
      `luxSofaTrimBack-${seatWidth}`,
      () => createRoundedSlabGeometry(seatWidth - 0.02, 0.15, 0.022, 0.03, 0.006, 2, 1),
    );
    const lowerTrimBack = new THREE.Mesh(lowerTrimBackGeo, goldMat);
    lowerTrimBack.position.set(0, 0.385, -seatDepth * 0.5 + 0.075);

    // Flared Dark Chocolate Wood Upper Exterior Back Shield
    const upperWoodBackGeo = cachedGeo(
      `luxSofaUpperBack-${seatWidth}`,
      () => createRoundedSlabGeometry(seatWidth + 0.04, 0.12, 0.45, 0.045, 0.014, 3, 2),
    );
    const upperWoodBack = new THREE.Mesh(upperWoodBackGeo, woodMat);
    upperWoodBack.position.set(0, 0.59, -seatDepth * 0.5 + 0.025);
    upperWoodBack.rotation.x = -0.14;
    upperWoodBack.castShadow = Boolean(shadows && castShadow);

    group.add(lowerBack, lowerTrimBack, upperWoodBack);

    // 3. Flared Trapezoid Dark-Wood & Quilted-Band Exterior Side Arms + Champagne Reveal Molding
    const lowerSideGeo = cachedGeo(
      `luxSofaLowerSide-${seatDepth}`,
      () => createRoundedSlabGeometry(0.14, seatDepth - 0.08, 0.31, 0.04, 0.012, 3, 1),
    );
    const upperSideWoodGeo = cachedGeo(
      `luxSofaUpperSide-${seatDepth}`,
      () => createRoundedSlabGeometry(0.12, seatDepth - 0.02, 0.45, 0.045, 0.014, 3, 2),
    );
    const sideGoldRailGeo = cachedGeo(
      `luxSofaSideGold-${seatDepth}`,
      () => createRoundedSlabGeometry(0.135, seatDepth - 0.04, 0.022, 0.025, 0.006, 2, 1),
    );
    const frontWingPostGeo = cachedGeo(
      "luxSofaFrontWingPost",
      () => createRoundedSlabGeometry(0.12, 0.16, 0.68, 0.035, 0.012, 3, 1),
    );
    const topCreamRimSideGeo = cachedGeo(
      `luxSofaRimSide-${seatDepth}`,
      () => createRoundedSlabGeometry(0.18, seatDepth - 0.02, 0.048, 0.04, 0.012, 3, 1),
    );

    [-1, 1].forEach((side) => {
      const lx = side * (seatWidth * 0.5 - 0.08);
      const lSide = new THREE.Mesh(lowerSideGeo, lowerBandMat);
      lSide.position.set(lx, 0.235, 0.01);
      lSide.rotation.z = side * 0.08;

      const sGold = new THREE.Mesh(sideGoldRailGeo, goldMat);
      sGold.position.set(side * (seatWidth * 0.5 - 0.068), 0.39, 0.0);

      const uSide = new THREE.Mesh(upperSideWoodGeo, woodMat);
      uSide.position.set(side * (seatWidth * 0.5 - 0.035), 0.59, 0.0);
      uSide.rotation.z = side * 0.14;
      uSide.castShadow = Boolean(shadows && castShadow);

      const wingPost = new THREE.Mesh(frontWingPostGeo, woodMat);
      wingPost.position.set(side * (seatWidth * 0.5 - 0.06), 0.44, seatDepth * 0.5 - 0.09);
      wingPost.rotation.z = side * 0.1;

      const rimSide = new THREE.Mesh(topCreamRimSideGeo, creamMat);
      rimSide.position.set(side * (seatWidth * 0.5 - 0.05), 0.79, -0.01);
      rimSide.rotation.z = side * 0.08;

      const armInnerPadGeo = cachedGeo(
        `luxSofaArmIn-${seatDepth}`,
        () => createRoundedSlabGeometry(0.14, seatDepth - 0.12, 0.42, 0.045, 0.02, 3, 2),
      );
      const armIn = new THREE.Mesh(armInnerPadGeo, quiltMat);
      armIn.position.set(side * (seatWidth * 0.5 - 0.13), 0.57, 0.02);
      armIn.rotation.z = side * 0.06;

      group.add(lSide, sGold, uSide, wingPost, rimSide, armIn);
    });

    // Top Continuous Cream Piping Crest + Diamond-Tufted Cream Interior Backrest
    const topCreamBackGeo = cachedGeo(
      `luxSofaRimBack-${seatWidth}`,
      () => createRoundedSlabGeometry(seatWidth + 0.06, 0.18, 0.048, 0.04, 0.012, 3, 1),
    );
    const topCreamBack = new THREE.Mesh(topCreamBackGeo, creamMat);
    topCreamBack.position.set(0, 0.795, -seatDepth * 0.5 + 0.01);

    const tuftedBackGeo = cachedGeo(
      `luxSofaTuftBack-${seatWidth}`,
      () => createRoundedSlabGeometry(seatWidth - 0.24, 0.15, 0.46, 0.045, 0.022, curveSeg, 2),
    );
    const tuftedBack = new THREE.Mesh(tuftedBackGeo, quiltMat);
    tuftedBack.position.set(0, 0.57, -seatDepth * 0.5 + 0.145);
    tuftedBack.rotation.x = -0.1;
    tuftedBack.castShadow = Boolean(shadows && castShadow);

    group.add(topCreamBack, tuftedBack);

    // 4. Cream Upholstered Front Deck + Single Plush Cushion (1-seater) OR 2 Wide Piped Cushions (Multi-seater)
    const deckGeo = cachedGeo(
      `luxSofaDeck-${seatWidth}-${seatDepth}`,
      () => createRoundedSlabGeometry(seatWidth - 0.24, seatDepth - 0.14, 0.17, 0.06, 0.024, curveSeg, 2),
    );
    const deck = new THREE.Mesh(deckGeo, creamMat);
    deck.position.set(0, 0.195, 0.03);
    group.add(deck);

    const innerSpan = seatWidth - 0.34;
    const cushDepth = seatDepth - 0.22;

    if (isSingleSeat) {
      const singleGeo = cachedGeo(
        `luxSofaSingleSeat-${seatWidth}-${seatDepth}`,
        () => createRoundedSlabGeometry(innerSpan, cushDepth, 0.155, 0.075, 0.03, curveSeg, bevelSeg),
      );
      const singleWeltGeo = cachedGeo(
        `luxSofaSingleWelt-${seatWidth}`,
        () => createRoundedSlabGeometry(innerSpan - 0.04, 0.02, 0.02, 0.01, 0.005, 2, 1),
      );
      const cush = new THREE.Mesh(singleGeo, creamMat);
      cush.position.set(0, 0.345, 0.075);
      cush.castShadow = Boolean(shadows && castShadow);

      const weltTop = new THREE.Mesh(singleWeltGeo, weltMat);
      weltTop.position.set(0, 0.415, 0.075 + cushDepth * 0.46);
      group.add(cush, weltTop);

      const pGeo = cachedGeo("sofaThrowPillow", () => createPinchedPillowGeometry(0.36, 0.32, 0.12, 8));
      const singlePillows = [
        { px: -seatWidth * 0.12, pz: -seatDepth * 0.17, ry: 0.18, rz: 0.04, s: 0.84 },
        { px: seatWidth * 0.16, pz: -seatDepth * 0.15, ry: -0.34, rz: -0.05, s: 0.78 },
      ];
      singlePillows.forEach(({ px, pz, ry, rz, s }) => {
        const pillow = new THREE.Mesh(pGeo, creamMat);
        pillow.scale.set(s, s * 0.94, s);
        pillow.position.set(px, 0.54, pz);
        pillow.rotation.set(-0.22, ry, rz);
        group.add(pillow);
      });
    } else {
      const halfCushW = innerSpan * 0.5 - 0.012;
      const seatGeo = cachedGeo(
        `luxSofaDualSeat-${seatWidth}-${seatDepth}`,
        () => createRoundedSlabGeometry(halfCushW, cushDepth, 0.155, 0.065, 0.03, curveSeg, bevelSeg),
      );
      const weltFrontGeo = cachedGeo(
        `luxSofaWelt-${seatWidth}`,
        () => createRoundedSlabGeometry(halfCushW - 0.04, 0.02, 0.02, 0.01, 0.005, 2, 1),
      );

      [-1, 1].forEach((side) => {
        const cx = side * (halfCushW * 0.5 + 0.01);
        const cush = new THREE.Mesh(seatGeo, creamMat);
        cush.position.set(cx, 0.345, 0.075);
        cush.castShadow = Boolean(shadows && castShadow);

        const weltTop = new THREE.Mesh(weltFrontGeo, weltMat);
        weltTop.position.set(cx, 0.415, 0.075 + cushDepth * 0.46);
        group.add(cush, weltTop);
      });

      // Dark espresso welt seam line bisecting the 2 seat cushions
      const midSeamGeo = cachedGeo(
        `luxSofaMidSeam-${seatDepth}`,
        () => createRoundedSlabGeometry(0.016, cushDepth - 0.04, 0.03, 0.008, 0.004, 2, 1),
      );
      const midSeam = new THREE.Mesh(midSeamGeo, weltMat);
      midSeam.position.set(0, 0.415, 0.075);
      group.add(midSeam);

      // 5. Four Tailored Piped Accent Throw Pillows (left corner pair + right-center pair like Image 7)
      const pGeo = cachedGeo("sofaThrowPillow", () => createPinchedPillowGeometry(0.36, 0.32, 0.12, 8));
      const pillowSpots = [
        { px: -seatWidth * 0.34, pz: -seatDepth * 0.14, ry: 0.45, rz: 0.06 },
        { px: -seatWidth * 0.24, pz: -seatDepth * 0.18, ry: 0.2, rz: -0.04 },
        { px: seatWidth * 0.14, pz: -seatDepth * 0.19, ry: -0.14, rz: 0.05 },
        { px: seatWidth * 0.29, pz: -seatDepth * 0.16, ry: -0.38, rz: -0.05 },
      ];
      pillowSpots.forEach(({ px, pz, ry, rz }) => {
        const pillow = new THREE.Mesh(pGeo, creamMat);
        pillow.scale.set(0.88, 0.86, 0.88);
        pillow.position.set(px, 0.545, pz);
        pillow.rotation.set(-0.22, ry, rz);
        group.add(pillow);
      });
    }

    if (parent) parent.add(group);
    return { group, primaryMesh: deck };
  };

  // ========================
  // 10. IMAGE 8 BENT-WALNUT SHELL & CREAM LEATHER EXECUTIVE / MEETING CHAIR
  // (Polished Chrome 5-Star Wheeled Base + Walnut Side Cradle + Molded Cream Cushion, Backrest & Wing Arms)
  // ========================
  const buildWalnutCreamChair = ({
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    scale = 1.0,
    highBack = true,
    creamMat = null,
    woodMat = null,
    chromeMat = null,
    wheelMat = null,
    castShadow = false,
    parent = null,
  }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    group.scale.setScalar(scale);

    const defaults = getSharedExecChairMats();
    const leatherMat = creamMat || defaults.creamLeather;
    const walnutMat = woodMat || defaults.walnutShell;
    const metalChrome = chromeMat || defaults.polishedChrome;
    const darkWheelMat = wheelMat || defaults.casterDark;

    addShadowDecal(group, 0.84, 0.84);

    // 1. Polished Chrome 5-Star Arched Wheeled Base (casters resting flush on y = 0.002)
    const hubGeo = cachedGeo(`wcChairHub-${cylSeg}`, () => new THREE.CylinderGeometry(0.05, 0.058, 0.065, cylSeg));
    const hub = new THREE.Mesh(hubGeo, metalChrome);
    hub.position.y = 0.115;
    group.add(hub);

    const spokeGeo = cachedGeo("wcChairSpoke", () => createRoundedSlabGeometry(0.3, 0.042, 0.032, 0.018, 0.008, 3, 1));
    const tireGeo = cachedGeo("wcChairCasterTire", () => new THREE.CylinderGeometry(0.026, 0.026, 0.036, 10));
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = cachedGeo("wcChairCasterRim", () => new THREE.CylinderGeometry(0.014, 0.014, 0.04, 8));
    rimGeo.rotateZ(Math.PI / 2);

    for (let i = 0; i < 5; i += 1) {
      const ang = (i * Math.PI * 2) / 5;
      const spoke = new THREE.Mesh(spokeGeo, metalChrome);
      spoke.position.set(Math.sin(ang) * 0.155, 0.088, Math.cos(ang) * 0.155);
      spoke.rotation.y = ang + Math.PI / 2;
      spoke.rotation.z = -0.18;

      const cx = Math.sin(ang) * 0.295;
      const cz = Math.cos(ang) * 0.295;
      const tire = new THREE.Mesh(tireGeo, darkWheelMat);
      tire.position.set(cx, 0.027, cz);
      tire.rotation.y = ang;

      const rim = new THREE.Mesh(rimGeo, metalChrome);
      rim.position.set(cx, 0.027, cz);
      rim.rotation.y = ang;

      group.add(spoke, tire, rim);
    }

    // Polished Chrome Pneumatic Column + Dark Under-Seat Tilt Mechanism
    const stemGeo = cachedGeo(`wcChairStem-${cylSeg}`, () => new THREE.CylinderGeometry(0.028, 0.033, 0.24, cylSeg));
    const stem = new THREE.Mesh(stemGeo, metalChrome);
    stem.position.y = 0.255;

    const mechGeo = cachedGeo("wcTiltMech", () => createRoundedSlabGeometry(0.22, 0.24, 0.045, 0.03, 0.01, 2, 1));
    const mech = new THREE.Mesh(mechGeo, darkWheelMat);
    mech.position.set(0, 0.365, -0.01);
    group.add(stem, mech);

    // 2. Curved Dark-Walnut Lower Bucket Cradle + Thick Cream Leather Seat Cushion
    const walnutBucketGeo = cachedGeo(
      "wcWalnutBucket",
      () => createRoundedSlabGeometry(0.62, 0.57, 0.075, 0.16, 0.024, curveSeg, bevelSeg),
    );
    const walnutBucket = new THREE.Mesh(walnutBucketGeo, walnutMat);
    walnutBucket.position.set(0, 0.388, 0.015);
    walnutBucket.castShadow = Boolean(shadows && castShadow);

    const creamSeatGeo = cachedGeo(
      "wcCreamSeat",
      () => createRoundedSlabGeometry(0.56, 0.52, 0.088, 0.14, 0.03, curveSeg, bevelSeg),
    );
    const creamSeat = new THREE.Mesh(creamSeatGeo, leatherMat);
    creamSeat.position.set(0, 0.432, 0.035);
    creamSeat.castShadow = Boolean(shadows && castShadow);
    group.add(walnutBucket, creamSeat);

    // 3. Reclined Seamless Cream Leather Backrest + Walnut Lower Lumbar Cradle
    const backHeight = highBack ? 0.62 : 0.55;
    const backGroup = new THREE.Group();
    backGroup.position.set(0, 0.415, -0.22);
    backGroup.rotation.x = -0.11;
    group.add(backGroup);

    const backWalnutCupGeo = cachedGeo(
      `wcBackWoodCup-${highBack}`,
      () => createRoundedSlabGeometry(0.54, 0.058, highBack ? 0.36 : 0.32, 0.12, 0.02, curveSeg, 2),
    );
    const backWoodCup = new THREE.Mesh(backWalnutCupGeo, walnutMat);
    backWoodCup.position.set(0, 0.17, -0.022);

    const backLeatherMainGeo = cachedGeo(
      `wcBackCream-${highBack}`,
      () => createRoundedSlabGeometry(0.49, 0.085, backHeight, 0.12, 0.03, curveSeg, bevelSeg),
    );
    const backCream = new THREE.Mesh(backLeatherMainGeo, leatherMat);
    backCream.position.set(0, backHeight * 0.5 + 0.01, 0.02);
    backCream.castShadow = Boolean(shadows && castShadow);

    const lumbarCurveGeo = cachedGeo(
      "wcLumbarCurve",
      () => createRoundedSlabGeometry(0.43, 0.075, 0.18, 0.08, 0.024, 4, 2),
    );
    const lumbar = new THREE.Mesh(lumbarCurveGeo, leatherMat);
    lumbar.position.set(0, 0.21, 0.045);

    backGroup.add(backWoodCup, backCream, lumbar);

    // Integrated Plush Headrest Bolster (matches tall right chair in Reference Image 8)
    if (highBack) {
      const headGeo = cachedGeo(
        "wcHeadrestBolster",
        () => createRoundedSlabGeometry(0.43, 0.095, 0.185, 0.07, 0.03, curveSeg, bevelSeg),
      );
      const headrest = new THREE.Mesh(headGeo, leatherMat);
      headrest.position.set(0, backHeight + 0.1, 0.028);
      headrest.rotation.x = 0.06;
      backGroup.add(headrest);
    }

    // 4. Swept Flared Dark-Walnut Side Wings + Wrapped Cream Leather Wing Armrests & Inner Pads
    const woodWingGeo = cachedGeo(
      "wcWoodSideWing",
      () => createRoundedSlabGeometry(0.055, 0.42, 0.28, 0.09, 0.018, curveSeg, 2),
    );
    const armBolsterInGeo = cachedGeo(
      "wcArmBolsterIn",
      () => createRoundedSlabGeometry(0.085, 0.34, 0.19, 0.06, 0.022, 4, 2),
    );
    const armCapGeo = cachedGeo(
      "wcArmCapTop",
      () => createRoundedSlabGeometry(0.115, 0.37, 0.052, 0.05, 0.02, 4, 2),
    );

    [-1, 1].forEach((side) => {
      const wingWood = new THREE.Mesh(woodWingGeo, walnutMat);
      wingWood.position.set(side * 0.315, 0.515, -0.02);
      wingWood.rotation.z = side * -0.22;
      wingWood.rotation.x = -0.06;

      const bolsterIn = new THREE.Mesh(armBolsterInGeo, leatherMat);
      bolsterIn.position.set(side * 0.285, 0.53, 0.0);
      bolsterIn.rotation.z = side * -0.14;

      const armCap = new THREE.Mesh(armCapGeo, leatherMat);
      armCap.position.set(side * 0.345, 0.635, 0.015);
      armCap.rotation.z = side * -0.08;
      armCap.castShadow = Boolean(shadows && castShadow);

      group.add(wingWood, bolsterIn, armCap);
    });

    if (parent) parent.add(group);
    return { group, primaryMesh: creamSeat, backMesh: backCream };
  };

  return {
    makeFabricMat,
    makeLeatherMat,
    makeWoodMat,
    makeMarbleMat,
    makeMetalMat,
    makeQuiltedFabricMat,
    buildExecutiveChair,
    buildVisitorArmchair,
    buildCurvedLoungeSofa,
    buildRoundedArmchair,
    buildLuxuryExecutiveSofa,
    buildWalnutCreamChair,
    buildExecutiveDesk,
    buildLuxuryCoffeeTable,
    buildWorkstationDesk,
    buildConferenceTable,
  };
}
