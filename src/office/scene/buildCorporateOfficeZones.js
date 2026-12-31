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
    parent.add(lg);
    return lg;
  };

  const addGlassPartition = (w, d, x, z, h = 2.45) => {
    addBox(w, h, d, x, 0.16 + h / 2, z, glassMat, false, false);
    addBox(w + 0.04, 0.1, d + 0.04, x, 0.21, z, bronzeFrameMat, false, true);
    addBox(w + 0.04, 0.06, d + 0.04, x, 0.16 + h, z, bronzeFrameMat, false, false);
  };

  const createAutoGlassDoorLeaf = (hingeX, hingeZ, closedRotY, openRotY, width = 0.88, height = 2.34) => {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(hingeX, 0.16, hingeZ);
    doorPivot.rotation.y = closedRotY;

    const glass = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, height, width)), glassMat);
    glass.position.set(0, height / 2, width / 2);

    const stileHinge = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, height, 0.045)), bronzeFrameMat);
    stileHinge.position.set(0, height / 2, 0.02);

    const stileLock = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, height, 0.045)), bronzeFrameMat);
    stileLock.position.set(0, height / 2, width - 0.02);

    const railTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.055, width)), bronzeFrameMat);
    railTop.position.set(0, height - 0.025, width / 2);

    const railBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.08, width)), bronzeFrameMat);
    railBot.position.set(0, 0.04, width / 2);

    [-0.04, 0.04].forEach((hx) => {
      const handle = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 8)),
        champagneMat,
      );
      handle.position.set(hx, 1.08, width - 0.12);
      doorPivot.add(handle);
    });

    doorPivot.add(glass, stileHinge, stileLock, railTop, railBot);
    group.add(doorPivot);
    return { pivot: doorPivot, closedRotY, openRotY };
  };

  // Smart Automatic Private Office Doors (L1, L2, L3, L4, R1, R2, R3) — start CLOSED
  const autoDoorControllers = OFFICE_AUTO_DOOR_SPECS.map((spec) => ({
    ...spec,
    isOpen: false,
    openAmount: 0,
    passable: false,
    leafRigs: spec.leaves.map((leaf) =>
      createAutoGlassDoorLeaf(leaf.hingeX, leaf.hingeZ, leaf.closedRotY, leaf.openRotY, leaf.width),
    ),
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
    cg.add(base, body, top);
    group.add(cg);
    return cg;
  };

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
  }) => {
    addBox(4.0, 0.022, 4.4, rugX, 0.174, rugZ, wovenRugMat, false, true);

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
      woodMat: honeyOakMat,
      trimMat: champagneMat,
      chairFacingSide: "back",
      castShadow: false,
      parent: group,
    });

    // Desk Blotter, Wireless Keyboard & Mouse facing the seated executive
    const padX = deskX + execSign * 0.22;
    addBox(0.28, 0.008, 0.58, padX, surfaceY + 0.004, deskZ, matteCharcoalMat);
    addBox(0.13, 0.016, 0.36, padX, surfaceY + 0.014, deskZ + execSign * 0.05, matteCharcoalMat);
    addBox(0.09, 0.018, 0.06, padX, surfaceY + 0.014, deskZ - execSign * 0.22, champagneMat);

    // Main Desk Monitor angled cleanly toward the seated executive
    const monGroup = new THREE.Group();
    monGroup.position.set(deskX - execSign * 0.16, surfaceY, deskZ + execSign * 0.44);
    monGroup.rotation.y = facingEast ? -Math.PI / 2 + 0.34 : Math.PI / 2 - 0.34;
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.016, 0.12)), champagneMat);
    foot.position.y = 0.008;
    const neck = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.22, 0.04)), bronzeFrameMat);
    neck.position.set(0, 0.12, -0.015);
    const panel = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.36, 0.03)), monBodyMat);
    panel.position.set(0, 0.26, 0.01);
    const scr = new THREE.Mesh(track(new THREE.PlaneGeometry(0.56, 0.3)), monScreenMat);
    scr.position.set(0, 0.26, 0.027);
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
    return topMesh;
  };

  // ========================
  // 1. LEFT WING GLASS PARTITIONS & WIDE DOORWAYS (x in [-10.50..-5.30])
  // ========================
  addGlassPartition(5.2, 0.09, -7.9, 3.8, 2.45);
  addGlassPartition(5.2, 0.09, -7.9, -3.1, 2.45);
  addGlassPartition(5.2, 0.09, -7.9, -9.6, 2.45);

  const leftFrontLegs = [
    [7.65, 9.9], // L1 [door 6.05..7.65]
    [3.8, 6.05],
    [1.25, 3.8], // L2 Meeting [double door -0.55..+1.25]
    [-3.1, -0.55],
    [-5.55, -3.1], // L3 [door -7.15..-5.55]
    [-9.6, -7.15],
    [-12.05, -9.6], // L4 [door -13.65..-12.05]
    [-16.1, -13.65],
  ];
  leftFrontLegs.forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, -5.3, (z0 + z1) * 0.5, 2.45);
  });

  const postGeo = track(new THREE.BoxGeometry(0.12, 2.48, 0.12));
  const leftPostZ = [9.9, 7.65, 6.05, 3.8, 1.25, -0.55, -3.1, -5.55, -7.15, -9.6, -12.05, -13.65, -16.1];
  const rightPostZ = [9.9, 7.65, 6.05, 3.8, 3.1, 0.9, -5.6, -7.4, -9.4, -16.1];
  const postsInst = new THREE.InstancedMesh(postGeo, bronzeFrameMat, leftPostZ.length + rightPostZ.length);
  let pIdx = 0;
  leftPostZ.forEach((pz) => {
    dummy.position.set(-5.3, 1.4, pz);
    dummy.updateMatrix();
    postsInst.setMatrixAt(pIdx++, dummy.matrix);
  });
  rightPostZ.forEach((pz) => {
    dummy.position.set(5.0, 1.4, pz);
    dummy.updateMatrix();
    postsInst.setMatrixAt(pIdx++, dummy.matrix);
  });
  postsInst.instanceMatrix.needsUpdate = true;
  group.add(postsInst);

  [
    [-5.3, 6.85, 1.66],
    [-5.3, 0.35, 1.86],
    [-5.3, -6.35, 1.66],
    [-5.3, -12.85, 1.66],
    [5.0, 6.85, 1.66],
    [5.0, 2.0, 2.26],
    [5.0, -8.4, 2.06],
  ].forEach(([dx, dz, dw]) => {
    addBox(0.12, 0.08, dw, dx, 2.58, dz, bronzeFrameMat, false, false);
  });

  // Automatic double-leaf glass doors for L1, L2, L3, L4 instantiated in autoDoorControllers above (closed by default)

  // Build L1, L3, L4 Spacious Private Offices with occupied-ready PC setups
  buildPrivateOfficeFurniture({
    deskX: -8.2,
    deskZ: 6.85,
    facingEast: true,
    credX: -8.35,
    credZ: 9.48,
    credRotY: 0,
    rugX: -7.9,
    rugZ: 6.85,
    monScreenMat: screens.devScreenMats[0],
    laptopScreenMat: screens.devScreenMats[6],
  });
  buildPrivateOfficeFurniture({
    deskX: -8.2,
    deskZ: -6.35,
    facingEast: true,
    credX: -10.08,
    credZ: -8.0,
    credRotY: Math.PI / 2,
    rugX: -7.9,
    rugZ: -6.35,
    monScreenMat: screens.devScreenMats[2],
    laptopScreenMat: screens.devScreenMats[1],
  });
  buildPrivateOfficeFurniture({
    deskX: -8.2,
    deskZ: -12.85,
    facingEast: true,
    credX: -10.08,
    credZ: -14.5,
    credRotY: Math.PI / 2,
    rugX: -7.9,
    rugZ: -12.85,
    monScreenMat: screens.devScreenMats[3],
    laptopScreenMat: screens.devScreenMats[5],
  });

  // L2 Dedicated Left-Wing Meeting Room (z in [-3.10..+3.80], 5.20m x 6.90m = 386 sq ft)
  addBox(4.0, 0.022, 5.2, -7.9, 0.174, 0.35, wovenRugMat, false, true);
  furniture.buildConferenceTable({
    x: -7.9,
    y: 0.16,
    z: 0.35,
    rotY: Math.PI / 2,
    width: 3.4,
    depth: 1.22,
    height: 0.74,
    cornerRadius: 0.2,
    topMat: honeyOakMat,
    trimMat: champagneMat,
    pedestalMat: darkOakMat,
    inlayMat: travertineTopMat,
    castShadow: false,
    parent: group,
  });
  // Open Laptops on Left Meeting Room Table (surface at y = 0.95, placed on oak sides clear of marble inlay facing each chair row)
  addOpenLaptop(group, -8.28, 0.95, 1.05, -Math.PI / 2 + 0.12, screens.meetingMat);
  addOpenLaptop(group, -7.52, 0.95, -0.45, Math.PI / 2 - 0.12, screens.devScreenMats[4]);

  [-1.05, 0, 1.05].forEach((dz) => {
    furniture.buildWalnutCreamChair({
      x: -8.98,
      y: 0.16,
      z: 0.35 + dz,
      rotY: Math.PI / 2,
      scale: 0.8,
      highBack: false,
      castShadow: false,
      parent: group,
    });
    furniture.buildWalnutCreamChair({
      x: -6.82,
      y: 0.16,
      z: 0.35 + dz,
      rotY: -Math.PI / 2,
      scale: 0.8,
      highBack: false,
      castShadow: false,
      parent: group,
    });
  });
  furniture.buildWalnutCreamChair({
    x: -7.9,
    y: 0.16,
    z: 2.52,
    rotY: Math.PI,
    scale: 0.8,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  furniture.buildWalnutCreamChair({
    x: -7.9,
    y: 0.16,
    z: -1.82,
    rotY: 0,
    scale: 0.8,
    highBack: false,
    castShadow: false,
    parent: group,
  });

  // West Wall Presentation Display + Credenza inside L2 Meeting Room
  addOakCredenza(-10.12, 0.35, Math.PI / 2);
  const l2TvBezel = addBox(0.06, 1.12, 1.98, -10.35, 2.02, 0.35, monBodyMat);
  const l2TvFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.02, 1.16, 2.02)),
    champagneMat,
  );
  l2TvFrame.position.set(-10.37, 2.02, 0.35);
  const l2TvScr = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.86, 1.0)),
    screens.meetingMat,
  );
  l2TvScr.position.set(-10.315, 2.02, 0.35);
  l2TvScr.rotation.y = Math.PI / 2;
  group.add(l2TvBezel, l2TvFrame, l2TvScr);
  addBox(0.14, 0.045, 2.8, -7.9, 3.45, 0.35, warmCoveMat, false, false);

  // ========================
  // 2. RIGHT WING PARTITIONS & LOWER-RIGHT PRIVATE OFFICE R1
  // ========================
  addGlassPartition(5.5, 0.09, 7.75, 3.8, 2.45);
  addGlassPartition(5.5, 0.09, 7.75, -5.6, 2.45);

  [
    [7.65, 9.9],
    [3.8, 6.05],
    [3.1, 3.8],
    [-5.6, 0.9],
    [-7.4, -5.6],
    [-16.1, -9.4],
  ].forEach(([z0, z1]) => {
    addGlassPartition(0.09, z1 - z0, 5.0, (z0 + z1) * 0.5, 2.45);
  });

  // Automatic double-leaf glass doors for R1, R2, R3 instantiated in autoDoorControllers above (closed by default)

  buildPrivateOfficeFurniture({
    deskX: 8.1,
    deskZ: 6.85,
    facingEast: false,
    credX: 8.35,
    credZ: 9.48,
    credRotY: 0,
    rugX: 7.75,
    rugZ: 6.85,
    monScreenMat: screens.devScreenMats[5],
    laptopScreenMat: screens.devScreenMats[7],
  });

  // ========================
  // 3. GRAND ENTRANCE RECEPTION COUNTER & FULL-SCALE VISITOR WAITING SOFA (z in [+3.80..+9.90])
  // ========================
  const recMat = furniture.makeWoodMat(0x523828, 0x342115, 0.42);
  const { topMesh: recTop, frontMesh: recApron } = furniture.buildExecutiveDesk({
    x: 1.55,
    y: 0.16,
    z: 7.45,
    rotY: -0.22,
    width: 1.95,
    depth: 0.78,
    topMat: travertineTopMat,
    woodMat: recMat,
    trimMat: champagneMat,
    chairFacingSide: "back",
    castShadow: false,
    parent: group,
  });

  // Grouped Monitor + Check-In Screen + Keyboard + Mouse rotated flush with Reception Counter
  const recPropGroup = new THREE.Group();
  recPropGroup.position.set(1.55, 0.16 + 0.77, 7.45);
  recPropGroup.rotation.y = -0.22;

  const recBlotter = new THREE.Mesh(deskPadGeo, matteCharcoalMat);
  recBlotter.position.set(-0.22, 0.004, -0.06);
  const recKbd = new THREE.Mesh(deskKbdGeo, matteCharcoalMat);
  recKbd.position.set(-0.24, 0.015, -0.08);
  const recMouse = new THREE.Mesh(deskMouseGeo, champagneMat);
  recMouse.position.set(0.02, 0.015, -0.08);

  const recMonBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.016, 0.12)), champagneMat);
  recMonBase.position.set(0.42, 0.008, 0.02);
  const recMonStem = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.2, 0.04)), bronzeFrameMat);
  recMonStem.position.set(0.42, 0.11, 0.0);
  const recMonWrap = new THREE.Group();
  recMonWrap.position.set(0.42, 0.25, 0.02);
  recMonWrap.rotation.y = -0.25;
  const recMonBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.34, 0.03)), monBodyMat);
  const recMonFrontScr = new THREE.Mesh(track(new THREE.PlaneGeometry(0.52, 0.28)), screens.receptionMat);
  recMonFrontScr.position.z = 0.017;
  const recMonBackScr = new THREE.Mesh(track(new THREE.PlaneGeometry(0.52, 0.28)), screens.receptionMat);
  recMonBackScr.position.z = -0.017;
  recMonBackScr.rotation.y = Math.PI;
  recMonWrap.add(recMonBody, recMonFrontScr, recMonBackScr);

  recPropGroup.add(recBlotter, recKbd, recMouse, recMonBase, recMonStem, recMonWrap);
  group.add(recPropGroup);

  // Full-Scale Executive Visitor Waiting Sofa (Image 7 Luxury Tufted Cream + Chocolate Frame) & Cream/Walnut Chair
  addBox(3.25, 0.022, 3.45, -1.35, 0.174, 5.15, wovenRugMat, false, true);
  const { primaryMesh: waitSofa } = furniture.buildLuxuryExecutiveSofa({
    x: -2.25,
    y: 0.16,
    z: 5.15,
    rotY: Math.PI / 2,
    scale: 1.0,
    seatWidth: 2.65,
    seatDepth: 0.96,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: waitChair } = furniture.buildWalnutCreamChair({
    x: 0.25,
    y: 0.16,
    z: 4.65,
    rotY: -Math.PI * 0.42,
    scale: 0.86,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  furniture.buildLuxuryCoffeeTable({
    x: -0.9,
    y: 0.16,
    z: 5.15,
    rotY: Math.PI / 2,
    width: 1.24,
    depth: 0.72,
    height: 0.38,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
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

  const monStandGeo = track(new THREE.BoxGeometry(0.11, 0.16, 0.12));
  const monBodyGeo = track(new THREE.BoxGeometry(0.036, 0.36, 0.6));
  const monScreenGeo = track(new THREE.PlaneGeometry(0.54, 0.3));
  const kbdGeo = track(new THREE.BoxGeometry(0.13, 0.018, 0.36));
  const mouseGeo = track(new THREE.BoxGeometry(0.09, 0.018, 0.058));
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

  const islandDesks = new THREE.InstancedMesh(clusterTopGeo, honeyOakMat, 2);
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
  const monStands = new THREE.InstancedMesh(monStandGeo, bronzeFrameMat, wsCount);
  const monBodies = new THREE.InstancedMesh(monBodyGeo, monBodyMat, wsCount);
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

    dummy.position.set(monX, 0.96, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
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

    dummy.position.set(kbdX, 0.895, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    kbds.setMatrixAt(i, dummy.matrix);

    dummy.position.set(kbdX, 0.895, mouseZ);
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
    monStands,
    monBodies,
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
  // 5. FULL-SCALE REAR PANORAMIC SOFT LOUNGE PAVILION (Image 7 Executive Sofa + Image 8 Cream/Walnut Chairs)
  // ========================
  addBox(5.2, 0.024, 3.8, -0.1, 0.174, -14.0, wovenRugMat, false, true);
  const { primaryMesh: rearLoungeSofa } = furniture.buildLuxuryExecutiveSofa({
    x: -0.1,
    y: 0.16,
    z: -14.95,
    rotY: 0,
    scale: 1.0,
    seatWidth: 3.1,
    seatDepth: 0.98,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairL } = furniture.buildWalnutCreamChair({
    x: -1.78,
    y: 0.16,
    z: -13.38,
    rotY: Math.PI * 0.68,
    scale: 0.86,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: rearLoungeChairR } = furniture.buildWalnutCreamChair({
    x: 1.58,
    y: 0.16,
    z: -13.38,
    rotY: -Math.PI * 0.68,
    scale: 0.86,
    highBack: false,
    castShadow: false,
    parent: group,
  });
  const { primaryMesh: rearLoungeTable } = furniture.buildLuxuryCoffeeTable({
    x: -0.1,
    y: 0.16,
    z: -13.38,
    width: 1.34,
    depth: 0.78,
    height: 0.38,
    topMat: travertineTopMat,
    baseMat: darkOakMat,
    woodMat: honeyOakMat,
    accentMat: sageGreenMat,
    withDecor: true,
    castShadow: false,
    parent: group,
  });

  const OPEN_RADIUS = 2.25;
  const CLOSE_RADIUS = 2.75;

  const updateDoors = (dt = 0.016, actors = [], reducedMotion = false) => {
    const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.08);
    for (let i = 0; i < autoDoorControllers.length; i += 1) {
      const door = autoDoorControllers[i];
      let minDist = Infinity;
      let thresholdOccupied = false;

      for (let a = 0; a < actors.length; a += 1) {
        const actor = actors[a];
        if (!actor) continue;
        const dx = actor.x - door.wallX;
        const dz = actor.z - door.centerZ;
        const dist = Math.hypot(dx, dz);
        if (dist < minDist) minDist = dist;

        if (
          Math.abs(dx) <= 0.72 &&
          actor.z >= door.minZ - 0.32 &&
          actor.z <= door.maxZ + 0.32
        ) {
          thresholdOccupied = true;
        }
      }

      const wantsOpen =
        thresholdOccupied ||
        (door.isOpen ? minDist <= CLOSE_RADIUS : minDist <= OPEN_RADIUS);
      door.isOpen = wantsOpen;

      const target = wantsOpen ? 1 : 0;
      if (reducedMotion) {
        door.openAmount = target;
      } else {
        const rate = wantsOpen ? 9.5 : 5.5;
        door.openAmount += (target - door.openAmount) * Math.min(1, safeDt * rate);
        if (Math.abs(target - door.openAmount) < 0.002) {
          door.openAmount = target;
        }
      }

      for (let l = 0; l < door.leafRigs.length; l += 1) {
        const leaf = door.leafRigs[l];
        leaf.pivot.rotation.y =
          leaf.closedRotY + (leaf.openRotY - leaf.closedRotY) * door.openAmount;
      }

      door.passable = thresholdOccupied || door.openAmount > 0.42;
    }
    return autoDoorControllers;
  };

  const getDoorStates = () => autoDoorControllers;

  return {
    group,
    receptionTargets: [recTop, recApron, waitSofa, waitChair].filter(Boolean),
    loungeTargets: [rearLoungeSofa, rearLoungeChairL, rearLoungeChairR, rearLoungeTable].filter(Boolean),
    updateDoors,
    getDoorStates,
  };
}
