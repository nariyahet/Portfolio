import * as THREE from "three";
import { createRoundedSlabGeometry } from "../../shared/furniture/createLuxuryFurniture";
import { OFFICE_AUTO_DOOR_SPECS } from "../config/officeLayoutColliders";
import { createScreenTextureBank } from "./createScreenTextures";

/**
 * 5,877 sq ft (21.00m x 26.00m = 546.00 m²) Luxury Corporate Floor 05 Architecture:
 * - Left Wing: L1 Private Office, L2 Left Meeting Room (w/ Wall Presentation Display & Table Laptops),
 *   L3 Private Office, L4 Private Office (all w/ Executive Desks, Facing Monitors, Open Laptops, Keyboard & Mouse).
 * - Central Hall: Aligned Welcome Reception Desk + Check-in Directory Screen, full-scale Visitor Waiting Sofa,
 *   16-station Central Workstations w/ 8 distinct dark-mode developer screens, keyboards & mice,
 *   and full-scale Rear Panoramic Soft Lounge.
 * - Right Wing Front: R1 Lower-Right Private Office w/ complete PC workstation setup.
 * Strictly ZERO decorative plants and ZERO physical portfolio display boards.
 */
export function buildCorporateOfficeZones({
  scene,
  mats,
  warmMats,
  track,
  quality,
  furniture,
  screenBank: sharedScreenBank = null,
  createSignTexture = null,
}) {
  const group = new THREE.Group();
  group.name = "corporate-office-zones-5877sqft";
  scene.add(group);

  const wMats = warmMats || mats;
  const screens = sharedScreenBank || createScreenTextureBank(track);
  const dummy = new THREE.Object3D();

  const honeyOakMat = wMats.honeyOak || mats.wood;
  const darkOakMat = wMats.darkOak || mats.darkWood;
  const walnutMat = wMats.walnut || mats.darkWood;
  const travertineTopMat = wMats.travertineTop || mats.iceSilver;
  const champagneMat = wMats.champagneGold || mats.titanium;
  const bronzeFrameMat = wMats.bronzeFrame || mats.graphite;
  const matteCharcoalMat = wMats.charcoalMesh || mats.chairFabric;
  const sageGreenMat = wMats.sageGreen || mats.loungeChair;
  const creamBoucleMat = wMats.creamBoucle || mats.loungeSofa;
  const taupeLinenMat = wMats.taupeLinen || mats.ashAccent;
  const wovenRugMat = wMats.wovenRug || mats.loungeRug;
  const glassMat = wMats.glass || mats.glass;
  const frostedGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4ede4,
      roughness: 0.36,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const warmCoveMat = wMats.warmCove || mats.ceilingLight;
  const monBodyMat = wMats.monitorBody || mats.monitorBody;

  const addBox = (w, h, d, x, y, z, mat, cast = false, receive = true) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = Boolean(quality.shadows && cast);
    mesh.receiveShadow = Boolean(quality.shadows && receive);
    group.add(mesh);
    return mesh;
  };

  // Shared lightweight geometries for laptops, keyboards, mice, and desk accessories
  const laptopBaseGeo = track(new THREE.BoxGeometry(0.32, 0.014, 0.22));
  const laptopLidGeo = track(new THREE.BoxGeometry(0.32, 0.2, 0.012));
  const laptopScrGeo = track(new THREE.PlaneGeometry(0.28, 0.17));
  const deskKbdGeo = track(new THREE.BoxGeometry(0.38, 0.018, 0.13));
  const deskMouseGeo = track(new THREE.BoxGeometry(0.062, 0.022, 0.1));
  const deskPadGeo = track(new THREE.BoxGeometry(0.56, 0.008, 0.28));

  const addOpenLaptop = (parent, x, y, z, rotY, screenMat) => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.rotation.y = rotY;
    const base = new THREE.Mesh(laptopBaseGeo, champagneMat);
    base.position.y = 0.007;
    const kbdStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.004, 0.11)), matteCharcoalMat);
    kbdStrip.position.set(0, 0.015, 0.02);
    const hinge = new THREE.Group();
    hinge.position.set(0, 0.014, -0.105);
    hinge.rotation.x = -0.26;
    const lid = new THREE.Mesh(laptopLidGeo, bronzeFrameMat);
    lid.position.set(0, 0.1, 0);
    const scr = new THREE.Mesh(laptopScrGeo, screenMat);
    scr.position.set(0, 0.1, 0.007);
    hinge.add(lid, scr);
    lg.add(base, kbdStrip, hinge);
    lg.userData._laptopMeshes = [base, lid, scr];
    parent.add(lg);
    return lg;
  };

  const addGlassPartition = (w, d, x, z, h = 2.45) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, glassMat, false, false);
    addBox(w + 0.04, 0.1, d + 0.04, x, 0.21, z, bronzeFrameMat, false, true);
    addBox(w + 0.04, 0.06, d + 0.04, x, 0.16 + h, z, bronzeFrameMat, false, false);
    // Satin frosted mid-height privacy film + delicate champagne-gold architectural bands
    const isEastWest = w >= d;
    addBox(
      isEastWest ? Math.max(0.06, w - 0.04) : 0.038,
      0.34,
      isEastWest ? 0.038 : Math.max(0.06, d - 0.04),
      x,
      1.18,
      z,
      frostedGlassMat,
      false,
      false,
    );
    addBox(
      isEastWest ? Math.max(0.06, w - 0.04) : 0.044,
      0.018,
      isEastWest ? 0.044 : Math.max(0.06, d - 0.04),
      x,
      1.01,
      z,
      champagneMat,
      false,
      false,
    );
    addBox(
      isEastWest ? Math.max(0.06, w - 0.04) : 0.044,
      0.018,
      isEastWest ? 0.044 : Math.max(0.06, d - 0.04),
      x,
      1.35,
      z,
      champagneMat,
      false,
      false,
    );
  };

  const doorInteractiveMeshes = [];

  const createSlidingDoubleGlassDoor = (spec, height = 2.34) => {
    const { id, wallX, minZ, maxZ, centerZ, slideTrackZ } = spec;
    const width = (maxZ - minZ) * 0.5;

    // Overhead anodized bronze sliding rail track spanning clear travel range
    const railTrack = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.12, 0.075, slideTrackZ || width * 4)),
      bronzeFrameMat,
    );
    railTrack.position.set(wallX, 0.16 + height + 0.04, centerZ);
    group.add(railTrack);

    const makeLeaf = (initialCenterZ, dirSign) => {
      const leafGroup = new THREE.Group();
      leafGroup.position.set(wallX, 0.16, initialCenterZ);

      const glass = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, height, width)), glassMat);
      glass.position.set(0, height / 2, 0);

      const frostBand = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.036, 0.34, Math.max(0.1, width - 0.08))),
        frostedGlassMat,
      );
      frostBand.position.set(0, 1.02, 0);

      const champagneMidA = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.04, 0.016, Math.max(0.1, width - 0.08))),
        champagneMat,
      );
      champagneMidA.position.set(0, 0.85, 0);

      const champagneMidB = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.04, 0.016, Math.max(0.1, width - 0.08))),
        champagneMat,
      );
      champagneMidB.position.set(0, 1.19, 0);

      const stileOuter = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, height, 0.042)), bronzeFrameMat);
      stileOuter.position.set(0, height / 2, dirSign * (width * 0.5 - 0.02));

      const stileInner = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, height, 0.042)), bronzeFrameMat);
      stileInner.position.set(0, height / 2, -dirSign * (width * 0.5 - 0.02));

      const railTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.055, width)), bronzeFrameMat);
      railTop.position.set(0, height - 0.025, 0);

      const railBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.08, width)), bronzeFrameMat);
      railBot.position.set(0, 0.04, 0);

      const payload = { interactionType: "toggle_office_door", doorId: id };
      [glass, frostBand, champagneMidA, champagneMidB, stileOuter, stileInner, railTop, railBot].forEach((m) => {
        m.userData = payload;
        doorInteractiveMeshes.push(m);
      });

      [-0.04, 0.04].forEach((hx) => {
        const handle = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 8)),
          champagneMat,
        );
        handle.position.set(hx, 1.08, -dirSign * (width * 0.5 - 0.11));
        handle.userData = payload;
        doorInteractiveMeshes.push(handle);
        leafGroup.add(handle);
      });

      leafGroup.add(glass, frostBand, champagneMidA, champagneMidB, stileOuter, stileInner, railTop, railBot);
      group.add(leafGroup);
      return {
        leafGroup,
        closedZ: initialCenterZ,
        openZ: initialCenterZ + dirSign * width,
        width,
        dirSign,
      };
    };

    const leafA = makeLeaf(centerZ + width * 0.5, 1);
    const leafB = makeLeaf(centerZ - width * 0.5, -1);
    return [leafA, leafB];
  };

  // Architectural Sliding Double-Leaf Glass Doors (L1, L2, L3, L4, R1, R2, R3) — start CLOSED
  const autoDoorControllers = OFFICE_AUTO_DOOR_SPECS.map((spec) => ({
    ...spec,
    isOpen: false,
    manualOverride: null,
    openAmount: 0,
    passable: false,
    leafRigs: createSlidingDoubleGlassDoor(spec),
  }));

  const credBodyGeo = track(createRoundedSlabGeometry(2.1, 0.44, 0.64, 0.04, 0.012, 3, 1));
  const credTopGeo = track(createRoundedSlabGeometry(2.14, 0.48, 0.045, 0.04, 0.012, 3, 1));
  const credBaseGeo = track(createRoundedSlabGeometry(1.96, 0.36, 0.06, 0.025, 0.008, 2, 1));

  const addOakCredenza = (x, z, rotY = 0) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0.16, z);
    cg.rotation.y = rotY;
    const base = new THREE.Mesh(credBaseGeo, bronzeFrameMat);
    base.position.y = 0.03;
    const body = new THREE.Mesh(credBodyGeo, walnutMat);
    body.position.y = 0.38;
    const top = new THREE.Mesh(credTopGeo, travertineTopMat);
    top.position.y = 0.72;
    // Restrained luxury book stack + champagne desk accent (strictly zero plants)
    const bookA = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.032, 0.18)), walnutMat);
    bookA.position.set(-0.52, 0.758, 0.02);
    bookA.rotation.y = 0.14;
    const bookB = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.026, 0.15)), creamBoucleMat);
    bookB.position.set(-0.52, 0.786, 0.02);
    bookB.rotation.y = -0.1;
    const brassSculpt = new THREE.Mesh(track(new THREE.SphereGeometry(0.054, 14, 12)), champagneMat);
    brassSculpt.position.set(0.62, 0.796, 0.0);
    cg.add(base, body, top, bookA, bookB, brassSculpt);
    group.add(cg);
    return cg;
  };

  const meetingPanelMeshes = [];

  const buildPrivateOfficeFurniture = ({
    deskX,
    deskZ,
    facingEast,
    credX,
    credZ,
    credRotY,
    rugX,
    rugZ,
    monScreenMat,
    laptopScreenMat,
    panelId = "about",
    wallScreenMat = null,
  }) => {
    addBox(4.0, 0.022, 4.4, rugX, 0.174, rugZ, wovenRugMat, false, true);
    addBox(4.06, 0.016, 4.46, rugX, 0.168, rugZ, champagneMat, false, true);

    const rotY = facingEast ? Math.PI / 2 : -Math.PI / 2;
    const execSign = facingEast ? -1 : 1; // executive sits on this X side of desk
    const chairX = deskX + execSign * 0.66;
    const visitorX = deskX - execSign * 1.12;
    const visitorRot = facingEast ? -Math.PI / 2 : Math.PI / 2;
    const surfaceY = 0.93; // desk at y=0.16 + top surface 0.77

    const { topMesh } = furniture.buildExecutiveDesk({
      x: deskX,
      y: 0.16,
      z: deskZ,
      rotY,
      width: 1.9,
      depth: 0.86,
      topMat: travertineTopMat,
      woodMat: walnutMat,
      trimMat: champagneMat,
      chairFacingSide: "back",
      castShadow: false,
      parent: group,
    });

    // Desk Blotter, Slim Wireless Keyboard & Sculpted Graphite Mouse facing seated executive
    const padX = deskX + execSign * 0.22;
    addBox(0.32, 0.008, 0.62, padX, surfaceY + 0.004, deskZ, matteCharcoalMat);
    addBox(0.135, 0.012, 0.37, padX, surfaceY + 0.014, deskZ + execSign * 0.06, champagneMat);
    addBox(0.115, 0.008, 0.35, padX, surfaceY + 0.021, deskZ + execSign * 0.06, matteCharcoalMat);
    addBox(0.095, 0.018, 0.062, padX, surfaceY + 0.015, deskZ - execSign * 0.23, matteCharcoalMat);
    addBox(0.022, 0.006, 0.014, padX - execSign * 0.022, surfaceY + 0.025, deskZ - execSign * 0.23, champagneMat);

    // Executive Pen Holder & Closed Portfolio Notebook cleanly beside desk pad
    const penHolder = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.036, 0.032, 0.09, 12)),
      champagneMat,
    );
    penHolder.position.set(deskX - execSign * 0.22, surfaceY + 0.045, deskZ + execSign * 0.24);
    group.add(penHolder);

    // Main Desk Monitor angled cleanly toward the seated executive w/ Champagne base & active dark UI screen
    const monGroup = new THREE.Group();
    monGroup.position.set(deskX - execSign * 0.16, surfaceY, deskZ + execSign * 0.44);
    monGroup.rotation.y = facingEast ? -Math.PI / 2 + 0.34 : Math.PI / 2 - 0.34;
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.014, 0.14)), champagneMat);
    foot.position.y = 0.007;
    const neck = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.21, 0.036)), bronzeFrameMat);
    neck.position.set(0, 0.115, -0.018);
    const panel = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.37, 0.028)), monBodyMat);
    panel.position.set(0, 0.265, 0.01);
    const scr = new THREE.Mesh(track(new THREE.PlaneGeometry(0.58, 0.315)), monScreenMat);
    scr.position.set(0, 0.265, 0.026);
    monGroup.add(foot, neck, panel, scr);
    group.add(monGroup);

    // Open Laptop on secondary side of desk facing executive cleanly
    addOpenLaptop(
      group,
      deskX - execSign * 0.06,
      surfaceY,
      deskZ - execSign * 0.56,
      facingEast ? -Math.PI / 2 - 0.4 : Math.PI / 2 + 0.4,
      laptopScreenMat,
    );

    // Executive Chair + 2 Visitor Chairs (Reference Image 8 Walnut Shell & Cream Leather)
    furniture.buildWalnutCreamChair({
      x: chairX,
      y: 0.16,
      z: deskZ,
      rotY,
      scale: 0.84,
      highBack: true,
      castShadow: false,
      parent: group,
    });

    [-0.58, 0.58].forEach((dz) => {
      furniture.buildWalnutCreamChair({
        x: visitorX,
        y: 0.16,
        z: deskZ + dz,
        rotY: visitorRot,
        scale: 0.78,
        highBack: false,
        castShadow: false,
        parent: group,
      });
    });

    addOakCredenza(credX, credZ, credRotY);
    addBox(1.8, 0.04, 0.14, rugX, 3.45, rugZ, warmCoveMat, false, false);

    // Architectural walnut & champagne wall presentation panel inside every glass cabin
    const wallX = facingEast ? -11.68 : 11.76;
    const faceSign = facingEast ? 1 : -1;
    const wallDisplayFrame = addBox(0.05, 0.88, 1.48, wallX, 2.02, rugZ, walnutMat);
    const wallDisplayRim = addBox(0.03, 0.92, 1.52, wallX - faceSign * 0.01, 2.02, rugZ, champagneMat);
    const wallScr = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.36, 0.76)),
      wallScreenMat || monScreenMat,
    );
    wallScr.position.set(wallX + faceSign * 0.032, 2.02, rugZ);
    wallScr.rotation.y = facingEast ? Math.PI / 2 : -Math.PI / 2;
    const interactPayload = { interactionType: "panel", panelId };
    wallDisplayFrame.userData = interactPayload;
    wallDisplayRim.userData = interactPayload;
    wallScr.userData = interactPayload;
    meetingPanelMeshes.push(wallDisplayFrame, wallDisplayRim, wallScr);
    group.add(wallScr);
    addBox(0.04, 0.028, 1.32, wallX + faceSign * 0.02, 2.52, rugZ, warmCoveMat, false, false);

    return topMesh;
  };

  // ========================
  // 1. LEFT WING GLASS PARTITIONS & WIDENED DOORWAYS (6,960 sq ft: x in [-11.80..-5.80])
  // ========================
  addGlassPartition(6.0, 0.09, -8.8, 3.7, 2.45);
  addGlassPartition(6.0, 0.09, -8.8, -3.7, 2.45);
  addGlassPartition(6.0, 0.09, -8.8, -10.55, 2.45);

  const leftFrontLegs = [
    [7.9, 10.0], // L1 [door 6.00..7.90]
    [3.7, 6.0],
    [1.25, 3.7], // L2 Meeting [double door -1.25..+1.25]
    [-3.7, -1.25],
    [-6.05, -3.7], // L3 [door -7.95..-6.05]
    [-10.55, -7.95],
    [-13.05, -10.55], // L4 [door -14.95..-13.05]
    [-17.4, -14.95],
  ];
  leftFrontLegs.forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, -5.8, (z0 + z1) * 0.5, 2.45);
  });

  const postGeo = track(new THREE.BoxGeometry(0.12, 2.48, 0.12));
  const leftPostZ = [10.0, 7.9, 6.0, 3.7, 1.25, -1.25, -3.7, -6.05, -7.95, -10.55, -13.05, -14.95, -17.4];
  const rightPostZ = [10.0, 7.8, 5.9, 3.7, 2.35, -0.15, -6.1, -7.5, -10.0, -17.4];
  const postsInst = new THREE.InstancedMesh(postGeo, bronzeFrameMat, leftPostZ.length + rightPostZ.length);
  let pIdx = 0;
  leftPostZ.forEach((pz) => {
    dummy.position.set(-5.8, 1.4, pz);
    dummy.updateMatrix();
    postsInst.setMatrixAt(pIdx++, dummy.matrix);
  });
  rightPostZ.forEach((pz) => {
    dummy.position.set(5.6, 1.4, pz);
    dummy.updateMatrix();
    postsInst.setMatrixAt(pIdx++, dummy.matrix);
  });
  postsInst.instanceMatrix.needsUpdate = true;
  group.add(postsInst);

  [
    [-5.8, 6.95, 1.96],
    [-5.8, 0.0, 2.56],
    [-5.8, -7.0, 1.96],
    [-5.8, -14.0, 1.96],
    [5.6, 6.85, 1.96],
    [5.6, 1.1, 2.56],
    [5.6, -8.75, 2.56],
  ].forEach(([dx, dz, dw]) => {
    addBox(0.12, 0.08, dw, dx, 2.58, dz, bronzeFrameMat, false, false);
    addBox(0.14, 0.024, dw + 0.04, dx, 2.63, dz, champagneMat, false, false);
  });

  if (typeof createSignTexture === "function") {
    const cabinPlaques = [
      { x: -5.8, z: 6.95, corridorRotY: Math.PI / 2, title: "CABIN L1 · ENGINEERING", sub: "PRIVATE GLASS OFFICE", panelId: "skills" },
      { x: -5.8, z: 0.0, corridorRotY: Math.PI / 2, title: "MEETING L2 · SKILLS LAB", sub: "TEAM HUDDLE & STACK", panelId: "skills" },
      { x: -5.8, z: -7.0, corridorRotY: Math.PI / 2, title: "CABIN L3 · DESIGN STUDIO", sub: "UI/UX & CREATIVE SUITE", panelId: "services-experience" },
      { x: -5.8, z: -14.0, corridorRotY: Math.PI / 2, title: "CABIN L4 · OPERATIONS", sub: "CLOUD & ARCHITECTURE", panelId: "about" },
      { x: 5.6, z: 6.85, corridorRotY: -Math.PI / 2, title: "CABIN R1 · STRATEGY", sub: "ABOUT HET NARIYA", panelId: "about" },
      { x: 5.6, z: 1.1, corridorRotY: -Math.PI / 2, title: "BOARDROOM R2", sub: "EXECUTIVE PROJECTS", panelId: null },
      { x: 5.6, z: -8.75, corridorRotY: -Math.PI / 2, title: "CEO SUITE R3", sub: "EXECUTIVE OFFICE", panelId: "contact" },
    ];
    cabinPlaques.forEach((p) => {
      const tex = createSignTexture(p.title, p.sub, "#1E1916", "#F3ECE1", "#C5A477");
      const plaqueGroup = new THREE.Group();
      plaqueGroup.position.set(p.x, 2.86, p.z);
      const backing = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.3, 1.32)), walnutMat);
      const trim = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.33, 1.36)), champagneMat);
      const faceOut = new THREE.Mesh(
        track(new THREE.PlaneGeometry(1.24, 0.24)),
        track(new THREE.MeshBasicMaterial({ map: tex })),
      );
      faceOut.rotation.y = p.corridorRotY;
      faceOut.position.x = p.corridorRotY > 0 ? 0.036 : -0.036;
      const faceIn = new THREE.Mesh(
        track(new THREE.PlaneGeometry(1.24, 0.24)),
        track(new THREE.MeshBasicMaterial({ map: tex })),
      );
      faceIn.rotation.y = -p.corridorRotY;
      faceIn.position.x = p.corridorRotY > 0 ? -0.036 : 0.036;
      plaqueGroup.add(trim, backing, faceOut, faceIn);
      if (p.panelId) {
        const pay = { interactionType: "panel", panelId: p.panelId };
        [backing, trim, faceOut, faceIn].forEach((m) => {
          m.userData = pay;
          meetingPanelMeshes.push(m);
        });
      }
      group.add(plaqueGroup);
    });
  }

  // Build L1, L3, L4 Spacious 6.00m Private Offices with generous door clearance
  buildPrivateOfficeFurniture({
    deskX: -9.15,
    deskZ: 6.85,
    facingEast: true,
    credX: -9.15,
    credZ: 9.55,
    credRotY: 0,
    rugX: -8.8,
    rugZ: 6.85,
    monScreenMat: screens.devScreenMats[0],
    laptopScreenMat: screens.devScreenMats[6],
    panelId: "skills",
    wallScreenMat: screens.devScreenMats[1],
  });
  buildPrivateOfficeFurniture({
    deskX: -9.15,
    deskZ: -7.0,
    facingEast: true,
    credX: -11.36,
    credZ: -8.8,
    credRotY: Math.PI / 2,
    rugX: -8.8,
    rugZ: -7.0,
    monScreenMat: screens.devScreenMats[2],
    laptopScreenMat: screens.devScreenMats[1],
    panelId: "services-experience",
    wallScreenMat: screens.meetingMat,
  });
  buildPrivateOfficeFurniture({
    deskX: -9.15,
    deskZ: -14.0,
    facingEast: true,
    credX: -11.36,
    credZ: -15.7,
    credRotY: Math.PI / 2,
    rugX: -8.8,
    rugZ: -14.0,
    monScreenMat: screens.devScreenMats[3],
    laptopScreenMat: screens.devScreenMats[5],
    panelId: "about",
    wallScreenMat: screens.devScreenMats[4],
  });

  // L2 Dedicated Left-Wing Meeting Room (Expanded 478 sq ft: z in [-3.70..+3.70], x in [-11.80..-5.80],
  // 2.50m sliding doorway z in [-1.25..+1.25], >= 2.08m door-to-chair entrance clearance)
  addBox(4.8, 0.022, 5.8, -9.25, 0.174, 0.0, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -9.35,
    y: 0.16,
    z: 0.0,
    rotY: Math.PI / 2,
    width: 3.2,
    depth: 1.22,
    height: 0.74,
    cornerRadius: 0.2,
    topMat: walnutMat,
    trimMat: champagneMat,
    pedestalMat: walnutMat,
    inlayMat: travertineTopMat,
    castShadow: false,
    parent: group,
  });
  // Clickable Open Laptops on Left Meeting Room Table (surface y = 0.95, clear outside marble strip facing each row)
  const l2LaptopW = addOpenLaptop(group, -9.73, 0.95, 0.7, -Math.PI / 2 + 0.12, screens.meetingMat);
  const l2LaptopE = addOpenLaptop(group, -8.97, 0.95, -0.7, Math.PI / 2 - 0.12, screens.devScreenMats[4]);
  [l2LaptopW, l2LaptopE].forEach((lap) => {
    (lap.userData?._laptopMeshes || []).forEach((m) => {
      m.userData = { interactionType: "panel", panelId: "skills" };
      meetingPanelMeshes.push(m);
    });
  });

  [-1.05, 0, 1.05].forEach((dz) => {
    furniture.buildWalnutCreamChair({
      x: -10.44,
      y: 0.16,
      z: dz,
      rotY: Math.PI / 2,
      scale: 0.8,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildWalnutCreamChair({
      x: -8.26,
      y: 0.16,
      z: dz,
      rotY: -Math.PI / 2,
      scale: 0.8,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });
  furniture.buildWalnutCreamChair({
    x: -9.35,
    y: 0.16,
    z: 2.28,
    rotY: Math.PI,
    scale: 0.8,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  furniture.buildWalnutCreamChair({
    x: -9.35,
    y: 0.16,
    z: -2.28,
    rotY: 0,
    scale: 0.8,
    highBack: false,
    castShadow: false,
    parent: group,
  });

  // West Wall Presentation Display (multi-slide deck) + Flush Credenza inside L2 Meeting Room
  addOakCredenza(-11.49, 0.0, Math.PI / 2);
  const l2SlideBank = [
    screens.meetingMat,
    screens.devScreenMats[0],
    screens.devScreenMats[1],
    screens.devScreenMats[4],
  ];
  let l2SlideIdx = 0;
  const l2TvBezel = addBox(0.06, 1.12, 1.98, -11.68, 2.04, 0.0, monBodyMat);
  const l2TvFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.02, 1.16, 2.02)),
    champagneMat,
  );
  l2TvFrame.position.set(-11.7, 2.04, 0.0);
  const l2TvScr = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.86, 1.0)),
    l2SlideBank[0],
  );
  l2TvScr.position.set(-11.645, 2.04, 0.0);
  l2TvScr.rotation.y = Math.PI / 2;
  l2TvBezel.userData = { interactionType: "panel", panelId: "skills" };
  l2TvScr.userData = { interactionType: "panel", panelId: "skills" };
  meetingPanelMeshes.push(l2TvBezel, l2TvScr);
  group.add(l2TvBezel, l2TvFrame, l2TvScr);
  addBox(0.14, 0.045, 2.8, -9.25, 3.45, 0.0, warmCoveMat, false, false);

  const l2Board = {
    cycleSlide: (delta = 1) => {
      l2SlideIdx = (l2SlideIdx + delta + l2SlideBank.length) % l2SlideBank.length;
      l2TvScr.material = l2SlideBank[l2SlideIdx];
      l2TvScr.material.needsUpdate = true;
      return l2SlideIdx;
    },
    getSlideIndex: () => l2SlideIdx,
    getSlideCount: () => l2SlideBank.length,
  };

  // ========================
  // 2. RIGHT WING PARTITIONS & LOWER-RIGHT PRIVATE OFFICE R1 (6,989.9 sq ft: x in [+5.60..+11.90])
  // ========================
  addGlassPartition(6.3, 0.09, 8.75, 3.7, 2.45);
  addGlassPartition(6.3, 0.09, 8.75, -6.1, 2.45);

  [
    [7.8, 10.0],
    [3.7, 5.9],
    [2.35, 3.7],
    [-6.1, -0.15],
    [-7.5, -6.1],
    [-17.4, -10.0],
  ].forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, 5.6, (z0 + z1) * 0.5, 2.45);
  });

  buildPrivateOfficeFurniture({
    deskX: 9.0,
    deskZ: 6.85,
    facingEast: false,
    credX: 9.05,
    credZ: 9.55,
    credRotY: 0,
    rugX: 8.7,
    rugZ: 6.85,
    monScreenMat: screens.devScreenMats[5],
    laptopScreenMat: screens.devScreenMats[7],
    panelId: "about",
    wallScreenMat: screens.devScreenMats[2],
  });

  const seatInteractiveMeshes = [];
  const registerSofaInteractive = (sofaGroup, seatId) => {
    if (!sofaGroup || !seatId) return;
    const payload = { interactionType: "seat", seatId };
    sofaGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData = payload;
        seatInteractiveMeshes.push(child);
      }
    });
  };

  // ========================
  // 3. UNOBSTRUCTED ENTRANCE VISITOR WAITING LOUNGE
  // (3-Seater Executive Sofa + Symmetrical One-Seater Sofas, zero office chairs)
  // ========================
  addBox(3.55, 0.022, 4.9, -1.65, 0.174, 5.25, wovenRugMat, false, true);
  const { group: waitSofaGroup, primaryMesh: waitSofa } = furniture.buildLuxuryExecutiveSofa({
    x: -2.45,
    y: 0.16,
    z: 5.25,
    rotY: Math.PI / 2,
    scale: 1.0,
    seatWidth: 2.24,
    seatDepth: 0.96,
    castShadow: false,
    parent: group,
  });
  registerSofaInteractive(waitSofaGroup, "off-wait-sofa");
  const { group: waitOneSeaterSGroup, primaryMesh: waitOneSeaterS } = furniture.buildLuxuryExecutiveSofa({
    x: -1.0,
    y: 0.16,
    z: 3.72,
    rotY: 0.14,
    scale: 1.0,
    seatWidth: 1.02,
    seatDepth: 0.86,
    oneSeater: true,
    castShadow: false,
    parent: group,
  });
  registerSofaInteractive(waitOneSeaterSGroup, "off-wait-chair");
  const { group: waitOneSeaterNGroup, primaryMesh: waitOneSeaterN } = furniture.buildLuxuryExecutiveSofa({
    x: -1.0,
    y: 0.16,
    z: 6.78,
    rotY: Math.PI - 0.14,
    scale: 1.0,
    seatWidth: 1.02,
    seatDepth: 0.86,
    oneSeater: true,
    castShadow: false,
    parent: group,
  });
  registerSofaInteractive(waitOneSeaterNGroup, "off-wait-sofa-n");
  furniture.buildLuxuryCoffeeTable({
    x: -1.0,
    y: 0.16,
    z: 5.25,
    rotY: Math.PI / 2,
    width: 1.18,
    depth: 0.68,
    height: 0.38,
    topMat: travertineTopMat,
    baseMat: walnutMat,
    woodMat: walnutMat,
    accentMat: champagneMat,
    withDecor: true,
    castShadow: false,
    parent: group,
  });

  // ========================
  // 4. TWO CENTRAL WORKSTATION CLUSTERS (16 OCCUPIED DEVELOPER STATIONS, 8 DISTINCT SCREEN UIs, ZERO PLANTS)
  // ========================
  const clusterCenters = [
    [-0.1, -0.5],
    [-0.1, -7.9],
  ];

  const clusterTopGeo = track(createRoundedSlabGeometry(1.78, 4.6, 0.068, 0.09, 0.014, 3, 2));
  const clusterDividerGeo = track(createRoundedSlabGeometry(0.08, 4.3, 0.24, 0.02, 0.008, 2, 1));
  const clusterLegGeo = track(createRoundedSlabGeometry(1.52, 0.08, 0.67, 0.025, 0.008, 2, 1));

  const monBaseGeo = track(new THREE.BoxGeometry(0.16, 0.012, 0.19));
  const monStandGeo = track(new THREE.BoxGeometry(0.09, 0.16, 0.1));
  const monBodyGeo = track(new THREE.BoxGeometry(0.036, 0.36, 0.6));
  const monScreenGeo = track(new THREE.PlaneGeometry(0.54, 0.3));
  const wsMatGeo = track(new THREE.BoxGeometry(0.28, 0.007, 0.58));
  const kbdGeo = track(new THREE.BoxGeometry(0.13, 0.016, 0.36));
  const mouseGeo = track(new THREE.BoxGeometry(0.092, 0.018, 0.058));
  // Shared Reference Image 8 Cream Leather + Dark Walnut + Polished Chrome Materials for 16 Workstation Chairs
  const wsCreamMat = furniture.makeLeatherMat(0xf0e7d7, 0.38);
  const wsWalnutMat = furniture.makeWoodMat(0x432b1c, 0x26170e, 0.34);
  const wsChromeMat = furniture.makeMetalMat(0xe5eaf0, 0.16, 0.92);
  const wsCasterMat = furniture.makeMetalMat(0x1f2228, 0.55, 0.25);

  const chSeatGeo = track(createRoundedSlabGeometry(0.45, 0.42, 0.072, 0.11, 0.022, 3, 2));
  const chWoodCradleGeo = track(createRoundedSlabGeometry(0.5, 0.46, 0.058, 0.12, 0.016, 3, 2));
  const chBackGeo = track(createRoundedSlabGeometry(0.4, 0.072, 0.44, 0.09, 0.022, 3, 2));
  const chBackWoodGeo = track(createRoundedSlabGeometry(0.44, 0.048, 0.28, 0.08, 0.014, 3, 1));
  const chWoodWingGeo = track(createRoundedSlabGeometry(0.045, 0.35, 0.22, 0.07, 0.014, 3, 1));
  const chArmCapGeo = track(createRoundedSlabGeometry(0.092, 0.31, 0.044, 0.04, 0.014, 3, 1));
  const chColumnGeo = track(new THREE.CylinderGeometry(0.024, 0.029, 0.23, 8));
  const chSpokeGeo = track(createRoundedSlabGeometry(0.24, 0.032, 0.024, 0.012, 0.006, 2, 1));
  const chCasterGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.032, 8));
  chCasterGeo.rotateZ(Math.PI / 2);

  const islandDesks = new THREE.InstancedMesh(clusterTopGeo, walnutMat, 2);
  const islandDividers = new THREE.InstancedMesh(clusterDividerGeo, bronzeFrameMat, 2);
  const islandLegs = new THREE.InstancedMesh(clusterLegGeo, bronzeFrameMat, 6);
  islandDesks.castShadow = Boolean(quality.shadows);

  const wsSeatSpots = [];
  clusterCenters.forEach(([ix, iz], idx) => {
    dummy.position.set(ix, 0.85, iz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    islandDesks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(ix, 1.0, iz);
    dummy.updateMatrix();
    islandDividers.setMatrixAt(idx, dummy.matrix);

    [-1.95, 0, 1.95].forEach((lz, lIdx) => {
      dummy.position.set(ix, 0.495, iz + lz);
      dummy.updateMatrix();
      islandLegs.setMatrixAt(idx * 3 + lIdx, dummy.matrix);
    });

    [-1.68, -0.56, 0.56, 1.68].forEach((dz) => {
      wsSeatSpots.push({ side: -1, x: ix, z: iz + dz }); // West x = -1.22
      wsSeatSpots.push({ side: 1, x: ix, z: iz + dz }); // East x = +1.02
    });
  });

  const wsCount = wsSeatSpots.length; // 16 stations
  const monBases = new THREE.InstancedMesh(monBaseGeo, champagneMat, wsCount);
  const monStands = new THREE.InstancedMesh(monStandGeo, bronzeFrameMat, wsCount);
  const monBodies = new THREE.InstancedMesh(monBodyGeo, monBodyMat, wsCount);
  const deskMats = new THREE.InstancedMesh(wsMatGeo, bronzeFrameMat, wsCount);
  const kbds = new THREE.InstancedMesh(kbdGeo, matteCharcoalMat, wsCount);
  const mice = new THREE.InstancedMesh(mouseGeo, champagneMat, wsCount);
  const chSeats = new THREE.InstancedMesh(chSeatGeo, wsCreamMat, wsCount);
  const chWoodCradles = new THREE.InstancedMesh(chWoodCradleGeo, wsWalnutMat, wsCount);
  const chBacks = new THREE.InstancedMesh(chBackGeo, wsCreamMat, wsCount);
  const chBackWoods = new THREE.InstancedMesh(chBackWoodGeo, wsWalnutMat, wsCount);
  const chWoodWings = new THREE.InstancedMesh(chWoodWingGeo, wsWalnutMat, wsCount * 2);
  const chArmCaps = new THREE.InstancedMesh(chArmCapGeo, wsCreamMat, wsCount * 2);
  const chColumns = new THREE.InstancedMesh(chColumnGeo, wsChromeMat, wsCount);
  const chSpokes = new THREE.InstancedMesh(chSpokeGeo, wsChromeMat, wsCount * 5);
  const chCasters = new THREE.InstancedMesh(chCasterGeo, wsCasterMat, wsCount * 5);

  // Split 16 textured developer screens across 8 InstancedMesh batches (2 instances per UI theme)
  const monScreenGroups = screens.devScreenMats.map(
    (sMat) => new THREE.InstancedMesh(monScreenGeo, sMat, 2),
  );
  const screenBucketCounters = new Array(8).fill(0);

  const cOrigin = new THREE.Vector3();
  const cQuat = new THREE.Quaternion();
  const cEuler = new THREE.Euler();
  const cPartPos = new THREE.Vector3();
  const cPartQuat = new THREE.Quaternion();
  const cPartScale = new THREE.Vector3(1, 1, 1);
  const cPartMat = new THREE.Matrix4();

  const setChairLocalMatrix = (instMesh, index, lx, ly, lz, rx = 0, ry = 0, rz = 0) => {
    cPartPos.set(lx, ly, lz).applyQuaternion(cQuat).add(cOrigin);
    cEuler.set(rx, ry, rz);
    cPartQuat.setFromEuler(cEuler).premultiply(cQuat);
    cPartMat.compose(cPartPos, cPartQuat, cPartScale);
    instMesh.setMatrixAt(index, cPartMat);
  };

  wsSeatSpots.forEach(({ side, x, z }, i) => {
    const monX = x + side * 0.34;
    const screenOffset = side * 0.022;
    const screenRotY = side < 0 ? -Math.PI / 2 : Math.PI / 2;
    const kbdX = x + side * 0.67;
    const mouseZ = z + (side < 0 ? 0.25 : -0.25);
    const chairX = x + side * 1.12;
    const chairRotY = side < 0 ? Math.PI / 2 : -Math.PI / 2;

    dummy.position.set(monX, 0.89, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    monBases.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX, 0.96, z);
    dummy.updateMatrix();
    monStands.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX, 1.18, z);
    dummy.updateMatrix();
    monBodies.setMatrixAt(i, dummy.matrix);

    dummy.position.set(monX + screenOffset, 1.18, z);
    dummy.rotation.set(0, screenRotY, 0);
    dummy.updateMatrix();
    const bucket = (i + Math.floor(i / 8) * 3) % 8;
    const slot = screenBucketCounters[bucket]++;
    if (slot < 2) {
      monScreenGroups[bucket].setMatrixAt(slot, dummy.matrix);
    }

    dummy.position.set(kbdX, 0.888, z + (side < 0 ? 0.06 : -0.06));
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    deskMats.setMatrixAt(i, dummy.matrix);

    dummy.position.set(kbdX, 0.899, z);
    dummy.updateMatrix();
    kbds.setMatrixAt(i, dummy.matrix);

    dummy.position.set(kbdX, 0.899, mouseZ);
    dummy.updateMatrix();
    mice.setMatrixAt(i, dummy.matrix);

    // Local Reference Image 8 Chair assembly (origin at y = 0.16 floor, front = +Z)
    cOrigin.set(chairX, 0.16, z);
    cEuler.set(0, chairRotY, 0);
    cQuat.setFromEuler(cEuler);

    setChairLocalMatrix(chColumns, i, 0, 0.215, 0);
    setChairLocalMatrix(chWoodCradles, i, 0, 0.305, 0.01);
    setChairLocalMatrix(chSeats, i, 0, 0.342, 0.024);
    setChairLocalMatrix(chBackWoods, i, 0, 0.45, -0.195, -0.1);
    setChairLocalMatrix(chBacks, i, 0, 0.565, -0.17, -0.1);

    [-1, 1].forEach((armSide, aIdx) => {
      setChairLocalMatrix(chWoodWings, i * 2 + aIdx, armSide * 0.255, 0.43, -0.015, -0.05, 0, armSide * -0.2);
      setChairLocalMatrix(chArmCaps, i * 2 + aIdx, armSide * 0.275, 0.53, 0.01, 0, 0, armSide * -0.06);
    });

    for (let s = 0; s < 5; s += 1) {
      const ang = (s * Math.PI * 2) / 5;
      setChairLocalMatrix(
        chSpokes,
        i * 5 + s,
        Math.sin(ang) * 0.125,
        0.072,
        Math.cos(ang) * 0.125,
        0,
        ang + Math.PI / 2,
        -0.16,
      );
      setChairLocalMatrix(
        chCasters,
        i * 5 + s,
        Math.sin(ang) * 0.24,
        0.022,
        Math.cos(ang) * 0.24,
        0,
        ang,
        0,
      );
    }
  });

  [
    islandDesks,
    islandDividers,
    islandLegs,
    monBases,
    monStands,
    monBodies,
    deskMats,
    kbds,
    mice,
    chSeats,
    chWoodCradles,
    chBacks,
    chBackWoods,
    chWoodWings,
    chArmCaps,
    chColumns,
    chSpokes,
    chCasters,
    ...monScreenGroups,
  ].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  // ========================
  // 5. FULL-SCALE REAR COLLABORATION LOUNGE PAVILION (Expanded into 6,989.9 sq ft north bay)
  // (3-Seater Executive Sofa + Symmetrical One-Seater Sofas + Luxury Side Tables + Display Totem, zero plants)
  // ========================
  addBox(6.22, 0.018, 4.12, -0.1, 0.168, -15.25, champagneMat, false, true);
  addBox(6.1, 0.024, 4.0, -0.1, 0.174, -15.25, wovenRugMat, false, true);
  addBox(3.6, 0.04, 0.18, -0.1, 3.45, -15.25, warmCoveMat, false, false);

  const buildLuxurySideTable = (sx, sz) => {
    const stGroup = new THREE.Group();
    stGroup.position.set(sx, 0.16, sz);
    const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.2, 0.036, 18)), champagneMat);
    plinth.position.y = 0.018;
    const ped = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.11, 0.44, 16)), walnutMat);
    ped.position.y = 0.24;
    const neckRing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.022, 16)), champagneMat);
    neckRing.position.y = 0.46;
    const topSlab = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 0.038, 22)), travertineTopMat);
    topSlab.position.y = 0.49;
    const book = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.028, 0.15)), bronzeFrameMat);
    book.position.set(-0.04, 0.523, 0.02);
    book.rotation.y = 0.22;
    const brassObj = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 12, 10)), champagneMat);
    brassObj.position.set(0.08, 0.55, -0.04);
    stGroup.add(plinth, ped, neckRing, topSlab, book, brassObj);
    group.add(stGroup);
    return stGroup;
  };
  buildLuxurySideTable(-2.28, -16.25);
  buildLuxurySideTable(2.08, -16.25);

  // Interactive Walnut & Champagne Collaboration Display Totem facing Rear Lounge seating
  const collabScreenGroup = new THREE.Group();
  collabScreenGroup.position.set(-3.85, 0.16, -15.85);
  collabScreenGroup.rotation.y = Math.PI * 0.68;
  const colBase = new THREE.Mesh(track(createRoundedSlabGeometry(1.16, 0.44, 0.06, 0.05, 0.012, 3, 1)), champagneMat);
  colBase.position.y = 0.03;
  const colPed = new THREE.Mesh(track(createRoundedSlabGeometry(0.96, 0.28, 0.68, 0.04, 0.012, 3, 1)), walnutMat);
  colPed.position.y = 0.4;
  const colBezel = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 0.96, 0.07)), monBodyMat);
  colBezel.position.set(0, 1.24, 0.02);
  const colRim = new THREE.Mesh(track(new THREE.BoxGeometry(1.67, 1.01, 0.045)), champagneMat);
  colRim.position.set(0, 1.24, 0.01);
  const colScr = new THREE.Mesh(track(new THREE.PlaneGeometry(1.52, 0.86)), screens.meetingMat);
  colScr.position.set(0, 1.24, 0.06);
  const colHeader = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 0.026, 0.04)), warmCoveMat);
  colHeader.position.set(0, 1.78, 0.04);
  const colPayload = { interactionType: "panel", panelId: "services-experience" };
  [colPed, colBezel, colRim, colScr].forEach((m) => {
    m.userData = colPayload;
    meetingPanelMeshes.push(m);
  });
  collabScreenGroup.add(colBase, colPed, colBezel, colRim, colScr, colHeader);
  group.add(collabScreenGroup);

  const { group: rearLoungeSofaGroup, primaryMesh: rearLoungeSofa } = furniture.buildLuxuryExecutiveSofa({
    x: -0.1,
    y: 0.16,
    z: -16.25,
    rotY: 0,
    scale: 1.0,
    seatWidth: 3.1,
    seatDepth: 0.98,
    castShadow: false,
    parent: group,
  });
  registerSofaInteractive(rearLoungeSofaGroup, "off-rear-sofa");
  const { group: rearLoungeChairLGroup, primaryMesh: rearLoungeChairL } = furniture.buildLuxuryExecutiveSofa({
    x: -2.18,
    y: 0.16,
    z: -14.65,
    rotY: Math.PI * 0.58,
    scale: 1.0,
    seatWidth: 1.06,
    seatDepth: 0.88,
    oneSeater: true,
    castShadow: false,
    parent: group,
  });
  registerSofaInteractive(rearLoungeChairLGroup, "off-rear-chair-l");
  const { group: rearLoungeChairRGroup, primaryMesh: rearLoungeChairR } = furniture.buildLuxuryExecutiveSofa({
    x: 1.98,
    y: 0.16,
    z: -14.65,
    rotY: -Math.PI * 0.58,
    scale: 1.0,
    seatWidth: 1.06,
    seatDepth: 0.88,
    oneSeater: true,
    castShadow: false,
    parent: group,
  });
  registerSofaInteractive(rearLoungeChairRGroup, "off-rear-chair-r");
  const { primaryMesh: rearLoungeTable } = furniture.buildLuxuryCoffeeTable({
    x: -0.1,
    y: 0.16,
    z: -14.6,
    width: 1.34,
    depth: 0.78,
    height: 0.38,
    topMat: travertineTopMat,
    baseMat: walnutMat,
    woodMat: walnutMat,
    accentMat: champagneMat,
    withDecor: true,
    castShadow: false,
    parent: group,
  });

  const OPEN_RADIUS = 2.65;
  const CLOSE_RADIUS = 3.15;

  const setDoorManualOverride = (doorId, openOrNull) => {
    const door = autoDoorControllers.find((d) => d.id === doorId);
    if (!door) return false;
    if (openOrNull === null) {
      door.manualOverride = null;
    } else {
      door.manualOverride = Boolean(openOrNull);
    }
    return true;
  };

  const toggleDoorManualOverride = (doorId) => {
    const door = autoDoorControllers.find((d) => d.id === doorId);
    if (!door) return false;
    const currentlyOpen = door.isOpen || door.openAmount > 0.5;
    door.manualOverride = !currentlyOpen;
    return door.manualOverride;
  };

  /**
   * Updates all 7 sliding double-leaf glass doors cleanly:
   * - Closed doors remain SOLID (`manualOverride === false` or manual closed state is never bypassed on impact).
   * - Open doors auto-hold whenever any character occupies the doorway track (`inTrackDanger`),
   *   preventing leaves from ever closing through a standing visitor or NPC.
   * - Auto-opening triggers ONLY for actors flagged `{ autoOpen: true }` (e.g., guided tour,
   *   zone quick-nav, patrol NPC), while manual player `WASD` tests closed doors realistically
   *   until the visitor opens them via E or Clicking the glass door.
   */
  const updateDoors = (dt = 0.016, actors = [], reducedMotion = false) => {
    const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.08);
    for (let i = 0; i < autoDoorControllers.length; i += 1) {
      const door = autoDoorControllers[i];
      let minDist = Infinity;
      let autoOpenDist = Infinity;
      let inTrackDanger = false;

      for (let a = 0; a < actors.length; a += 1) {
        const actor = actors[a];
        if (!actor) continue;
        const pos = actor.pos || actor;
        const dx = pos.x - door.wallX;
        const dz = pos.z - door.centerZ;
        const dist = Math.hypot(dx, dz);
        if (dist < minDist) minDist = dist;
        if (actor.autoOpen && dist < autoOpenDist) {
          autoOpenDist = dist;
        }

        if (
          Math.abs(dx) <= 0.62 &&
          pos.z >= door.minZ - 0.16 &&
          pos.z <= door.maxZ + 0.16
        ) {
          inTrackDanger = true;
        }
      }

      if (door.manualOverride !== null && minDist > CLOSE_RADIUS + 0.75) {
        door.manualOverride = null;
      }

      let wantsOpen;
      if (door.openAmount > 0.24 && inTrackDanger) {
        // Safety pause: never slide glass door leaves through a character standing inside doorway track
        wantsOpen = true;
      } else if (door.manualOverride !== null) {
        wantsOpen = door.manualOverride;
      } else {
        wantsOpen = door.isOpen
          ? autoOpenDist <= CLOSE_RADIUS
          : autoOpenDist <= OPEN_RADIUS;
      }
      door.isOpen = wantsOpen;

      const target = wantsOpen ? 1 : 0;
      if (reducedMotion) {
        door.openAmount = target;
      } else {
        const rate = wantsOpen ? 8.8 : 5.8;
        door.openAmount += (target - door.openAmount) * Math.min(1, safeDt * rate);
        if (Math.abs(target - door.openAmount) < 0.002) {
          door.openAmount = target;
        }
      }

      for (let l = 0; l < door.leafRigs.length; l += 1) {
        const leaf = door.leafRigs[l];
        leaf.leafGroup.position.z =
          leaf.closedZ + (leaf.openZ - leaf.closedZ) * door.openAmount;
      }

      door.passable = door.openAmount >= 0.94;
    }
    return autoDoorControllers;
  };

  const getDoorStates = () => autoDoorControllers;

  return {
    group,
    receptionTargets: [waitSofa, waitOneSeaterS, waitOneSeaterN].filter(Boolean),
    loungeTargets: [rearLoungeSofa, rearLoungeChairL, rearLoungeChairR, rearLoungeTable].filter(Boolean),
    seatInteractiveMeshes,
    meetingPanelMeshes,
    doorInteractiveMeshes,
    l2Board,
    updateDoors,
    getDoorStates,
    setDoorManualOverride,
    toggleDoorManualOverride,
  };
}
