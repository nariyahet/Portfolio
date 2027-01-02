import * as THREE from "three";

function shiftHexColor(hex, dr, dg, db) {
  const c = new THREE.Color(hex);
  c.r = Math.max(0, Math.min(1, c.r + dr));
  c.g = Math.max(0, Math.min(1, c.g + dg));
  c.b = Math.max(0, Math.min(1, c.b + db));
  return `#${c.getHexString()}`;
}

/**
 * Generates a single lightweight shared 64x64 radial contact-shadow texture
 * placed directly beneath character shoes for crisp floor grounding (zero shadow-map cost).
 */
function createContactShadowTexture(track) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0.0, "rgba(18, 16, 14, 0.34)");
  grad.addColorStop(0.55, "rgba(18, 16, 14, 0.16)");
  grad.addColorStop(1.0, "rgba(18, 16, 14, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared 3D Cartoon Character Factory (Recording 2 Visual Standard).
 * Unified smooth stylized cartoon proportions (~6.3 heads tall), single-piece sculpted
 * oval head (zero cranium/jaw seam), expressive friendly cartoon eyes & subtle smile,
 * flush volumetric matte hairstyles (zero floating cap gap), smooth seamless shoulders,
 * clean matte cartoon clothing shading, and crisp ground contact shadows across the HQ.
 */
export function createHumanRigFactory(quality, trackResource = (r) => r) {
  const shadows = Boolean(quality?.shadows);
  const seg = quality?.tier === "low" ? 12 : 16;
  const headSeg = quality?.tier === "low" ? 16 : 22;

  const track = (res) => (trackResource ? trackResource(res) : res);

  const contactShadowTex = createContactShadowTexture(track);
  const contactShadowGeo = track(new THREE.PlaneGeometry(0.68, 0.56));
  contactShadowGeo.rotateX(-Math.PI / 2);
  const contactShadowMat = contactShadowTex
    ? track(
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.9,
        }),
      )
    : null;

  // ========================
  // SMOOTH STYLIZED CARTOON TORSO, PELVIS & COLLARS
  // ========================
  const maleTorsoGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.148, 0.02),
        new THREE.Vector2(0.144, 0.11),
        new THREE.Vector2(0.156, 0.21),
        new THREE.Vector2(0.178, 0.31),
        new THREE.Vector2(0.194, 0.395),
        new THREE.Vector2(0.176, 0.442),
        new THREE.Vector2(0.098, 0.466),
        new THREE.Vector2(0.001, 0.47),
      ],
      seg,
    ),
  );

  const femaleTorsoGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.142, 0.02),
        new THREE.Vector2(0.124, 0.11),
        new THREE.Vector2(0.126, 0.2),
        new THREE.Vector2(0.154, 0.3),
        new THREE.Vector2(0.164, 0.39),
        new THREE.Vector2(0.148, 0.438),
        new THREE.Vector2(0.088, 0.464),
        new THREE.Vector2(0.001, 0.468),
      ],
      seg,
    ),
  );

  const pelvisGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, -0.092),
        new THREE.Vector2(0.144, -0.072),
        new THREE.Vector2(0.162, -0.016),
        new THREE.Vector2(0.154, 0.056),
        new THREE.Vector2(0.01, 0.066),
      ],
      seg,
    ),
  );

  const beltGeo = track(new THREE.CylinderGeometry(0.157, 0.159, 0.032, seg));
  const buckleGeo = track(new THREE.BoxGeometry(0.042, 0.034, 0.018));
  const shirtHemGeo = track(new THREE.TorusGeometry(0.149, 0.014, 6, seg));

  // Smooth cartoon neck & flush collars (zero floating collar wings)
  const neckGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.082, -0.025),
        new THREE.Vector2(0.062, 0.02),
        new THREE.Vector2(0.055, 0.07),
        new THREE.Vector2(0.058, 0.122),
      ],
      Math.max(10, seg - 2),
    ),
  );
  const crewNeckRimGeo = track(new THREE.TorusGeometry(0.078, 0.015, 7, seg));
  const standCollarGeo = track(
    new THREE.CylinderGeometry(0.072, 0.088, 0.046, seg, 1, true, Math.PI * 0.2, Math.PI * 1.6),
  );
  const collarFoldGeo = track(
    new THREE.TorusGeometry(0.076, 0.015, 6, seg, Math.PI * 1.56),
  );
  const placketGeo = track(new THREE.BoxGeometry(0.024, 0.3, 0.01));
  const lapelGeo = track(new THREE.BoxGeometry(0.044, 0.23, 0.014));
  const tieGeo = track(new THREE.BoxGeometry(0.036, 0.24, 0.013));
  const badgeGeo = track(new THREE.BoxGeometry(0.052, 0.056, 0.01));

  // ========================
  // SINGLE-PIECE SMOOTH 3D CARTOON HEAD, EXPRESSIVE EYES & SOFT SMILE
  // (Eliminates cranium/jaw seam, muddy chin shading, dot-eyes, and protruding nostrils)
  // ========================
  const cartoonHeadGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.002, -0.106),
        new THREE.Vector2(0.046, -0.098),
        new THREE.Vector2(0.086, -0.068),
        new THREE.Vector2(0.112, -0.022),
        new THREE.Vector2(0.123, 0.026),
        new THREE.Vector2(0.125, 0.068),
        new THREE.Vector2(0.116, 0.11),
        new THREE.Vector2(0.088, 0.14),
        new THREE.Vector2(0.042, 0.155),
        new THREE.Vector2(0.002, 0.158),
      ],
      headSeg,
    ),
  );
  const earGeo = track(new THREE.SphereGeometry(0.026, 10, 8));
  // Single clean subtle cartoon nose (no bulbous tip or separate nostril balls)
  const cartoonNoseGeo = track(new THREE.CapsuleGeometry(0.0105, 0.022, 5, 8));

  // Friendly expressive 3D cartoon eyes + crisp catchlight + clean arched brows + gentle smile
  const scleraGeo = track(new THREE.SphereGeometry(0.0205, 12, 10));
  const irisGeo = track(new THREE.SphereGeometry(0.0145, 10, 8));
  const pupilGeo = track(new THREE.SphereGeometry(0.0082, 8, 6));
  const glintGeo = track(new THREE.SphereGeometry(0.0036, 6, 6));
  const upperLashGeo = track(new THREE.TorusGeometry(0.0205, 0.0032, 6, 12, Math.PI * 0.92));
  const browGeo = track(new THREE.CapsuleGeometry(0.0056, 0.032, 5, 8));
  const smileGeo = track(new THREE.TorusGeometry(0.023, 0.0044, 6, 12, Math.PI * 0.72));

  // Eyeglasses
  const glassRimGeo = track(new THREE.TorusGeometry(0.023, 0.0032, 6, 14));
  const glassBridgeGeo = track(new THREE.BoxGeometry(0.016, 0.0036, 0.004));
  const glassTempleGeo = track(new THREE.BoxGeometry(0.0034, 0.0034, 0.098));

  // Flush sculpted cartoon beard & neat mustache hugging exact cartoonHeadGeo lower contour
  const beardWrapGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.002, -0.111),
        new THREE.Vector2(0.049, -0.102),
        new THREE.Vector2(0.091, -0.07),
        new THREE.Vector2(0.116, -0.026),
        new THREE.Vector2(0.114, -0.014),
      ],
      headSeg,
    ),
  );
  const mustacheGeo = track(new THREE.CapsuleGeometry(0.0068, 0.034, 5, 8));

  // ========================
  // CONCENTRIC MATCHED-CONTOUR 3D CARTOON HAIR SHELLS (ZERO FOREHEAD POKE-THROUGH / ZERO LUMPS)
  // Built directly from cartoonHeadGeo's exact profile at r + 0.011 so the skull can never clip through
  // ========================
  const hairCrownCapGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.118, 0.056),
        new THREE.Vector2(0.134, 0.068),
        new THREE.Vector2(0.137, 0.094),
        new THREE.Vector2(0.131, 0.122),
        new THREE.Vector2(0.106, 0.15),
        new THREE.Vector2(0.058, 0.166),
        new THREE.Vector2(0.002, 0.171),
      ],
      headSeg,
    ),
  );
  const hairBackCapGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.088, -0.048),
        new THREE.Vector2(0.112, -0.024),
        new THREE.Vector2(0.132, 0.018),
        new THREE.Vector2(0.137, 0.068),
        new THREE.Vector2(0.133, 0.112),
      ],
      headSeg,
      Math.PI * 0.5,
      Math.PI * 1.0,
    ),
  );
  const sideburnGeo = track(new THREE.CapsuleGeometry(0.012, 0.042, 5, 8));
  const hairWaveGeo = track(new THREE.CapsuleGeometry(0.036, 0.082, 6, 12));
  const hairSideLockGeo = track(new THREE.CapsuleGeometry(0.024, 0.085, 6, 10));
  const hairCurtainGeo = track(new THREE.CapsuleGeometry(0.042, 0.17, 6, 10));
  const hairCurlGeo = track(new THREE.SphereGeometry(0.031, 10, 8));
  const hairBunGeo = track(new THREE.SphereGeometry(0.058, 12, 10));
  const hairTieGeo = track(new THREE.TorusGeometry(0.026, 0.006, 6, 12));
  const capCrownGeo = track(new THREE.CylinderGeometry(0.126, 0.135, 0.072, seg));
  const capBandGeo = track(new THREE.CylinderGeometry(0.137, 0.137, 0.018, seg));
  const capVisorGeo = track(
    new THREE.CylinderGeometry(0.137, 0.144, 0.013, 12, 1, false, -Math.PI * 0.32, Math.PI * 0.64),
  );

  // ========================
  // SEAMLESS CARTOON ARMS, HANDS, TAPERED TROUSERS & STYLIZED SHOES/SNEAKERS
  // ========================
  const shoulderGeo = track(new THREE.SphereGeometry(0.046, 12, 10));
  const upperArmGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.037, -0.225),
        new THREE.Vector2(0.043, -0.11),
        new THREE.Vector2(0.046, -0.02),
        new THREE.Vector2(0.038, 0.022),
      ],
      Math.max(10, seg - 2),
    ),
  );
  const shortSleeveGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.046, -0.135),
        new THREE.Vector2(0.047, -0.06),
        new THREE.Vector2(0.047, -0.01),
        new THREE.Vector2(0.038, 0.024),
      ],
      Math.max(10, seg - 2),
    ),
  );
  const lowerBicepSkinGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.035, -0.225),
        new THREE.Vector2(0.038, -0.12),
        new THREE.Vector2(0.037, -0.09),
      ],
      Math.max(10, seg - 2),
    ),
  );
  const sleeveCuffGeo = track(new THREE.CylinderGeometry(0.043, 0.042, 0.034, 10));
  const wristCuffGeo = track(new THREE.CylinderGeometry(0.034, 0.035, 0.034, 10));
  const elbowGeo = track(new THREE.SphereGeometry(0.036, 10, 8));
  const forearmGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.028, -0.21),
        new THREE.Vector2(0.034, -0.1),
        new THREE.Vector2(0.037, -0.01),
        new THREE.Vector2(0.031, 0.015),
      ],
      Math.max(10, seg - 2),
    ),
  );
  const wristWatchGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.015, 10));
  const palmGeo = track(new THREE.CapsuleGeometry(0.025, 0.042, 6, 8));
  const thumbGeo = track(new THREE.CapsuleGeometry(0.0085, 0.025, 4, 6));
  const fingerGeo = track(new THREE.CapsuleGeometry(0.0068, 0.036, 4, 6));

  const thighGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.052, -0.35),
        new THREE.Vector2(0.064, -0.18),
        new THREE.Vector2(0.074, -0.03),
        new THREE.Vector2(0.062, 0.01),
      ],
      Math.max(10, seg - 2),
    ),
  );
  const kneeGeo = track(new THREE.SphereGeometry(0.051, 10, 8));
  const shinGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.039, -0.32),
        new THREE.Vector2(0.047, -0.15),
        new THREE.Vector2(0.052, -0.02),
        new THREE.Vector2(0.045, 0.01),
      ],
      Math.max(10, seg - 2),
    ),
  );
  const trouserCuffGeo = track(new THREE.CylinderGeometry(0.043, 0.044, 0.028, 10));
  const sockAnkleGeo = track(new THREE.CylinderGeometry(0.034, 0.033, 0.042, 8));

  const shoeSoleGeo = track(new THREE.CapsuleGeometry(0.04, 0.116, 6, 10));
  const shoeVampGeo = track(new THREE.CapsuleGeometry(0.037, 0.09, 6, 10));
  const shoeHeelGeo = track(new THREE.CylinderGeometry(0.036, 0.034, 0.03, 10));

  const sharedMats = {
    eyeWhite: track(new THREE.MeshStandardMaterial({ color: 0xfbfcfd, roughness: 0.25, metalness: 0.0 })),
    pupilDark: track(new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.18, metalness: 0.02 })),
    glintWhite: track(new THREE.MeshBasicMaterial({ color: 0xffffff })),
    beltLeatherDark: track(new THREE.MeshStandardMaterial({ color: 0x262220, roughness: 0.55, metalness: 0.06 })),
    beltLeatherCognac: track(new THREE.MeshStandardMaterial({ color: 0x7b472b, roughness: 0.52, metalness: 0.05 })),
    buckleGold: track(new THREE.MeshStandardMaterial({ color: 0xc8a87a, roughness: 0.3, metalness: 0.78 })),
    buckleSilver: track(new THREE.MeshStandardMaterial({ color: 0xd4dae0, roughness: 0.28, metalness: 0.8 })),
    badgeSilver: track(new THREE.MeshStandardMaterial({ color: 0xdce1e5, roughness: 0.32, metalness: 0.65 })),
    glassFrameGold: track(new THREE.MeshStandardMaterial({ color: 0xb89668, roughness: 0.3, metalness: 0.78 })),
    glassFrameDark: track(new THREE.MeshStandardMaterial({ color: 0x2b2826, roughness: 0.4, metalness: 0.38 })),
    shoeSoleDark: track(new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: 0.68, metalness: 0.04 })),
    shoeSoleCream: track(new THREE.MeshStandardMaterial({ color: 0xede8df, roughness: 0.72, metalness: 0.02 })),
    sockDark: track(new THREE.MeshStandardMaterial({ color: 0x252830, roughness: 0.86 })),
    capBody: track(new THREE.MeshStandardMaterial({ color: 0x2c323b, roughness: 0.68, metalness: 0.08 })),
  };

  // Soft matte cartoon material helper (clean smooth surfaces, zero noisy cloth pixel bump)
  const makeMat = (color, options = {}) =>
    track(
      new THREE.MeshStandardMaterial({
        color,
        roughness: options.cloth ? Math.max(0.74, options.roughness ?? 0.78) : (options.roughness ?? 0.72),
        metalness: options.cloth ? 0.02 : (options.metalness ?? 0.04),
      }),
    );

  const normalizeCartoonCloth = (mat) => {
    if (!mat || !mat.isMeshStandardMaterial) return mat;
    if (mat.roughness < 0.7) {
      mat.roughness = 0.76;
    }
    if (mat.metalness > 0.08) {
      mat.metalness = 0.03;
    }
    return mat;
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
      faceTone = 0xe6bc9b,
      lipColor = 0xc37568,
      hairColor = 0x261d18,
      eyeColor = 0x3b2a1f,
      hairStyle = gender === "female" ? "shoulderWaves" : "pompadourWave",
      facialHair = "none",
      hasGlasses = false,
      glassesStyle = "dark",
      hasWatch = true,
      hasTie = false,
      hasBlazer = false,
      casualCrew = false,
      shortSleeves = false,
      rolledSleeves = false,
      sneakerSole = false,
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
      seatedY = 0.545,
      idlePhase = 0,
      interactionType = null,
      role = "visitor",
      patrolOffset = 0,
      lookAtPos = null,
    } = config;

    const hairHex =
      typeof hairColor === "number" ? `#${new THREE.Color(hairColor).getHexString()}` : "#261d18";

    // Smooth matte warm cartoon skin (zero harsh shadows or chin smudge)
    const skinMat =
      customSkinMat || makeMat(faceTone, { roughness: 0.72, metalness: 0.0 });
    const hairMat =
      customHairMat || makeMat(hairColor, { roughness: 0.8, metalness: 0.02 });
    const eyelashMat = makeMat(shiftHexColor(hairHex, -0.1, -0.1, -0.1), { roughness: 0.7, metalness: 0.0 });
    const lipMat = makeMat(lipColor, { roughness: 0.64, metalness: 0.0 });
    const irisMat = makeMat(eyeColor, { roughness: 0.24, metalness: 0.04 });

    const finalShirtMat = normalizeCartoonCloth(
      shirtMat || makeMat(0xf0f2f5, { roughness: 0.78, cloth: true }),
    );
    const finalSleeveMat = normalizeCartoonCloth(sleeveMat || finalShirtMat);
    const exposedForearm = shortSleeves || rolledSleeves;
    const finalForearmMat = exposedForearm
      ? skinMat
      : normalizeCartoonCloth(forearmMat || finalSleeveMat);
    const finalPantsMat = normalizeCartoonCloth(
      pantsMat || makeMat(0x252c38, { roughness: 0.8, cloth: true }),
    );
    const finalShoeMat =
      shoeMat ||
      makeMat(beltTone === "cognac" ? 0x8b4a2b : 0x202228, {
        roughness: 0.52,
        metalness: 0.06,
      });
    const soleMat = sneakerSole ? sharedMats.shoeSoleCream : sharedMats.shoeSoleDark;
    const beltMat =
      beltTone === "cognac" ? sharedMats.beltLeatherCognac : sharedMats.beltLeatherDark;
    const buckleMat =
      beltTone === "cognac" ? sharedMats.buckleGold : sharedMats.buckleSilver;

    const root = new THREE.Group();
    root.position.set(x, y, z);
    root.rotation.y = rotY;
    root.scale.setScalar(heightScale);

    // Soft ground contact shadow disc directly beneath feet (grounds character cleanly on floor)
    let contactShadow = null;
    if (contactShadowMat) {
      contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
      contactShadow.position.set(0, 0.009, 0.02);
      contactShadow.visible = !seated;
      root.add(contactShadow);
    }

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = seated ? seatedY : standingY;
    root.add(bodyPivot);

    const isFemale = gender === "female";
    const widthScale = isFemale ? 0.91 : 1.0;
    const shoulderHalfX = isFemale ? 0.154 : 0.178;
    const hipHalfX = isFemale ? 0.092 : 0.098;

    // 1. Pelvis, Smooth Waistline & Optional Belt
    const pelvis = new THREE.Mesh(pelvisGeo, finalPantsMat);
    pelvis.scale.set(1.06 * widthScale, 1, 0.74);
    pelvis.position.y = -0.025;
    pelvis.castShadow = shadows;

    const waistFold = new THREE.Mesh(shirtHemGeo, finalShirtMat);
    waistFold.rotation.x = Math.PI / 2;
    waistFold.scale.set(1.02 * widthScale, 0.74, 0.96);
    waistFold.position.y = casualCrew ? 0.028 : 0.044;
    bodyPivot.add(pelvis, waistFold);

    if (!casualCrew) {
      const belt = new THREE.Mesh(beltGeo, beltMat);
      belt.scale.set(1.02 * widthScale, 1, 0.74);
      belt.position.y = 0.024;
      const buckle = new THREE.Mesh(buckleGeo, buckleMat);
      buckle.position.set(0, 0.024, 0.114);
      bodyPivot.add(belt, buckle);
    }

    // 2. Smooth Stylized Cartoon Torso & Flush Collar / Blazer Details
    const torso = new THREE.Mesh(isFemale ? femaleTorsoGeo : maleTorsoGeo, finalShirtMat);
    torso.scale.set(1.06 * widthScale, 1, 0.74);
    torso.position.y = 0.015;
    torso.castShadow = shadows;
    bodyPivot.add(torso);

    const collarInnerMat =
      hasBlazer || hasTie
        ? makeMat(0xf5f6f8, { roughness: 0.78, cloth: true })
        : finalShirtMat;

    if (casualCrew) {
      const crewRim = new THREE.Mesh(crewNeckRimGeo, finalShirtMat);
      crewRim.rotation.x = Math.PI / 2;
      crewRim.scale.set(1.04, 0.92, 1.0);
      crewRim.position.set(0, 0.456, 0.002);
      bodyPivot.add(crewRim);
    } else {
      const standCollar = new THREE.Mesh(standCollarGeo, collarInnerMat);
      standCollar.scale.set(1.0, 1, 0.88);
      standCollar.position.set(0, 0.464, -0.002);

      const collarFold = new THREE.Mesh(collarFoldGeo, collarInnerMat);
      collarFold.rotation.x = Math.PI / 2;
      collarFold.rotation.z = Math.PI * 0.72;
      collarFold.scale.set(1.02, 0.9, 1.04);
      collarFold.position.set(0, 0.476, -0.002);
      bodyPivot.add(standCollar, collarFold);
    }

    const chestSurfaceZ = isFemale ? 0.114 : 0.132;
    const chestSlopeX = isFemale ? 0.14 : 0.11;

    if (hasBlazer) {
      const chestV = new THREE.Mesh(placketGeo, collarInnerMat);
      chestV.scale.set(2.05, 0.52, 0.9);
      chestV.position.set(0, 0.312, chestSurfaceZ - 0.008);
      chestV.rotation.x = chestSlopeX;

      const lLapel = new THREE.Mesh(lapelGeo, finalShirtMat);
      lLapel.scale.set(0.84, 0.7, 0.84);
      lLapel.position.set(0.043 * widthScale, 0.314, chestSurfaceZ - 0.004);
      lLapel.rotation.set(chestSlopeX, 0.18, 0.24);

      const rLapel = new THREE.Mesh(lapelGeo, finalShirtMat);
      rLapel.scale.set(0.84, 0.7, 0.84);
      rLapel.position.set(-0.043 * widthScale, 0.314, chestSurfaceZ - 0.004);
      rLapel.rotation.set(chestSlopeX, -0.18, -0.24);
      bodyPivot.add(chestV, lLapel, rLapel);
    }

    if (hasTie) {
      const tie = new THREE.Mesh(tieGeo, tieMat || sharedMats.capBody);
      tie.scale.set(0.84, 0.8, 0.84);
      tie.position.set(0, 0.332, chestSurfaceZ + 0.008);
      tie.rotation.x = chestSlopeX;
      bodyPivot.add(tie);
    }

    if (hasBadge) {
      const badge = new THREE.Mesh(badgeGeo, sharedMats.badgeSilver);
      badge.position.set(-0.084 * widthScale, 0.31, 0.12);
      bodyPivot.add(badge);
    }

    // 3. Single-Piece Stylized 3D Cartoon Head, Friendly Eyes, Soft Smile & Seamless Hair
    const headPivot = new THREE.Group();
    headPivot.position.y = 0.476;
    bodyPivot.add(headPivot);

    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.set(0, -0.014, 0.002);
    headPivot.add(neck);

    // Subtle friendly cartoon head scale (+7% fuller oval silhouette matching Recording 2)
    const faceCluster = new THREE.Group();
    faceCluster.position.set(0, 0.158, 0.008);
    faceCluster.scale.setScalar(1.065);
    headPivot.add(faceCluster);

    const headMesh = new THREE.Mesh(cartoonHeadGeo, skinMat);
    headMesh.scale.set(0.95 * jawWidth, 1.0, 0.96);
    headMesh.castShadow = shadows;
    faceCluster.add(headMesh);

    // Rounded cartoon ears tucked cleanly into the head sides
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.scale.set(0.32, 0.82, 0.5);
      ear.position.set(side * 0.114 * jawWidth, 0.012, -0.006);
      ear.rotation.y = side * -0.15;
      faceCluster.add(ear);
    });

    // Clean, subtle single-piece cartoon nose
    const nose = new THREE.Mesh(cartoonNoseGeo, skinMat);
    nose.position.set(0, -0.006, 0.118);
    nose.rotation.x = -0.26;
    faceCluster.add(nose);

    // Expressive, friendly 3D cartoon eyes + glossy catchlights + arched brows
    [-1, 1].forEach((side) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.041 * jawWidth, 0.022, 0.109);
      eyeGroup.rotation.y = side * 0.14;

      const sclera = new THREE.Mesh(scleraGeo, sharedMats.eyeWhite);
      sclera.scale.set(1.02, 0.92, 0.44);

      const iris = new THREE.Mesh(irisGeo, irisMat);
      iris.scale.set(0.95, 0.98, 0.42);
      iris.position.set(0, -0.001, 0.0065);

      const pupil = new THREE.Mesh(pupilGeo, sharedMats.pupilDark);
      pupil.scale.set(0.9, 0.94, 0.4);
      pupil.position.set(0, -0.001, 0.01);

      const glint = new THREE.Mesh(glintGeo, sharedMats.glintWhite);
      glint.position.set(0.004, 0.0042, 0.0125);

      const upperLash = new THREE.Mesh(upperLashGeo, isFemale ? eyelashMat : hairMat);
      upperLash.scale.set(1.02, 0.84, 0.72);
      upperLash.position.set(0, 0.003, 0.005);

      const brow = new THREE.Mesh(browGeo, hairMat);
      brow.rotation.z = Math.PI * 0.5 + side * (isFemale ? -0.1 : -0.06);
      brow.position.set(0, 0.027, 0.005);

      eyeGroup.add(sclera, iris, pupil, glint, upperLash, brow);
      faceCluster.add(eyeGroup);
    });

    // Warm friendly upturned cartoon smile arc
    const smile = new THREE.Mesh(smileGeo, lipMat);
    smile.rotation.z = Math.PI * 1.14;
    smile.scale.set(1.0, 0.78, 0.65);
    smile.position.set(0, -0.044, 0.11);
    faceCluster.add(smile);

    // Optional flush cartoon beard & mustache (e.g. Boss / CEO)
    if (facialHair === "trimmedBeard") {
      const beard = new THREE.Mesh(beardWrapGeo, hairMat);
      beard.scale.set(0.955 * jawWidth, 0.99, 0.965);
      beard.position.set(0, -0.003, 0.003);
      const stache = new THREE.Mesh(mustacheGeo, hairMat);
      stache.rotation.z = Math.PI * 0.5;
      stache.position.set(0, -0.036, 0.114);
      faceCluster.add(beard, stache);
    }

    if (hasGlasses) {
      const frameMat =
        glassesStyle === "gold" ? sharedMats.glassFrameGold : sharedMats.glassFrameDark;
      const lRim = new THREE.Mesh(glassRimGeo, frameMat);
      lRim.position.set(0.041 * jawWidth, 0.022, 0.125);
      const rRim = new THREE.Mesh(glassRimGeo, frameMat);
      rRim.position.set(-0.041 * jawWidth, 0.022, 0.125);
      const gBridge = new THREE.Mesh(glassBridgeGeo, frameMat);
      gBridge.position.set(0, 0.024, 0.126);
      const lArm = new THREE.Mesh(glassTempleGeo, frameMat);
      lArm.position.set(0.072 * jawWidth, 0.024, 0.078);
      const rArm = new THREE.Mesh(glassTempleGeo, frameMat);
      rArm.position.set(-0.072 * jawWidth, 0.024, 0.078);
      faceCluster.add(lRim, rRim, gBridge, lArm, rArm);
    }

    // Flush Concentric Sculpted 3D Cartoon Hairstyles (Zero Forehead Poke-Through / Zero Lumps)
    if (hairStyle === "guardCap") {
      const capBack = new THREE.Mesh(hairBackCapGeo, hairMat);
      capBack.scale.set(0.95 * jawWidth, 1.0, 0.96);
      const capCrown = new THREE.Mesh(capCrownGeo, sharedMats.capBody);
      capCrown.position.set(0, 0.132, -0.002);
      const capBand = new THREE.Mesh(capBandGeo, sharedMats.buckleGold);
      capBand.position.set(0, 0.096, 0.0);
      const visor = new THREE.Mesh(capVisorGeo, sharedMats.shoeSoleDark);
      visor.position.set(0, 0.092, 0.046);
      visor.rotation.x = 0.16;
      faceCluster.add(capBack, capCrown, capBand, visor);
    } else {
      const crownCap = new THREE.Mesh(hairCrownCapGeo, hairMat);
      crownCap.scale.set(0.955 * jawWidth, 1.0, 0.965);
      crownCap.rotation.x = -0.11;
      crownCap.position.set(0, 0.004, -0.003);

      const backCap = new THREE.Mesh(hairBackCapGeo, hairMat);
      backCap.scale.set(0.955 * jawWidth, 1.0, 0.965);

      [-1, 1].forEach((side) => {
        const sb = new THREE.Mesh(sideburnGeo, hairMat);
        sb.scale.set(0.88, 0.86, 0.9);
        sb.position.set(side * 0.111 * jawWidth, 0.036, 0.006);
        sb.rotation.z = side * 0.04;
        faceCluster.add(sb);
      });
      faceCluster.add(crownCap, backCap);

      if (hairStyle === "pompadourWave") {
        const lockCenter = new THREE.Mesh(hairWaveGeo, hairMat);
        lockCenter.scale.set(1.06, 0.92, 0.92);
        lockCenter.rotation.set(0.18, 0.12, Math.PI * 0.46);
        lockCenter.position.set(0.004, 0.146, 0.022);
        const lockFront = new THREE.Mesh(hairSideLockGeo, hairMat);
        lockFront.scale.set(0.92, 0.88, 0.84);
        lockFront.rotation.set(0.24, 0.08, Math.PI * 0.49);
        lockFront.position.set(-0.008, 0.128, 0.062);
        faceCluster.add(lockCenter, lockFront);
      } else if (hairStyle === "sidePart") {
        const partMain = new THREE.Mesh(hairWaveGeo, hairMat);
        partMain.scale.set(1.04, 0.9, 0.9);
        partMain.rotation.set(0.16, -0.1, Math.PI * 0.48);
        partMain.position.set(-0.006, 0.144, 0.02);
        const frontSweep = new THREE.Mesh(hairSideLockGeo, hairMat);
        frontSweep.scale.set(0.86, 0.84, 0.8);
        frontSweep.rotation.set(0.22, -0.12, Math.PI * 0.51);
        frontSweep.position.set(0.008, 0.122, 0.068);
        faceCluster.add(partMain, frontSweep);
      } else if (hairStyle === "texturedCurls") {
        const curlOffsets = [
          [0, 0.162, 0.014],
          [-0.044, 0.15, 0.02],
          [0.044, 0.15, 0.02],
          [-0.032, 0.152, -0.028],
          [0.032, 0.152, -0.028],
          [0, 0.14, 0.052],
        ];
        curlOffsets.forEach(([cx, cy, cz]) => {
          const curl = new THREE.Mesh(hairCurlGeo, hairMat);
          curl.position.set(cx, cy, cz);
          faceCluster.add(curl);
        });
      } else if (hairStyle === "croppedFade") {
        const topCrop = new THREE.Mesh(hairWaveGeo, hairMat);
        topCrop.scale.set(0.92, 0.84, 0.88);
        topCrop.rotation.set(0.12, 0, Math.PI * 0.5);
        topCrop.position.set(0, 0.148, 0.01);
        faceCluster.add(topCrop);
      } else if (hairStyle === "shoulderWaves") {
        [-1, 1].forEach((side) => {
          const curtain = new THREE.Mesh(hairCurtainGeo, hairMat);
          curtain.position.set(side * 0.104, -0.018, -0.016);
          curtain.rotation.set(0.08, 0, side * -0.1);
          faceCluster.add(curtain);
        });
        const backDrape = new THREE.Mesh(hairCurtainGeo, hairMat);
        backDrape.scale.set(1.48, 0.98, 0.78);
        backDrape.position.set(0, -0.02, -0.098);
        faceCluster.add(backDrape);
      } else if (hairStyle === "sleekPonytail") {
        const ring = new THREE.Mesh(hairTieGeo, sharedMats.buckleGold);
        ring.position.set(0, 0.082, -0.128);
        ring.rotation.x = Math.PI * 0.35;
        const tail = new THREE.Mesh(hairCurtainGeo, hairMat);
        tail.scale.set(0.86, 1.04, 0.86);
        tail.position.set(0, -0.016, -0.156);
        tail.rotation.x = 0.28;
        faceCluster.add(ring, tail);
      } else if (hairStyle === "classicBun") {
        const bun = new THREE.Mesh(hairBunGeo, hairMat);
        bun.position.set(0, 0.082, -0.144);
        const bunTie = new THREE.Mesh(hairTieGeo, sharedMats.buckleGold);
        bunTie.position.set(0, 0.082, -0.122);
        bunTie.rotation.x = Math.PI * 0.42;
        faceCluster.add(bun, bunTie);
      }
    }

    // 4. Seamless Cartoon Arms & Sculpted Stylized Hands (no doll-joint balls)
    const buildArm = (sideSign) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(sideSign * (shoulderHalfX - 0.008), 0.39, 0);

      const shoulder = new THREE.Mesh(shoulderGeo, finalSleeveMat);
      shoulder.scale.set(0.92 * widthScale, 0.9, 0.94);
      shoulder.position.set(sideSign * -0.008, 0.004, 0);

      if (shortSleeves) {
        const sleeveCap = new THREE.Mesh(shortSleeveGeo, finalSleeveMat);
        sleeveCap.scale.set(widthScale, 1, widthScale);
        sleeveCap.castShadow = shadows;
        const bareBicep = new THREE.Mesh(lowerBicepSkinGeo, skinMat);
        bareBicep.scale.set(widthScale, 1, widthScale);
        bareBicep.castShadow = shadows;
        armPivot.add(shoulder, sleeveCap, bareBicep);
      } else {
        const upperArm = new THREE.Mesh(upperArmGeo, finalSleeveMat);
        upperArm.scale.set(widthScale, 1, widthScale);
        upperArm.castShadow = shadows;
        armPivot.add(shoulder, upperArm);
        if (rolledSleeves) {
          const cuffRoll = new THREE.Mesh(sleeveCuffGeo, finalSleeveMat);
          cuffRoll.scale.set(widthScale * 1.03, 1, widthScale * 1.03);
          cuffRoll.position.y = -0.215;
          armPivot.add(cuffRoll);
        }
      }

      const forearmPivot = new THREE.Group();
      forearmPivot.position.y = -0.228;

      const elbow = new THREE.Mesh(elbowGeo, finalForearmMat);
      elbow.scale.setScalar(widthScale);
      const forearm = new THREE.Mesh(forearmGeo, finalForearmMat);
      forearm.scale.set(widthScale, 1, widthScale);
      forearm.castShadow = shadows;

      if (!exposedForearm) {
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

      const handGroup = new THREE.Group();
      handGroup.position.set(0, -0.226, 0.006);

      const palm = new THREE.Mesh(palmGeo, skinMat);
      palm.scale.set(0.58 * widthScale, 0.9, 1.04);

      const thumb = new THREE.Mesh(thumbGeo, skinMat);
      thumb.position.set(sideSign * -0.005, -0.002, 0.028);
      thumb.rotation.x = 0.56;

      const indexFinger = new THREE.Mesh(fingerGeo, skinMat);
      indexFinger.position.set(0, -0.046, 0.014);
      const midFinger = new THREE.Mesh(fingerGeo, skinMat);
      midFinger.scale.y = 1.06;
      midFinger.position.set(0, -0.05, 0.001);
      const ringPinky = new THREE.Mesh(fingerGeo, skinMat);
      ringPinky.scale.set(1.15, 0.92, 1.35);
      ringPinky.position.set(0, -0.044, -0.014);

      handGroup.add(palm, thumb, indexFinger, midFinger, ringPinky);
      forearmPivot.add(elbow, forearm, handGroup);
      armPivot.add(forearmPivot);
      bodyPivot.add(armPivot);
      return { armPivot, forearmPivot };
    };

    const leftArm = buildArm(1);
    const rightArm = buildArm(-1);

    // 5. Tapered Cartoon Trouser Legs & Stylized Shoes / Sneakers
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

      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.348, 0.036);

      const sole = new THREE.Mesh(shoeSoleGeo, soleMat);
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1.0, 1.0, 0.28);
      sole.position.set(0, -0.015, 0.008);

      const vamp = new THREE.Mesh(shoeVampGeo, finalShoeMat);
      vamp.rotation.x = Math.PI / 2;
      vamp.scale.set(1.02, 1.04, 0.64);
      vamp.position.set(0, 0.006, 0.022);
      vamp.castShadow = shadows;

      const heel = new THREE.Mesh(shoeHeelGeo, soleMat);
      heel.position.set(0, -0.004, -0.056);
      heel.castShadow = shadows;

      shoeGroup.add(sole, vamp, heel);
      kneePivot.add(knee, shin, hem, ankle, shoeGroup);
      bodyPivot.add(legPivot);
      return { legPivot, kneePivot };
    };

    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);

    const interactiveParts = [torso, pelvis, headMesh];
    if (interactionType) {
      interactiveParts.forEach((mesh) => {
        mesh.userData = { interactionType };
      });
    }

    return {
      root,
      bodyPivot,
      headPivot,
      contactShadow,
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
      floorY: y,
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
  if (human.contactShadow) {
    human.contactShadow.visible = !human.seated;
  }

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
