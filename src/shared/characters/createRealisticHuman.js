import * as THREE from "three";

function shiftHexColor(hex, dr, dg, db) {
  const c = new THREE.Color(hex);
  c.r = Math.max(0, Math.min(1, c.r + dr));
  c.g = Math.max(0, Math.min(1, c.g + dg));
  c.b = Math.max(0, Math.min(1, c.b + db));
  return `#${c.getHexString()}`;
}

/**
 * Generates a subtle 128x128 facial skin shading texture with gentle cheek warmth,
 * subtle nose-bridge/under-eye depth, and natural soft-faded facial hair along
 * the jawline (eliminates harsh blocky beard shelves).
 */
function createFaceSkinTexture(track, skinHex, hairHex, facialHair = "none") {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = shiftHexColor(skinHex, 0, 0, 0);
  ctx.fillRect(0, 0, 128, 128);

  // Subtle cheek warmth & under-eye subsurface tone (soft vertical gradient so UV wraps naturally with zero round cheek patches)
  const warmCheek = shiftHexColor(skinHex, 0.035, -0.01, -0.015);
  const gradTop = ctx.createLinearGradient(0, 0, 0, 128);
  gradTop.addColorStop(0.0, shiftHexColor(skinHex, -0.015, -0.015, -0.015));
  gradTop.addColorStop(0.38, skinHex);
  gradTop.addColorStop(0.6, warmCheek);
  gradTop.addColorStop(1.0, shiftHexColor(skinHex, -0.025, -0.025, -0.025));
  ctx.fillStyle = gradTop;
  ctx.fillRect(0, 0, 128, 128);

  if (facialHair === "trimmedBeard" || facialHair === "stubble") {
    const hair = new THREE.Color(hairHex);
    const r = Math.round(hair.r * 255);
    const g = Math.round(hair.g * 255);
    const b = Math.round(hair.b * 255);
    const maxAlpha = facialHair === "trimmedBeard" ? 0.52 : 0.24;
    const beardFade = ctx.createLinearGradient(0, 62, 0, 128);
    beardFade.addColorStop(0.0, `rgba(${r},${g},${b},0)`);
    beardFade.addColorStop(0.35, `rgba(${r},${g},${b},${maxAlpha * 0.45})`);
    beardFade.addColorStop(0.75, `rgba(${r},${g},${b},${maxAlpha})`);
    beardFade.addColorStop(1.0, `rgba(${r},${g},${b},${maxAlpha * 0.85})`);
    ctx.fillStyle = beardFade;
    ctx.fillRect(0, 62, 128, 66);
  }

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared Semi-Realistic 3D Human Character Factory (LOOP 1 — Reference Image 1 Standard).
 * Sculpted anatomical proportions, natural neck-to-open-collar tailoring,
 * flush deltoid shoulders, layered multi-lock hairstyles, soft eyelid & facial nuance,
 * sculpted 5-finger hands, contoured trousers w/ cuffs, and beveled oxford shoes.
 */
export function createHumanRigFactory(quality, trackResource = (r) => r) {
  const shadows = Boolean(quality?.shadows);
  const useMicroTextures = quality?.tier !== "low";
  const seg = quality?.tier === "low" ? 10 : 14;
  const headSeg = quality?.tier === "low" ? 14 : 20;

  const track = (res) => (trackResource ? trackResource(res) : res);

  // Shared 64x64 woven shirt/trouser & grained leather bump maps
  let clothBumpTex = null;
  let leatherBumpTex = null;
  if (useMicroTextures && typeof document !== "undefined") {
    const cCanvas = document.createElement("canvas");
    cCanvas.width = 64;
    cCanvas.height = 64;
    const cc = cCanvas.getContext("2d");
    if (cc) {
      cc.fillStyle = "#808080";
      cc.fillRect(0, 0, 64, 64);
      for (let y = 0; y < 64; y += 2) {
        cc.fillStyle = y % 4 === 0 ? "#8a8a8a" : "#767676";
        cc.fillRect(0, y, 64, 1);
      }
      for (let x = 0; x < 64; x += 2) {
        cc.fillStyle = x % 4 === 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
        cc.fillRect(x, 0, 1, 64);
      }
      clothBumpTex = track(new THREE.CanvasTexture(cCanvas));
      clothBumpTex.wrapS = THREE.RepeatWrapping;
      clothBumpTex.wrapT = THREE.RepeatWrapping;
      clothBumpTex.repeat.set(5, 5);
      clothBumpTex.needsUpdate = true;
    }

    const lCanvas = document.createElement("canvas");
    lCanvas.width = 64;
    lCanvas.height = 64;
    const lc = lCanvas.getContext("2d");
    if (lc) {
      lc.fillStyle = "#808080";
      lc.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 160; i += 1) {
        const px = (i * 29) % 64;
        const py = (i * 43) % 64;
        lc.fillStyle = i % 2 === 0 ? "#959595" : "#6c6c6c";
        lc.fillRect(px, py, 2, 2);
      }
      leatherBumpTex = track(new THREE.CanvasTexture(lCanvas));
      leatherBumpTex.wrapS = THREE.RepeatWrapping;
      leatherBumpTex.wrapT = THREE.RepeatWrapping;
      leatherBumpTex.repeat.set(3, 3);
      leatherBumpTex.needsUpdate = true;
    }
  }

  // ========================
  // ANATOMICAL TORSO, SHOULDERS & TAILORED COLLAR GEOMETRIES
  // ========================
  const maleTorsoGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.146, 0.015),
        new THREE.Vector2(0.141, 0.09),
        new THREE.Vector2(0.152, 0.18),
        new THREE.Vector2(0.175, 0.28),
        new THREE.Vector2(0.194, 0.375),
        new THREE.Vector2(0.184, 0.425),
        new THREE.Vector2(0.105, 0.455),
        new THREE.Vector2(0.001, 0.46),
      ],
      seg,
    ),
  );

  const femaleTorsoGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.144, 0.015),
        new THREE.Vector2(0.125, 0.1),
        new THREE.Vector2(0.122, 0.18),
        new THREE.Vector2(0.152, 0.275),
        new THREE.Vector2(0.162, 0.375),
        new THREE.Vector2(0.152, 0.425),
        new THREE.Vector2(0.092, 0.455),
        new THREE.Vector2(0.001, 0.46),
      ],
      seg,
    ),
  );

  const pelvisGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, -0.09),
        new THREE.Vector2(0.145, -0.072),
        new THREE.Vector2(0.164, -0.018),
        new THREE.Vector2(0.154, 0.055),
        new THREE.Vector2(0.01, 0.065),
      ],
      seg,
    ),
  );

  // Subtle fabric fold / waistband belt & metallic buckle
  const beltGeo = track(new THREE.CylinderGeometry(0.157, 0.159, 0.036, seg));
  const buckleGeo = track(new THREE.BoxGeometry(0.044, 0.038, 0.02));
  const shirtBlouseHemGeo = track(new THREE.TorusGeometry(0.148, 0.013, 6, seg));

  // Natural Neck-to-Collar Join (trapezius neck base + horseshoe open spread collar)
  const neckGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.078, -0.025),
        new THREE.Vector2(0.06, 0.015),
        new THREE.Vector2(0.052, 0.065),
        new THREE.Vector2(0.055, 0.115),
      ],
      Math.max(10, seg - 2),
    ),
  );
  // Sculpted horseshoe stand collar opening cleanly at the front throat
  const standCollarGeo = track(
    new THREE.CylinderGeometry(0.073, 0.09, 0.056, seg, 1, true, Math.PI * 0.22, Math.PI * 1.56),
  );
  const collarFoldGeo = track(
    new THREE.TorusGeometry(0.076, 0.016, 6, seg, Math.PI * 1.52),
  );
  const collarPointGeo = track(new THREE.BoxGeometry(0.054, 0.062, 0.015));
  const placketGeo = track(new THREE.BoxGeometry(0.024, 0.34, 0.012));
  const buttonGeo = track(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 8));
  const lapelGeo = track(new THREE.BoxGeometry(0.046, 0.25, 0.018));
  const tieGeo = track(new THREE.BoxGeometry(0.038, 0.25, 0.015));
  const badgeGeo = track(new THREE.BoxGeometry(0.058, 0.064, 0.012));

  // ========================
  // HEAD, EXPRESSIVE EYES, LASHES, EARS, NOSE, LIPS & HAIR
  // ========================
  const craniumGeo = track(new THREE.SphereGeometry(0.125, headSeg, Math.max(12, headSeg - 4)));
  const jawGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.004, -0.095),
        new THREE.Vector2(0.042, -0.084),
        new THREE.Vector2(0.084, -0.046),
        new THREE.Vector2(0.106, 0.008),
        new THREE.Vector2(0.108, 0.052),
        new THREE.Vector2(0.01, 0.064),
      ],
      Math.max(12, seg),
    ),
  );
  const cheekContourGeo = track(new THREE.SphereGeometry(0.038, 10, 8));
  const earGeo = track(new THREE.SphereGeometry(0.026, 8, 8));
  const noseBridgeGeo = track(new THREE.CapsuleGeometry(0.0095, 0.028, 4, 8));
  const noseTipGeo = track(new THREE.SphereGeometry(0.0135, 8, 8));
  const nostrilGeo = track(new THREE.SphereGeometry(0.0085, 6, 6));

  const scleraGeo = track(new THREE.SphereGeometry(0.0175, 10, 8));
  const irisGeo = track(new THREE.SphereGeometry(0.0112, 8, 8));
  const pupilGeo = track(new THREE.SphereGeometry(0.006, 6, 6));
  const glintGeo = track(new THREE.SphereGeometry(0.0028, 5, 5));
  const eyelidGeo = track(new THREE.TorusGeometry(0.019, 0.0034, 5, 10, Math.PI * 0.92));
  const browGeo = track(new THREE.CapsuleGeometry(0.0052, 0.03, 4, 6));
  const lipUpperGeo = track(new THREE.CapsuleGeometry(0.005, 0.026, 4, 6));
  const lipLowerGeo = track(new THREE.SphereGeometry(0.013, 8, 6));

  // Eyeglasses
  const glassRimGeo = track(new THREE.TorusGeometry(0.021, 0.003, 6, 12));
  const glassBridgeGeo = track(new THREE.BoxGeometry(0.017, 0.0038, 0.0045));
  const glassTempleGeo = track(new THREE.BoxGeometry(0.0036, 0.0036, 0.095));

  // Closely sculpted facial hair wrap + mustache + soul patch (layered smoothly)
  const beardWrapGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.004, -0.098),
        new THREE.Vector2(0.044, -0.088),
        new THREE.Vector2(0.086, -0.05),
        new THREE.Vector2(0.104, -0.022),
        new THREE.Vector2(0.098, -0.012),
      ],
      Math.max(12, seg),
    ),
  );
  const sideburnGeo = track(new THREE.CapsuleGeometry(0.011, 0.052, 4, 6));
  const mustacheGeo = track(new THREE.CapsuleGeometry(0.0065, 0.032, 4, 8));

  // Multi-strand sculpted hairstyles (natural hairline & smooth -Z nape coverage)
  const hairCapGeo = track(
    new THREE.SphereGeometry(0.129, headSeg, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
  );
  const hairBackCrownGeo = track(
    new THREE.SphereGeometry(0.128, 16, 12, Math.PI * 0.96, Math.PI * 1.08, 0, Math.PI * 0.62),
  );
  const hairNapeGeo = track(new THREE.SphereGeometry(0.105, 12, 10));
  const hairWaveGeo = track(new THREE.CapsuleGeometry(0.036, 0.095, 6, 10));
  const hairSideLockGeo = track(new THREE.CapsuleGeometry(0.023, 0.115, 5, 8));
  const hairCurtainGeo = track(new THREE.CapsuleGeometry(0.04, 0.17, 6, 10));
  const hairCurlGeo = track(new THREE.SphereGeometry(0.031, 8, 7));
  const hairBunGeo = track(new THREE.SphereGeometry(0.062, 10, 8));
  const hairTieGeo = track(new THREE.TorusGeometry(0.026, 0.006, 6, 12));
  const capCrownGeo = track(new THREE.CylinderGeometry(0.124, 0.133, 0.07, seg));
  const capBandGeo = track(new THREE.CylinderGeometry(0.135, 0.135, 0.018, seg));
  const capVisorGeo = track(
    new THREE.CylinderGeometry(0.135, 0.14, 0.013, 12, 1, false, -Math.PI * 0.32, Math.PI * 0.64),
  );

  // ========================
  // FLUSH TAPERED LIMBS, CUFFS & ARTICULATED 5-FINGER SILHOUETTE HANDS
  // ========================
  const shoulderGeo = track(new THREE.SphereGeometry(0.048, 12, 10));
  const upperArmGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.036, -0.225),
        new THREE.Vector2(0.043, -0.11),
        new THREE.Vector2(0.047, -0.02),
        new THREE.Vector2(0.038, 0.022),
      ],
      Math.max(8, seg - 2),
    ),
  );
  const sleeveCuffGeo = track(new THREE.CylinderGeometry(0.044, 0.042, 0.042, 10));
  const wristCuffGeo = track(new THREE.CylinderGeometry(0.034, 0.036, 0.038, 10));
  const elbowGeo = track(new THREE.SphereGeometry(0.037, 8, 8));
  const forearmGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.028, -0.21),
        new THREE.Vector2(0.034, -0.1),
        new THREE.Vector2(0.038, -0.01),
        new THREE.Vector2(0.032, 0.015),
      ],
      Math.max(8, seg - 2),
    ),
  );
  const wristWatchGeo = track(new THREE.CylinderGeometry(0.033, 0.033, 0.016, 10));
  const palmGeo = track(new THREE.CapsuleGeometry(0.024, 0.044, 5, 8));
  const thumbGeo = track(new THREE.CapsuleGeometry(0.0085, 0.026, 4, 6));
  const fingerGeo = track(new THREE.CapsuleGeometry(0.0065, 0.038, 4, 6));

  // Tapered tailored trousers & sculpted dress shoes
  const thighGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.052, -0.35),
        new THREE.Vector2(0.064, -0.18),
        new THREE.Vector2(0.074, -0.03),
        new THREE.Vector2(0.062, 0.01),
      ],
      Math.max(8, seg - 2),
    ),
  );
  const kneeGeo = track(new THREE.SphereGeometry(0.051, 8, 8));
  const shinGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.038, -0.32),
        new THREE.Vector2(0.047, -0.15),
        new THREE.Vector2(0.052, -0.02),
        new THREE.Vector2(0.045, 0.01),
      ],
      Math.max(8, seg - 2),
    ),
  );
  const trouserCuffGeo = track(new THREE.CylinderGeometry(0.043, 0.044, 0.03, 10));
  const sockAnkleGeo = track(new THREE.CylinderGeometry(0.034, 0.033, 0.044, 8));

  // Sculpted Dress Shoe (welt + shaped almond-toe upper + contoured stacked heel)
  const shoeSoleGeo = track(new THREE.CapsuleGeometry(0.039, 0.115, 5, 8));
  const shoeVampGeo = track(new THREE.CapsuleGeometry(0.036, 0.088, 6, 10));
  const shoeHeelGeo = track(new THREE.CylinderGeometry(0.036, 0.034, 0.032, 10));

  const sharedMats = {
    eyeWhite: track(new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.2, metalness: 0.02 })),
    pupilDark: track(new THREE.MeshStandardMaterial({ color: 0x0f1216, roughness: 0.15, metalness: 0.05 })),
    glintWhite: track(new THREE.MeshBasicMaterial({ color: 0xffffff })),
    beltLeatherDark: track(
      new THREE.MeshStandardMaterial({
        color: 0x26211e,
        roughness: 0.46,
        metalness: 0.1,
        ...(leatherBumpTex ? { bumpMap: leatherBumpTex, bumpScale: 0.008 } : {}),
      }),
    ),
    beltLeatherCognac: track(
      new THREE.MeshStandardMaterial({
        color: 0x734227,
        roughness: 0.42,
        metalness: 0.08,
        ...(leatherBumpTex ? { bumpMap: leatherBumpTex, bumpScale: 0.008 } : {}),
      }),
    ),
    buckleGold: track(new THREE.MeshStandardMaterial({ color: 0xc5a477, roughness: 0.26, metalness: 0.86 })),
    buckleSilver: track(new THREE.MeshStandardMaterial({ color: 0xd4dae0, roughness: 0.24, metalness: 0.88 })),
    badgeSilver: track(new THREE.MeshStandardMaterial({ color: 0xdce1e5, roughness: 0.3, metalness: 0.72 })),
    glassFrameGold: track(new THREE.MeshStandardMaterial({ color: 0xb89668, roughness: 0.28, metalness: 0.82 })),
    glassFrameDark: track(new THREE.MeshStandardMaterial({ color: 0x2b2826, roughness: 0.36, metalness: 0.45 })),
    shoeSoleDark: track(new THREE.MeshStandardMaterial({ color: 0x1b1715, roughness: 0.62, metalness: 0.08 })),
    sockDark: track(new THREE.MeshStandardMaterial({ color: 0x23262d, roughness: 0.86 })),
    capBody: track(new THREE.MeshStandardMaterial({ color: 0x2c323b, roughness: 0.6, metalness: 0.12 })),
  };

  const enhanceClothMaterial = (mat) => {
    if (!mat || !clothBumpTex || mat.userData?._enhancedCloth) return mat;
    if (mat.isMeshStandardMaterial && !mat.bumpMap) {
      mat.bumpMap = clothBumpTex;
      mat.bumpScale = 0.006;
      mat.needsUpdate = true;
      mat.userData = { ...mat.userData, _enhancedCloth: true };
    }
    return mat;
  };

  const makeMat = (color, options = {}) => {
    const isCloth = options.cloth;
    const isLeather = options.leather;
    return track(
      new THREE.MeshStandardMaterial({
        color,
        roughness: options.roughness ?? 0.66,
        metalness: options.metalness ?? 0.04,
        ...(isCloth && clothBumpTex ? { bumpMap: clothBumpTex, bumpScale: 0.006 } : {}),
        ...(isLeather && leatherBumpTex ? { bumpMap: leatherBumpTex, bumpScale: 0.008 } : {}),
      }),
    );
  };

  const createHuman = (config = {}) => {
    const {
      x = 0,
      y = 0,
      z = 0,
      rotY = 0,
      gender = "male",
      heightScale = gender === "female" ? 0.96 : 1.0,
      jawWidth = 1.0,
      faceTone = 0xdfb292,
      lipColor = 0xc38370,
      hairColor = 0x2a1f1a,
      eyeColor = 0x423024,
      hairStyle = gender === "female" ? "shoulderWaves" : "pompadourWave",
      facialHair = "none",
      hasGlasses = false,
      glassesStyle = "dark",
      hasWatch = true,
      hasTie = false,
      hasBlazer = false,
      rolledSleeves = false,
      hasBadge = false,
      shirtMat = null,
      sleeveMat = null,
      forearmMat = null,
      pantsMat = null,
      shoeMat = null,
      beltTone = "dark",
      tieMat = null,
      skinMat: customSkinMat = null,
      hairMat: customHairMat = null,
      seated = false,
      standingY = 0.8,
      seatedY = 0.56,
      idlePhase = 0,
      interactionType = null,
      role = "visitor",
      patrolOffset = 0,
      lookAtPos = null,
    } = config;

    const faceHex =
      typeof faceTone === "number" ? `#${new THREE.Color(faceTone).getHexString()}` : "#dfb292";
    const hairHex =
      typeof hairColor === "number" ? `#${new THREE.Color(hairColor).getHexString()}` : "#2a1f1a";

    const skinMat =
      customSkinMat || makeMat(faceTone, { roughness: 0.62, metalness: 0.015 });
    const faceSkinMat =
      useMicroTextures && facialHair !== "none"
        ? (() => {
            const faceTex = createFaceSkinTexture(track, faceHex, hairHex, facialHair);
            return faceTex
              ? track(
                  new THREE.MeshStandardMaterial({
                    color: 0xffffff,
                    map: faceTex,
                    roughness: 0.6,
                    metalness: 0.015,
                  }),
                )
              : skinMat;
          })()
        : skinMat;

    const hairMat =
      customHairMat || makeMat(hairColor, { roughness: 0.72, metalness: 0.07 });
    const eyelashMat = makeMat(shiftHexColor(hairHex, -0.1, -0.1, -0.1), { roughness: 0.65 });
    const lipMat = makeMat(lipColor, { roughness: 0.54, metalness: 0.02 });
    const irisMat = makeMat(eyeColor, { roughness: 0.25, metalness: 0.08 });

    const finalShirtMat = enhanceClothMaterial(
      shirtMat || makeMat(0xeef1f4, { roughness: 0.64, metalness: 0.04, cloth: true }),
    );
    const finalSleeveMat = enhanceClothMaterial(sleeveMat || finalShirtMat);
    const finalForearmMat = rolledSleeves
      ? skinMat
      : enhanceClothMaterial(forearmMat || finalSleeveMat);
    const finalPantsMat = enhanceClothMaterial(
      pantsMat || makeMat(0x282d34, { roughness: 0.7, metalness: 0.05, cloth: true }),
    );
    const finalShoeMat =
      shoeMat ||
      makeMat(beltTone === "cognac" ? 0x6f3f24 : 0x1e2026, {
        roughness: 0.38,
        metalness: 0.12,
        leather: true,
      });
    const beltMat =
      beltTone === "cognac" ? sharedMats.beltLeatherCognac : sharedMats.beltLeatherDark;
    const buckleMat =
      beltTone === "cognac" ? sharedMats.buckleGold : sharedMats.buckleSilver;

    const root = new THREE.Group();
    root.position.set(x, y, z);
    root.rotation.y = rotY;
    root.scale.setScalar(heightScale);

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = seated ? seatedY : standingY;
    root.add(bodyPivot);

    const isFemale = gender === "female";
    const widthScale = isFemale ? 0.91 : 1.0;
    const shoulderHalfX = isFemale ? 0.158 : 0.184;
    const hipHalfX = isFemale ? 0.092 : 0.098;

    // 1. Pelvis, Tuck Fold & Leather Belt w/ Buckle
    const pelvis = new THREE.Mesh(pelvisGeo, finalPantsMat);
    pelvis.scale.set(1.06 * widthScale, 1, 0.74);
    pelvis.position.y = -0.025;
    pelvis.castShadow = shadows;

    const belt = new THREE.Mesh(beltGeo, beltMat);
    belt.scale.set(1.02 * widthScale, 1, 0.74);
    belt.position.y = 0.024;

    const buckle = new THREE.Mesh(buckleGeo, buckleMat);
    buckle.position.set(0, 0.024, 0.114);

    const waistFold = new THREE.Mesh(shirtBlouseHemGeo, finalShirtMat);
    waistFold.rotation.x = Math.PI / 2;
    waistFold.scale.set(1.01 * widthScale, 0.73, 0.9);
    waistFold.position.y = 0.044;
    bodyPivot.add(pelvis, belt, buckle, waistFold);

    // 2. Tailored Sculpted Torso, Open Spread Collar & Lapels
    const torso = new THREE.Mesh(isFemale ? femaleTorsoGeo : maleTorsoGeo, finalShirtMat);
    torso.scale.set(1.06 * widthScale, 1, 0.74);
    torso.position.y = 0.015;
    torso.castShadow = shadows;
    bodyPivot.add(torso);

    const collarInnerMat =
      hasBlazer || hasTie
        ? makeMat(0xf4f6f8, { roughness: 0.62, cloth: true })
        : finalShirtMat;

    // Wrap-around horseshoe collar open toward +Z front throat (zero solid cap or gaps)
    const standCollar = new THREE.Mesh(standCollarGeo, collarInnerMat);
    standCollar.scale.set(1.02, 1, 0.9);
    standCollar.position.set(0, 0.464, -0.002);

    // Open at +Z (front throat) via local Rz(0.74*PI) before Rx(PI/2)
    const collarFold = new THREE.Mesh(collarFoldGeo, collarInnerMat);
    collarFold.rotation.x = Math.PI / 2;
    collarFold.rotation.z = Math.PI * 0.74;
    collarFold.scale.set(1.03, 0.91, 1.08);
    collarFold.position.set(0, 0.478, -0.002);

    // Left & Right tailored collar leaves hugging trapezius into V-throat
    const lCollarWing = new THREE.Mesh(collarPointGeo, collarInnerMat);
    lCollarWing.position.set(0.044, 0.456, 0.075);
    lCollarWing.rotation.set(0.42, 0.32, -0.58);
    const rCollarWing = new THREE.Mesh(collarPointGeo, collarInnerMat);
    rCollarWing.position.set(-0.044, 0.456, 0.075);
    rCollarWing.rotation.set(0.42, -0.32, 0.58);
    bodyPivot.add(standCollar, collarFold, lCollarWing, rCollarWing);

    // Follow the forward anatomical ribcage slope cleanly so lapels, ties & buttons never clip past collar
    const chestSurfaceZ = isFemale ? 0.114 : 0.134;
    const chestSlopeX = isFemale ? 0.15 : 0.12;

    if (hasBlazer) {
      const chestV = new THREE.Mesh(placketGeo, collarInnerMat);
      chestV.scale.set(2.1, 0.5, 0.92);
      chestV.position.set(0, 0.305, chestSurfaceZ - 0.008);
      chestV.rotation.x = chestSlopeX;

      const lLapel = new THREE.Mesh(lapelGeo, finalShirtMat);
      lLapel.scale.set(0.86, 0.7, 0.86);
      lLapel.position.set(0.044 * widthScale, 0.308, chestSurfaceZ - 0.004);
      lLapel.rotation.set(chestSlopeX, 0.18, 0.24);

      const rLapel = new THREE.Mesh(lapelGeo, finalShirtMat);
      rLapel.scale.set(0.86, 0.7, 0.86);
      rLapel.position.set(-0.044 * widthScale, 0.308, chestSurfaceZ - 0.004);
      rLapel.rotation.set(chestSlopeX, -0.18, -0.24);
      bodyPivot.add(chestV, lLapel, rLapel);
    } else if (!hasTie) {
      for (let b = 0; b < 4; b += 1) {
        const btn = new THREE.Mesh(buttonGeo, sharedMats.buckleSilver);
        const by = 0.365 - b * 0.068;
        const bz = (chestSurfaceZ - 0.001) - (0.365 - by) * Math.sin(chestSlopeX);
        btn.rotation.x = Math.PI / 2 + chestSlopeX;
        btn.position.set(0, by, bz);
        bodyPivot.add(btn);
      }
    }

    if (hasTie) {
      const tie = new THREE.Mesh(tieGeo, tieMat || sharedMats.capBody);
      tie.scale.set(0.84, 0.8, 0.85);
      tie.position.set(0, 0.332, chestSurfaceZ + 0.01);
      tie.rotation.x = chestSlopeX;
      bodyPivot.add(tie);
    }

    if (hasBadge) {
      const badge = new THREE.Mesh(badgeGeo, sharedMats.badgeSilver);
      badge.position.set(-0.086 * widthScale, 0.31, 0.122);
      bodyPivot.add(badge);
    }

    // 3. Head, Jaw, Nose, Expressive Eyelids & Layered Hair
    const headPivot = new THREE.Group();
    headPivot.position.y = 0.478;
    bodyPivot.add(headPivot);

    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.set(0, -0.012, 0.004);
    headPivot.add(neck);

    const faceCluster = new THREE.Group();
    faceCluster.position.set(0, 0.148, 0.012);
    headPivot.add(faceCluster);

    const cranium = new THREE.Mesh(craniumGeo, faceSkinMat);
    cranium.scale.set(0.88 * jawWidth, 1.02, 0.96);
    cranium.position.y = 0.028;
    cranium.castShadow = shadows;

    const jaw = new THREE.Mesh(jawGeo, faceSkinMat);
    jaw.scale.set(0.95 * jawWidth, 1.01, 0.95);
    jaw.position.set(0, -0.015, 0.012);
    jaw.castShadow = shadows;
    faceCluster.add(cranium, jaw);

    // Natural ears hugging cranium/jaw smoothly (no protruding cheek spheres)
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.scale.set(0.28, 0.8, 0.46);
      ear.position.set(side * 0.096 * jawWidth, 0.004, -0.006);
      ear.rotation.y = side * -0.18;
      faceCluster.add(ear);
    });

    // Nose bridge, rounded tip & delicate nostril alae
    const bridge = new THREE.Mesh(noseBridgeGeo, skinMat);
    bridge.position.set(0, 0.003, 0.111);
    bridge.rotation.x = -0.24;
    const tip = new THREE.Mesh(noseTipGeo, skinMat);
    tip.position.set(0, -0.018, 0.123);
    const lNostril = new THREE.Mesh(nostrilGeo, skinMat);
    lNostril.position.set(0.01, -0.022, 0.115);
    const rNostril = new THREE.Mesh(nostrilGeo, skinMat);
    rNostril.position.set(-0.01, -0.022, 0.115);
    faceCluster.add(bridge, tip, lNostril, rNostril);

    // Expressive Layered Eyes w/ Upper Eyelid Arc & Curved Brows
    [-1, 1].forEach((side) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.038, 0.016, 0.103);

      const sclera = new THREE.Mesh(scleraGeo, sharedMats.eyeWhite);
      sclera.scale.set(1.06, 0.56, 0.5);

      const iris = new THREE.Mesh(irisGeo, irisMat);
      iris.scale.set(0.9, 0.9, 0.5);
      iris.position.z = 0.007;

      const pupil = new THREE.Mesh(pupilGeo, sharedMats.pupilDark);
      pupil.scale.set(0.84, 0.84, 0.46);
      pupil.position.z = 0.01;

      const glint = new THREE.Mesh(glintGeo, sharedMats.glintWhite);
      glint.position.set(0.0025, 0.0025, 0.012);

      const upperLid = new THREE.Mesh(eyelidGeo, isFemale ? eyelashMat : skinMat);
      upperLid.scale.set(1.04, 0.52, 1.0);
      upperLid.position.set(0, 0.003, 0.006);

      const brow = new THREE.Mesh(browGeo, hairMat);
      brow.rotation.z = Math.PI * 0.5 + side * (isFemale ? -0.1 : -0.05);
      brow.position.set(0, 0.02, 0.006);

      eyeGroup.add(sclera, iris, pupil, glint, upperLid, brow);
      faceCluster.add(eyeGroup);
    });

    // Soft sculpted lips
    const upperLip = new THREE.Mesh(lipUpperGeo, lipMat);
    upperLip.rotation.z = Math.PI * 0.5;
    upperLip.position.set(0, -0.047, 0.109);
    const lowerLip = new THREE.Mesh(lipLowerGeo, lipMat);
    lowerLip.scale.set(1.05, 0.34, 0.58);
    lowerLip.position.set(0, -0.054, 0.109);
    faceCluster.add(upperLip, lowerLip);

    // Optional Facial Hair (blended w/ face canvas texture + tight jaw chin sculpt)
    if (facialHair === "trimmedBeard") {
      const beard = new THREE.Mesh(beardWrapGeo, hairMat);
      beard.scale.set(0.955 * jawWidth, 0.98, 0.96);
      beard.position.set(0, -0.021, 0.013);
      const stache = new THREE.Mesh(mustacheGeo, hairMat);
      stache.rotation.z = Math.PI * 0.5;
      stache.position.set(0, -0.039, 0.109);
      faceCluster.add(beard, stache);
    }

    if (hasGlasses) {
      const frameMat =
        glassesStyle === "gold" ? sharedMats.glassFrameGold : sharedMats.glassFrameDark;
      const lRim = new THREE.Mesh(glassRimGeo, frameMat);
      lRim.position.set(0.038, 0.016, 0.119);
      const rRim = new THREE.Mesh(glassRimGeo, frameMat);
      rRim.position.set(-0.038, 0.016, 0.119);
      const gBridge = new THREE.Mesh(glassBridgeGeo, frameMat);
      gBridge.position.set(0, 0.018, 0.121);
      const lArm = new THREE.Mesh(glassTempleGeo, frameMat);
      lArm.position.set(0.068, 0.018, 0.072);
      const rArm = new THREE.Mesh(glassTempleGeo, frameMat);
      rArm.position.set(-0.068, 0.018, 0.072);
      faceCluster.add(lRim, rRim, gBridge, lArm, rArm);
    }

    // Layered 3D Sculpted Hairstyles + Natural Sideburn Taper
    if (hairStyle === "guardCap") {
      const capBack = new THREE.Mesh(hairBackCrownGeo, hairMat);
      capBack.position.set(0, 0.018, -0.012);
      const capCrown = new THREE.Mesh(capCrownGeo, sharedMats.capBody);
      capCrown.position.set(0, 0.114, -0.004);
      const capBand = new THREE.Mesh(capBandGeo, sharedMats.buckleGold);
      capBand.position.set(0, 0.078, -0.002);
      const visor = new THREE.Mesh(capVisorGeo, sharedMats.shoeSoleDark);
      visor.position.set(0, 0.074, 0.042);
      visor.rotation.x = 0.16;
      faceCluster.add(capBack, capCrown, capBand, visor);
    } else {
      const cap = new THREE.Mesh(hairCapGeo, hairMat);
      cap.scale.set(0.915 * jawWidth, 1.035, 0.995);
      cap.position.set(0, 0.049, -0.017);
      cap.rotation.x = -0.22;

      const backCap = new THREE.Mesh(hairBackCrownGeo, hairMat);
      backCap.scale.set(0.935 * jawWidth, 1.06, 1.025);
      backCap.position.set(0, 0.027, -0.018);
      backCap.rotation.x = -0.18;

      const backNape = new THREE.Mesh(hairNapeGeo, hairMat);
      backNape.scale.set(0.82 * jawWidth, 0.72, 0.62);
      backNape.position.set(0, -0.024, -0.056);

      // Natural temple sideburns framing right in front of the ears (never piercing lower cheek)
      [-1, 1].forEach((side) => {
        const sb = new THREE.Mesh(sideburnGeo, hairMat);
        sb.scale.set(0.86, 0.78, 0.92);
        sb.position.set(side * 0.095 * jawWidth, 0.024, 0.002);
        sb.rotation.z = side * 0.05;
        faceCluster.add(sb);
      });
      faceCluster.add(cap, backCap, backNape);

      if (hairStyle === "pompadourWave") {
        const lockCenter = new THREE.Mesh(hairWaveGeo, hairMat);
        lockCenter.scale.set(0.95, 0.88, 0.94);
        lockCenter.rotation.set(0.32, 0.25, Math.PI * 0.42);
        lockCenter.position.set(0.008, 0.118, 0.018);
        const lockLeft = new THREE.Mesh(hairSideLockGeo, hairMat);
        lockLeft.scale.set(0.9, 0.72, 0.9);
        lockLeft.rotation.set(0.26, 0.18, Math.PI * 0.46);
        lockLeft.position.set(-0.018, 0.114, 0.014);
        const lockRight = new THREE.Mesh(hairSideLockGeo, hairMat);
        lockRight.scale.set(0.9, 0.72, 0.9);
        lockRight.rotation.set(0.3, 0.2, Math.PI * 0.4);
        lockRight.position.set(0.026, 0.112, 0.014);
        faceCluster.add(lockCenter, lockLeft, lockRight);
      } else if (hairStyle === "sidePart") {
        const partMain = new THREE.Mesh(hairWaveGeo, hairMat);
        partMain.scale.set(0.9, 0.84, 0.92);
        partMain.rotation.set(0.24, -0.22, Math.PI * 0.45);
        partMain.position.set(-0.01, 0.118, 0.012);
        const partSide = new THREE.Mesh(hairSideLockGeo, hairMat);
        partSide.scale.set(0.88, 0.74, 0.88);
        partSide.rotation.set(0.22, -0.18, Math.PI * 0.49);
        partSide.position.set(0.022, 0.113, 0.012);
        faceCluster.add(partMain, partSide);
      } else if (hairStyle === "texturedCurls") {
        const curlOffsets = [
          [0, 0.142, 0.012],
          [-0.042, 0.132, 0.016],
          [0.042, 0.132, 0.016],
          [-0.028, 0.136, -0.034],
          [0.028, 0.136, -0.034],
          [0, 0.122, 0.044],
        ];
        curlOffsets.forEach(([cx, cy, cz]) => {
          const curl = new THREE.Mesh(hairCurlGeo, hairMat);
          curl.position.set(cx, cy, cz);
          faceCluster.add(curl);
        });
      } else if (hairStyle === "croppedFade") {
        const topCrop = new THREE.Mesh(hairWaveGeo, hairMat);
        topCrop.scale.set(0.84, 0.78, 0.88);
        topCrop.rotation.set(0.15, 0, Math.PI * 0.5);
        topCrop.position.set(0, 0.124, -0.002);
        faceCluster.add(topCrop);
      } else if (hairStyle === "shoulderWaves") {
        [-1, 1].forEach((side) => {
          const curtain = new THREE.Mesh(hairCurtainGeo, hairMat);
          curtain.position.set(side * 0.092, -0.018, -0.018);
          curtain.rotation.set(0.08, 0, side * -0.14);
          const frontBang = new THREE.Mesh(hairSideLockGeo, hairMat);
          frontBang.scale.set(0.88, 0.78, 0.88);
          frontBang.position.set(side * 0.056, 0.096, 0.044);
          frontBang.rotation.set(0.35, side * -0.25, side * -0.58);
          faceCluster.add(curtain, frontBang);
        });
        const backDrape = new THREE.Mesh(hairCurtainGeo, hairMat);
        backDrape.scale.set(1.42, 0.96, 0.78);
        backDrape.position.set(0, -0.022, -0.094);
        faceCluster.add(backDrape);
      } else if (hairStyle === "sleekPonytail") {
        const ring = new THREE.Mesh(hairTieGeo, sharedMats.buckleGold);
        ring.position.set(0, 0.078, -0.116);
        ring.rotation.x = Math.PI * 0.35;
        const tail = new THREE.Mesh(hairCurtainGeo, hairMat);
        tail.scale.set(0.84, 1.05, 0.84);
        tail.position.set(0, -0.02, -0.145);
        tail.rotation.x = 0.32;
        faceCluster.add(ring, tail);
      } else if (hairStyle === "classicBun") {
        [-1, 1].forEach((side) => {
          const bang = new THREE.Mesh(hairSideLockGeo, hairMat);
          bang.scale.set(0.76, 0.74, 0.8);
          bang.position.set(side * 0.062, 0.086, 0.042);
          bang.rotation.set(0.35, 0, side * -0.52);
          faceCluster.add(bang);
        });
        const bun = new THREE.Mesh(hairBunGeo, hairMat);
        bun.position.set(0, 0.056, -0.142);
        faceCluster.add(bun);
      }
    }

    // 4. Flush Deltoid Arms & Sculpted 5-Finger Silhouette Hands
    const buildArm = (sideSign) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(sideSign * (shoulderHalfX - 0.006), 0.39, 0);

      const shoulder = new THREE.Mesh(shoulderGeo, finalSleeveMat);
      shoulder.scale.set(0.95 * widthScale, 0.92, 0.96);
      shoulder.position.y = 0.003;
      const upperArm = new THREE.Mesh(upperArmGeo, finalSleeveMat);
      upperArm.scale.set(widthScale, 1, widthScale);
      upperArm.castShadow = shadows;

      if (rolledSleeves) {
        const cuffRoll = new THREE.Mesh(sleeveCuffGeo, finalSleeveMat);
        cuffRoll.scale.set(widthScale * 1.04, 1, widthScale * 1.04);
        cuffRoll.position.y = -0.215;
        armPivot.add(cuffRoll);
      }

      const forearmPivot = new THREE.Group();
      forearmPivot.position.y = -0.228;

      const elbow = new THREE.Mesh(elbowGeo, finalForearmMat);
      elbow.scale.setScalar(widthScale);
      const forearm = new THREE.Mesh(forearmGeo, finalForearmMat);
      forearm.scale.set(widthScale, 1, widthScale);
      forearm.castShadow = shadows;

      if (!rolledSleeves) {
        const wristCuff = new THREE.Mesh(wristCuffGeo, finalSleeveMat);
        wristCuff.scale.set(widthScale, 1, widthScale);
        wristCuff.position.y = -0.195;
        forearmPivot.add(wristCuff);
      }

      if (hasWatch && sideSign === 1) {
        const watch = new THREE.Mesh(wristWatchGeo, sharedMats.buckleSilver);
        watch.position.y = -0.196;
        forearmPivot.add(watch);
      }

      // Sculpted Hand (rounded palm + angled thumb + stepped finger silhouettes)
      const handGroup = new THREE.Group();
      handGroup.position.set(0, -0.228, 0.006);

      const palm = new THREE.Mesh(palmGeo, skinMat);
      palm.scale.set(0.55 * widthScale, 0.9, 1.05);

      const thumb = new THREE.Mesh(thumbGeo, skinMat);
      thumb.position.set(sideSign * -0.005, -0.002, 0.028);
      thumb.rotation.x = 0.58;

      const indexFinger = new THREE.Mesh(fingerGeo, skinMat);
      indexFinger.position.set(0, -0.048, 0.014);
      const midFinger = new THREE.Mesh(fingerGeo, skinMat);
      midFinger.scale.y = 1.08;
      midFinger.position.set(0, -0.052, 0.001);
      const ringPinky = new THREE.Mesh(fingerGeo, skinMat);
      ringPinky.scale.set(1.15, 0.94, 1.35);
      ringPinky.position.set(0, -0.046, -0.014);

      handGroup.add(palm, thumb, indexFinger, midFinger, ringPinky);
      forearmPivot.add(elbow, forearm, handGroup);
      armPivot.add(shoulder, upperArm, forearmPivot);
      bodyPivot.add(armPivot);
      return { armPivot, forearmPivot };
    };

    const leftArm = buildArm(1);
    const rightArm = buildArm(-1);

    // 5. Tapered Trouser Legs w/ Ankle Cuff & Sculpted Leather Oxford Shoes
    const buildLeg = (sideSign) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(sideSign * hipHalfX, -0.08, 0);

      const thigh = new THREE.Mesh(thighGeo, finalPantsMat);
      thigh.scale.set(widthScale, 1, widthScale);
      thigh.castShadow = shadows;
      legPivot.add(thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.y = -0.35;
      legPivot.add(kneePivot);

      const knee = new THREE.Mesh(kneeGeo, finalPantsMat);
      knee.scale.set(widthScale, 1, widthScale);
      const shin = new THREE.Mesh(shinGeo, finalPantsMat);
      shin.scale.set(widthScale, 1, widthScale);
      shin.castShadow = shadows;

      const hem = new THREE.Mesh(trouserCuffGeo, finalPantsMat);
      hem.scale.set(widthScale, 1, widthScale);
      hem.position.y = -0.305;

      const ankle = new THREE.Mesh(sockAnkleGeo, sharedMats.sockDark);
      ankle.position.y = -0.325;

      // Sculpted Oxford Dress Shoe (beveled welt sole + almond vamp + contoured stacked heel)
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.348, 0.036);

      const sole = new THREE.Mesh(shoeSoleGeo, sharedMats.shoeSoleDark);
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1.0, 1.0, 0.25);
      sole.position.set(0, -0.015, 0.008);

      const vamp = new THREE.Mesh(shoeVampGeo, finalShoeMat);
      vamp.rotation.x = Math.PI / 2;
      vamp.scale.set(1.02, 1.04, 0.62);
      vamp.position.set(0, 0.006, 0.022);
      vamp.castShadow = shadows;

      const heel = new THREE.Mesh(shoeHeelGeo, sharedMats.shoeSoleDark);
      heel.position.set(0, -0.004, -0.056);
      heel.castShadow = shadows;

      shoeGroup.add(sole, vamp, heel);
      kneePivot.add(knee, shin, hem, ankle, shoeGroup);
      bodyPivot.add(legPivot);
      return { legPivot, kneePivot };
    };

    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);

    const interactiveParts = [torso, pelvis, cranium, jaw];
    if (interactionType) {
      interactiveParts.forEach((mesh) => {
        mesh.userData = { interactionType };
      });
    }

    return {
      root,
      bodyPivot,
      headPivot,
      leftArmPivot: leftArm.armPivot,
      rightArmPivot: rightArm.armPivot,
      leftForearmPivot: leftArm.forearmPivot,
      rightForearmPivot: rightArm.forearmPivot,
      leftLegPivot: leftLeg.legPivot,
      rightLegPivot: rightLeg.legPivot,
      leftKneePivot: leftLeg.kneePivot,
      rightKneePivot: rightLeg.kneePivot,
      interactiveParts,
      seated,
      standingY,
      seatedY,
      baseRotY: rotY,
      walkWeight: 0,
      walkPhase: 0,
      idlePhase,
      speed: 0,
      sitBlend: seated ? 1 : 0,
      greetWeight: 0,
      waveWeight: 0,
      role,
      patrolOffset,
      lookAtPos,
    };
  };

  return {
    createHuman,
    makeMat,
    sharedMats,
  };
}

/**
 * Shared lightweight animation helper for stationary ambient / consultative HQ staff.
 * Zero allocations per frame; breathes gently, tracks approaching visitors, and gives a
 * polite natural gesture/nod without disrupting navigation or animations.
 */
export function animateAmbientHuman(human, elapsed, dt, visitorPos, reducedMotion, options = {}) {
  if (!human) return;
  const greetRadius = options.greetRadius ?? 4.6;
  const phase = human.idlePhase || 0;
  const distToVisitor = visitorPos
    ? Math.hypot(visitorPos.x - human.root.position.x, visitorPos.z - human.root.position.z)
    : 99;
  const isGreeting = distToVisitor < greetRadius;
  human.greetWeight += ((isGreeting ? 1 : 0) - human.greetWeight) * Math.min(1, dt * 4.5);

  const idleBreath = reducedMotion ? 0 : Math.sin(elapsed * 2.0 + phase) * 0.007;
  human.bodyPivot.position.y = (human.seated ? human.seatedY : human.standingY) + idleBreath;

  let targetHeadYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.65 + phase) * 0.14;
  if (isGreeting && visitorPos) {
    const worldYaw = Math.atan2(
      visitorPos.x - human.root.position.x,
      visitorPos.z - human.root.position.z,
    );
    let relYaw = worldYaw - human.root.rotation.y;
    while (relYaw > Math.PI) relYaw -= Math.PI * 2;
    while (relYaw < -Math.PI) relYaw += Math.PI * 2;
    targetHeadYaw = Math.max(-0.6, Math.min(0.6, relYaw));
  }
  human.headPivot.rotation.y += (targetHeadYaw - human.headPivot.rotation.y) * Math.min(1, dt * 6);

  const idleSway = reducedMotion ? 0 : Math.sin(elapsed * 1.4 + phase) * 0.03;
  human.leftArmPivot.rotation.x += (-0.1 - idleSway - human.leftArmPivot.rotation.x) * Math.min(1, dt * 7);
  human.leftArmPivot.rotation.z = 0.05;
  human.leftForearmPivot.rotation.x += (-0.26 - human.leftForearmPivot.rotation.x) * Math.min(1, dt * 7);

  const waveOsc = reducedMotion ? 0 : Math.sin(elapsed * 3.8 + phase) * 0.12;
  const targetRightArmX = THREE.MathUtils.lerp(-0.1 + idleSway, -0.82 + waveOsc, human.greetWeight);
  const targetRightArmZ = THREE.MathUtils.lerp(-0.05, -0.18 - waveOsc * 0.35, human.greetWeight);
  const targetRightForeX = THREE.MathUtils.lerp(-0.26, -0.68 + waveOsc * 0.25, human.greetWeight);
  human.rightArmPivot.rotation.x += (targetRightArmX - human.rightArmPivot.rotation.x) * Math.min(1, dt * 8);
  human.rightArmPivot.rotation.z += (targetRightArmZ - human.rightArmPivot.rotation.z) * Math.min(1, dt * 8);
  human.rightForearmPivot.rotation.x +=
    (targetRightForeX - human.rightForearmPivot.rotation.x) * Math.min(1, dt * 8);
}
