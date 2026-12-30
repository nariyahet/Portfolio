import * as THREE from "three";
import { createRoundedSlabGeometry } from "../../shared/furniture/createLuxuryFurniture";

function wrapCanvasText(c, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || "").split(/\s+/);
  let line = "";
  let lineCount = 0;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (c.measureText(testLine).width > maxWidth && line) {
      c.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount += 1;
      if (lineCount >= maxLines - 1) {
        const rest = words.slice(i).join(" ");
        let trimmed = rest;
        while (c.measureText(`${trimmed}...`).width > maxWidth && trimmed.length > 4) {
          trimmed = trimmed.slice(0, -1);
        }
        c.fillText(
          trimmed === rest ? rest : `${trimmed}...`,
          x,
          y + lineCount * lineHeight,
        );
        return lineCount + 1;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    c.fillText(line, x, y + lineCount * lineHeight);
    lineCount += 1;
  }
  return lineCount;
}

function drawFallbackPreview(c, x, y, w, h, title) {
  c.fillStyle = "#191c22";
  c.fillRect(x, y, w, h);

  c.fillStyle = "#232830";
  c.fillRect(x + 24, y + 24, w - 48, 52);
  c.fillStyle = "#d9c29c";
  c.font = "bold 24px Arial, sans-serif";
  c.fillText(`${title} — UI Preview`, x + 42, y + 57);

  const cards = [0, 1, 2];
  cards.forEach((idx) => {
    c.fillStyle = "#222730";
    c.fillRect(x + 24 + idx * ((w - 72) / 3 + 12), y + 96, (w - 72) / 3, 108);
    c.fillStyle = idx === 0 ? "#c9a876" : "#6b7280";
    c.fillRect(x + 24 + idx * ((w - 72) / 3 + 12), y + 96, (w - 72) / 3, 6);
  });

  c.fillStyle = "#222730";
  c.fillRect(x + 24, y + 224, w - 48, h - 248);
  for (let b = 0; b < 9; b += 1) {
    const bh = 46 + ((b * 37) % 105);
    c.fillStyle = b % 2 === 0 ? "#c9a876" : "#4b5563";
    c.fillRect(x + 48 + b * 60, y + h - 46 - bh, 34, bh);
  }
}

function createControlButtonTexture(track, label, bgHex = "#181a1f", textHex = "#f3e5cc", borderHex = "#b8965e") {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const c = canvas.getContext("2d");
  if (!c) return null;

  c.fillStyle = bgHex;
  c.fillRect(0, 0, 256, 96);
  c.strokeStyle = borderHex;
  c.lineWidth = 4;
  c.strokeRect(4, 4, 248, 88);

  c.fillStyle = textHex;
  c.font = "bold 28px Arial, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(label, 128, 49, 232);

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Replaces the East Wing project kiosks cleanly with a Luxury Executive Project
 * Presentation Boardroom: dark walnut table w/ black marble inlay, 10 high-back
 * charcoal leather executive chairs, walnut wall panels, warm linear lighting, and
 * one giant 4K presentation TV cycling through actual portfolio screenshots & data.
 */
export function buildProjectBoardroom({
  scene,
  furniture,
  mats,
  track,
  quality,
  projects,
  panelMeshes,
}) {
  const boardroomGroup = new THREE.Group();
  boardroomGroup.name = "executive-project-boardroom";
  scene.add(boardroomGroup);

  const interactiveMeshes = [];

  // ========================
  // 1. EXECUTIVE BOARDROOM MATERIALS (Dark Walnut, Black Marble, Charcoal Leather, Champagne Gold)
  // ========================
  const walnutMat = furniture.makeWoodMat(0x493020, 0x26170e, 0.44);
  const darkWalnutPanelMat = furniture.makeWoodMat(0x3a2518, 0x1e120a, 0.52);
  const champagneGoldMat = furniture.makeMetalMat(0xc5a477, 0.3, 0.82);
  const brushedBronzeMat = furniture.makeMetalMat(0x6e523a, 0.38, 0.72);
  const blackMarbleMat = furniture.makeMarbleMat(0x191b1f, 0x353942, 0.22);
  const matteBlackMetalMat = furniture.makeMetalMat(0x17191d, 0.38, 0.68);
  const charcoalShellMat = furniture.makeMetalMat(0x202329, 0.42, 0.48);
  const blackLeatherMat = furniture.makeLeatherMat(0x1f2228, 0.56);
  const boardroomRugMat = furniture.makeFabricMat(0x23252a, 0x16181c, 0.9);
  const warmCoveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffefd6,
      emissive: 0xffce88,
      emissiveIntensity: 1.35,
      roughness: 0.32,
    }),
  );

  const addBoardBox = (w, h, d, x, y, z, mat, cast = false, receive = true) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    boardroomGroup.add(mesh);
    return mesh;
  };

  // ========================
  // 2. LUXURY FLOOR RUG, WALNUT FEATURE WALL & ARCHITECTURAL CEILING COFFER
  // ========================
  const centerX = 8.45;
  const centerZ = -1.35;

  // Boardroom area rug w/ slim Champagne-Gold metallic border
  addBoardBox(6.48, 0.022, 8.08, centerX, 0.172, centerZ, champagneGoldMat, false, true);
  addBoardBox(6.28, 0.028, 7.88, centerX, 0.178, centerZ, boardroomRugMat, false, true);

  // Main East Presentation Feature Wall (x = 13.66, z in [-5.85..+3.15])
  addBoardBox(0.12, 3.68, 9.1, 13.67, 2.0, centerZ, charcoalShellMat, false, true);
  // Dark Walnut vertical acoustic slat wings left & right of central presentation panel
  for (let s = 0; s < 10; s += 1) {
    addBoardBox(0.06, 3.5, 0.14, 13.59, 1.98, -5.68 + s * 0.21, walnutMat, false, true);
    addBoardBox(0.06, 3.5, 0.14, 13.59, 1.98, 1.2 + s * 0.21, walnutMat, false, true);
  }
  // Center Walnut Feature Backing & Champagne-Gold Vertical Reveals framing Giant 4K TV
  addBoardBox(0.05, 3.56, 4.92, 13.6, 2.0, centerZ, darkWalnutPanelMat, false, true);
  addBoardBox(0.07, 3.56, 0.05, 13.57, 2.0, -3.82, champagneGoldMat, false, false);
  addBoardBox(0.07, 3.56, 0.05, 13.57, 2.0, 1.12, champagneGoldMat, false, false);
  // Base skirting & subtle top wall-washer cove light strip
  addBoardBox(0.14, 0.14, 9.1, 13.61, 0.23, centerZ, champagneGoldMat, false, true);
  addBoardBox(0.08, 0.05, 5.2, 13.54, 3.74, centerZ, warmCoveMat, false, false);

  // Ceiling Walnut Canopy & Dual Suspended Linear Champagne-Gold LED Pendants
  addBoardBox(4.4, 0.08, 6.9, 8.35, 3.84, centerZ, darkWalnutPanelMat, false, false);
  addBoardBox(4.48, 0.03, 6.98, 8.35, 3.8, centerZ, champagneGoldMat, false, false);
  [-0.55, 0.55].forEach((offsetX) => {
    addBoardBox(0.11, 0.055, 4.4, 8.35 + offsetX, 3.22, centerZ, brushedBronzeMat, false, false);
    addBoardBox(0.06, 0.024, 4.28, 8.35 + offsetX, 3.19, centerZ, warmCoveMat, false, false);
    addBoardBox(0.02, 0.56, 0.02, 8.35 + offsetX, 3.52, centerZ - 1.7, brushedBronzeMat, false, false);
    addBoardBox(0.02, 0.56, 0.02, 8.35 + offsetX, 3.52, centerZ + 1.7, brushedBronzeMat, false, false);
  });

  const boardroomLight = new THREE.PointLight(
    0xffe6c7,
    quality.tier === "low" ? 9 : 12,
    14,
    1.45,
  );
  boardroomLight.position.set(10.2, 3.18, centerZ);
  boardroomGroup.add(boardroomLight);

  // ========================
  // 3. ONE GRAND RECTANGULAR DARK WALNUT & BLACK MARBLE CONFERENCE TABLE (x = 8.35, z = -1.35)
  // ========================
  const { primaryMesh: _confTableTop } = furniture.buildConferenceTable({
    x: 8.35,
    y: 0.16,
    z: centerZ,
    rotY: Math.PI / 2,
    width: 5.4,
    depth: 2.08,
    height: 0.74,
    cornerRadius: 0.24,
    topMat: walnutMat,
    trimMat: champagneGoldMat,
    pedestalMat: walnutMat,
    inlayMat: blackMarbleMat,
    castShadow: true,
    parent: boardroomGroup,
  });

  // Minimalist Executive Conference Tabletop Audio Hub & Matte Coaster Details
  const audioHub = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.21, 0.04, 18)),
    matteBlackMetalMat,
  );
  audioHub.position.set(8.35, 0.97, centerZ);
  const hubRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.16, 0.01, 6, 20)),
    champagneGoldMat,
  );
  hubRing.rotation.x = Math.PI / 2;
  hubRing.position.set(8.35, 0.99, centerZ);
  boardroomGroup.add(audioHub, hubRing);

  // ========================
  // 4. 10 BLACK LEATHER EXECUTIVE MEETING CHAIRS AROUND TABLE
  // ========================
  const chairZOffsets = [-1.8, -0.6, 0.6, 1.8];
  const chairs = [];
  chairZOffsets.forEach((dz) => {
    // 4 West Chairs facing +X straight at the 4K Presentation TV
    chairs.push(
      furniture.buildExecutiveChair({
        x: 6.72,
        y: 0.16,
        z: centerZ + dz,
        rotY: Math.PI / 2,
        outerMat: matteBlackMetalMat,
        cushionMat: blackLeatherMat,
        metalMat: champagneGoldMat,
        highBack: true,
        castShadow: false,
        parent: boardroomGroup,
      }),
    );
    // 4 East Chairs facing -X across conference table
    chairs.push(
      furniture.buildExecutiveChair({
        x: 9.98,
        y: 0.16,
        z: centerZ + dz,
        rotY: -Math.PI / 2,
        outerMat: matteBlackMetalMat,
        cushionMat: blackLeatherMat,
        metalMat: champagneGoldMat,
        highBack: true,
        castShadow: false,
        parent: boardroomGroup,
      }),
    );
  });
  // Head Chairs North & South (Total = 10 Executive Chairs)
  chairs.push(
    furniture.buildExecutiveChair({
      x: 8.35,
      y: 0.16,
      z: centerZ + 3.25,
      rotY: Math.PI,
      outerMat: matteBlackMetalMat,
      cushionMat: blackLeatherMat,
      metalMat: champagneGoldMat,
      highBack: true,
      castShadow: false,
      parent: boardroomGroup,
    }),
    furniture.buildExecutiveChair({
      x: 8.35,
      y: 0.16,
      z: centerZ - 3.25,
      rotY: 0,
      outerMat: matteBlackMetalMat,
      cushionMat: blackLeatherMat,
      metalMat: champagneGoldMat,
      highBack: true,
      castShadow: false,
      parent: boardroomGroup,
    }),
  );

  // ========================
  // 5. GIANT WALL-MOUNTED 4K PRESENTATION TV + CREDENZA CONSOLE + INTERACTIVE PROJECT SLIDES
  // ========================
  // Floating Dark Walnut & Black Marble Credenza Console below Presentation TV
  const credenzaGroup = new THREE.Group();
  credenzaGroup.position.set(13.24, 0.16, centerZ);
  boardroomGroup.add(credenzaGroup);

  const credBase = new THREE.Mesh(
    track(createRoundedSlabGeometry(0.48, 4.1, 0.08, 0.04, 0.01, 4, 1)),
    matteBlackMetalMat,
  );
  credBase.position.y = 0.04;
  const credBody = new THREE.Mesh(
    track(createRoundedSlabGeometry(0.54, 4.3, 0.48, 0.05, 0.015, 4, 1)),
    walnutMat,
  );
  credBody.position.y = 0.32;
  credBody.castShadow = quality.shadows;
  const credTop = new THREE.Mesh(
    track(createRoundedSlabGeometry(0.58, 4.38, 0.05, 0.06, 0.014, 4, 1)),
    blackMarbleMat,
  );
  credTop.position.y = 0.58;
  credenzaGroup.add(credBase, credBody, credTop);

  // 4K Wall Presentation Display Enclosure (x = 13.48, y = 2.12, z = -1.35, facing -X)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(13.48, 2.12, centerZ);
  tvGroup.rotation.y = -Math.PI / 2;
  boardroomGroup.add(tvGroup);

  const tvOuterRim = new THREE.Mesh(
    track(createRoundedSlabGeometry(4.78, 2.74, 0.06, 0.06, 0.012, 4, 1)),
    champagneGoldMat,
  );
  tvOuterRim.rotation.x = Math.PI / 2;
  tvOuterRim.position.z = -0.025;

  const tvBezel = new THREE.Mesh(
    track(createRoundedSlabGeometry(4.72, 2.68, 0.075, 0.05, 0.012, 4, 1)),
    matteBlackMetalMat,
  );
  tvBezel.rotation.x = Math.PI / 2;
  tvBezel.castShadow = quality.shadows;

  // Dynamic 1280x720 Presentation Screen CanvasTexture using REAL project data & PNG assets
  const slideList = Array.isArray(projects) && projects.length > 0 ? projects : [];
  let activeSlideIndex = 0;

  const tvCanvas = document.createElement("canvas");
  tvCanvas.width = 1280;
  tvCanvas.height = 720;
  const tvCtx = tvCanvas.getContext("2d");
  const tvTexture = track(new THREE.CanvasTexture(tvCanvas));
  tvTexture.colorSpace = THREE.SRGBColorSpace;

  const loadedImages = new Map();
  const renderTvSlide = () => {
    if (!tvCtx || slideList.length === 0) return;
    const project = slideList[activeSlideIndex] || slideList[0];

    // Deep luxury boardroom dark canvas background
    const bg = tvCtx.createLinearGradient(0, 0, 1280, 720);
    bg.addColorStop(0, "#111317");
    bg.addColorStop(0.55, "#181b21");
    bg.addColorStop(1, "#121316");
    tvCtx.fillStyle = bg;
    tvCtx.fillRect(0, 0, 1280, 720);

    // Subtle champagne-gold border frame
    tvCtx.strokeStyle = "rgba(197, 164, 119, 0.45)";
    tvCtx.lineWidth = 4;
    tvCtx.strokeRect(18, 18, 1244, 684);

    // Header Bar
    tvCtx.fillStyle = "#1b1e25";
    tvCtx.fillRect(20, 20, 1240, 74);
    tvCtx.fillStyle = "#c5a477";
    tvCtx.font = "bold 20px Arial, sans-serif";
    tvCtx.textAlign = "left";
    tvCtx.textBaseline = "middle";
    tvCtx.fillText("HETNARIYA.DEV · EXECUTIVE PROJECT PRESENTATION", 52, 57);

    // Slide Counter & Type Pill
    tvCtx.textAlign = "right";
    tvCtx.fillStyle = "#e5dccd";
    tvCtx.font = "bold 22px Arial, sans-serif";
    tvCtx.fillText(
      `SLIDE ${String(activeSlideIndex + 1).padStart(2, "0")} / ${String(slideList.length).padStart(2, "0")}`,
      1226,
      57,
    );

    tvCtx.fillStyle = "rgba(197, 164, 119, 0.25)";
    tvCtx.fillRect(52, 92, 1176, 2);

    // Left Presentation Card: Actual Project Screenshot Preview (16:10 Framed)
    const imgX = 52;
    const imgY = 126;
    const imgW = 638;
    const imgH = 446;

    tvCtx.fillStyle = "#0e1013";
    tvCtx.fillRect(imgX - 4, imgY - 4, imgW + 8, imgH + 8);
    tvCtx.strokeStyle = "#c5a477";
    tvCtx.lineWidth = 3;
    tvCtx.strokeRect(imgX - 4, imgY - 4, imgW + 8, imgH + 8);

    const imgEntry = project.image ? loadedImages.get(project.image) : null;
    if (imgEntry && imgEntry.complete && imgEntry.naturalWidth > 0) {
      tvCtx.drawImage(imgEntry, imgX, imgY, imgW, imgH);
    } else {
      drawFallbackPreview(tvCtx, imgX, imgY, imgW, imgH, project.title);
    }

    // Right Column Executive Project Brief
    const colX = 728;
    const colW = 500;
    tvCtx.textAlign = "left";
    tvCtx.textBaseline = "top";

    // Project Type Pill
    tvCtx.fillStyle = "rgba(197, 164, 119, 0.18)";
    tvCtx.fillRect(colX, 126, 260, 34);
    tvCtx.fillStyle = "#d9c29c";
    tvCtx.font = "bold 16px Arial, sans-serif";
    tvCtx.fillText((project.type || "PROJECT").toUpperCase(), colX + 14, 134);

    // Project Title
    tvCtx.fillStyle = "#f4efe6";
    tvCtx.font = "bold 36px Arial, sans-serif";
    const titleLines = wrapCanvasText(tvCtx, project.title, colX, 174, colW, 42, 2);

    // Concise Project Description
    const descY = 178 + titleLines * 42 + 8;
    tvCtx.fillStyle = "#b8bfc9";
    tvCtx.font = "400 19px Arial, sans-serif";
    const descLines = wrapCanvasText(tvCtx, project.description, colX, descY, colW, 27, 3);

    // Technology Stack Pills
    const techY = descY + descLines * 27 + 22;
    tvCtx.fillStyle = "#c5a477";
    tvCtx.font = "bold 16px Arial, sans-serif";
    tvCtx.fillText("TECHNOLOGY STACK", colX, techY);

    let pillX = colX;
    let pillY = techY + 26;
    tvCtx.font = "600 16px Arial, sans-serif";
    (project.technologies || []).slice(0, 6).forEach((tech) => {
      const pw = Math.min(180, tvCtx.measureText(tech).width + 26);
      if (pillX + pw > colX + colW) {
        pillX = colX;
        pillY += 38;
      }
      tvCtx.fillStyle = "#242933";
      tvCtx.fillRect(pillX, pillY, pw, 30);
      tvCtx.strokeStyle = "rgba(197, 164, 119, 0.5)";
      tvCtx.lineWidth = 1.5;
      tvCtx.strokeRect(pillX, pillY, pw, 30);
      tvCtx.fillStyle = "#efe6d8";
      tvCtx.fillText(tech, pillX + 13, pillY + 7);
      pillX += pw + 10;
    });

    // Key Highlights List
    const featY = pillY + 50;
    tvCtx.fillStyle = "#c5a477";
    tvCtx.font = "bold 16px Arial, sans-serif";
    tvCtx.fillText("KEY FEATURES", colX, featY);
    tvCtx.font = "400 17px Arial, sans-serif";
    (project.features || []).slice(0, 4).forEach((feat, fIdx) => {
      const fy = featY + 26 + fIdx * 26;
      tvCtx.fillStyle = "#c5a477";
      tvCtx.fillText("•", colX, fy);
      tvCtx.fillStyle = "#d9dee6";
      tvCtx.fillText(feat, colX + 18, fy, colW - 24);
    });

    // Bottom Navigation & Case Study Status Strip
    tvCtx.fillStyle = "#171a20";
    tvCtx.fillRect(20, 622, 1240, 78);
    tvCtx.fillStyle = "rgba(197, 164, 119, 0.3)";
    tvCtx.fillRect(52, 622, 1176, 2);

    // Slide progress indicator pills
    slideList.forEach((p, idx) => {
      const dx = 52 + idx * 145;
      const active = idx === activeSlideIndex;
      tvCtx.fillStyle = active ? "#c5a477" : "#282d36";
      tvCtx.fillRect(dx, 646, 134, 34);
      tvCtx.fillStyle = active ? "#151618" : "#9aa3af";
      tvCtx.font = active ? "bold 14px Arial, sans-serif" : "600 14px Arial, sans-serif";
      const shortName = p.title.length > 14 ? `${p.title.slice(0, 12)}..` : p.title;
      tvCtx.fillText(shortName, dx + 12, 655, 112);
    });

    tvCtx.textAlign = "right";
    tvCtx.fillStyle = "#e8dcc6";
    tvCtx.font = "bold 16px Arial, sans-serif";
    tvCtx.fillText("[E] or Click Screen to Open Full Case Study", 1226, 653);

    tvTexture.needsUpdate = true;
  };

  // Preload actual project images lazily once cleanly for Canvas drawing
  if (typeof Image !== "undefined") {
    slideList.forEach((p) => {
      if (!p.image || loadedImages.has(p.image)) return;
      const img = new Image();
      img.onload = () => renderTvSlide();
      img.src = p.image;
      loadedImages.set(p.image, img);
    });
  }
  renderTvSlide();

  const tvScreenMat = track(
    new THREE.MeshBasicMaterial({ map: tvTexture }),
  );
  const tvScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(4.56, 2.52)), tvScreenMat);
  tvScreen.name = "boardroom-tv-screen";
  tvScreen.position.z = 0.044;
  tvScreen.userData = { interactionType: "project_current" };
  tvBezel.userData = { interactionType: "project_current" };

  tvGroup.add(tvOuterRim, tvBezel, tvScreen);
  interactiveMeshes.push(tvScreen, tvBezel);

  // Sleek Brushed-Bronze Console Podium Strip + Raised 3D Control Buttons above Credenza
  const consoleRiser = new THREE.Mesh(
    track(createRoundedSlabGeometry(0.28, 3.85, 0.14, 0.03, 0.01, 4, 1)),
    matteBlackMetalMat,
  );
  consoleRiser.position.set(13.06, 0.81, centerZ);
  boardroomGroup.add(consoleRiser);

  const makeControlButton = (localZ, label, payload, name) => {
    const btn = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 0.28, 0.76)),
      track(
        new THREE.MeshBasicMaterial({
          map: createControlButtonTexture(track, label),
        }),
      ),
    );
    btn.name = name;
    btn.position.set(12.98, 0.96, centerZ + localZ);
    btn.rotation.z = 0.42;
    btn.userData = payload;
    boardroomGroup.add(btn);
    interactiveMeshes.push(btn);
    return btn;
  };

  makeControlButton(
    -1.42,
    "◀ PREV",
    { interactionType: "project_slide", delta: -1 },
    "boardroom-btn-prev",
  );
  makeControlButton(
    0,
    "CASE STUDY",
    { interactionType: "project_current" },
    "boardroom-btn-case-study",
  );
  makeControlButton(
    1.42,
    "NEXT ▶",
    { interactionType: "project_slide", delta: 1 },
    "boardroom-btn-next",
  );

  const cycleSlide = (delta = 1) => {
    if (slideList.length === 0) return null;
    activeSlideIndex =
      (activeSlideIndex + delta + slideList.length) % slideList.length;
    renderTvSlide();
    return slideList[activeSlideIndex];
  };

  const setSlideBySlug = (slug) => {
    const idx = slideList.findIndex((p) => p.slug === slug);
    if (idx >= 0) {
      activeSlideIndex = idx;
      renderTvSlide();
    }
  };

  const getCurrentProject = () => slideList[activeSlideIndex] || slideList[0] || null;

  return {
    group: boardroomGroup,
    interactiveMeshes,
    chairs,
    cycleSlide,
    setSlideBySlug,
    getCurrentProject,
    getSlideCount: () => slideList.length,
    getSlideIndex: () => activeSlideIndex,
  };
}
