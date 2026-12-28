import * as THREE from "three";
import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR10_PENTHOUSE_DATA } from "../floorContentData";
import { createHumanRigFactory } from "../../../shared/characters/createRealisticHuman";
import { createLuxuryFurnitureFactory } from "../../../shared/furniture/createLuxuryFurniture";

/**
 * Floor 10 — CEO Penthouse
 * Luxury executive office featuring panoramic city skyline views, large Ivory & Walnut CEO desk
 * with clear center sightline to the Founder/CEO character, leather executive chair & visitor seating,
 * Champagne Gold branding wall, private seating lounge, and 4-seat executive meeting corner.
 */
export function buildFloor10Penthouse(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 10, {
    headerBadge: "LEVEL 10 · EXECUTIVE PENTHOUSE",
    headerSubline: "Het Nariya · Founder's Executive Suite",
  });
  const { mats, createSignTexture } = ctx;
  const { stations } = FLOOR10_PENTHOUSE_DATA;
  const furniture = createLuxuryFurnitureFactory(quality, shell.trackRes);

  const fl10IvoryMat = furniture.makeMarbleMat(0xe9ded0, 0xcab69b, 0.26);
  const fl10IvoryBoucleMat = furniture.makeFabricMat(0xede4d8, 0xd9cbb8, 0.88);
  const fl10WalnutMat = furniture.makeWoodMat(0x62412c, 0x452b1b, 0.36);
  const fl10DeepBrownMat = furniture.makeLeatherMat(0x49352c, 0.44);
  const fl10CognacMat = furniture.makeLeatherMat(0x824d31, 0.42);
  const fl10ChampagneMat = furniture.makeMetalMat(0xc5a477, 0.28, 0.85);

  // Dense Elevated City Skyline outside South panoramic glass windows
  shell.addSkylineView({ extraDense: true });

  // Side Panoramic Glass Windows cut into East & West upper bays (city skyline vista!)
  [-10.2, 10.2].forEach((sx) => {
    shell.addBox(0.1, 3.2, 5.2, sx + (sx < 0 ? 0.12 : -0.12), 2.15, 2.2, mats.glass, {
      receiveShadow: false,
    });
  });

  // Luxury Center CEO Executive Zone Carpet
  shell.addBox(7.4, 0.02, 5.4, 0, 0.108, 1.4, fl10ChampagneMat);
  shell.addBox(7.1, 0.024, 5.1, 0, 0.112, 1.4, fl10IvoryMat);

  // Executive Walnut & Champagne Gold Branding Backdrop Behind CEO Desk
  const brandBacking = shell.addBox(4.4, 1.45, 0.24, 0, 0.85, 4.1, fl10DeepBrownMat, {
    castShadow: true,
    colliderTag: "fl10-brand-wall",
  });
  shell.addBox(4.52, 0.08, 0.28, 0, 1.6, 4.1, fl10ChampagneMat);
  const brandTex = createSignTexture(
    "HETNARIYA.DEV",
    "FOUNDER · EXECUTIVE PENTHOUSE",
    "#49352C",
    "#E9DED0",
    "#C5A477",
  );
  if (brandTex) {
    shell.trackRes(brandTex);
    const brandMat = shell.trackRes(new THREE.MeshBasicMaterial({ map: brandTex }));
    const brandSign = new THREE.Mesh(
      shell.trackRes(new THREE.PlaneGeometry(3.8, 1.05)),
      brandMat,
    );
    brandSign.position.set(0, 0.92, 3.96);
    brandSign.rotation.y = Math.PI;
    shell.group.add(brandSign);
    shell.registerInteractive([brandBacking, brandSign], {
      ...stations.brandingWall,
      interactPos: { x: 0, z: 2.8 },
    });
  }

  // Luxury Waterfall Ivory Marble & Fluted Walnut CEO Executive Desk
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0.12, 1.5);
  shell.group.add(deskGroup);

  const { topMesh: deskTop, frontMesh: deskModesty } = furniture.buildExecutiveDesk({
    x: 0,
    y: 0,
    z: 0,
    rotY: 0,
    width: 3.55,
    depth: 1.35,
    topMat: fl10IvoryMat,
    woodMat: fl10WalnutMat,
    trimMat: fl10ChampagneMat,
    chairFacingSide: "front",
    parent: deskGroup,
  });

  // Wing-positioned Monitor & Slim Laptop so CEO's center sightline stays unobstructed
  const m1 = shell.addBox(0.88, 0.48, 0.05, -0.96, 1.05, 0.25, mats.monitorBody, {
    parent: deskGroup,
    castShadow: true,
  });
  m1.rotation.y = Math.PI - 0.28;
  shell.addBox(0.1, 0.22, 0.06, -0.96, 0.85, 0.25, fl10ChampagneMat, { parent: deskGroup });

  const laptopBase = shell.addBox(0.46, 0.03, 0.32, 0.98, 0.78, -0.05, fl10ChampagneMat, {
    parent: deskGroup,
  });
  const laptopLid = shell.addBox(0.46, 0.3, 0.03, 0.98, 0.92, 0.1, mats.monitorBody, {
    parent: deskGroup,
  });
  laptopLid.rotation.x = 0.2;

  // High-Back Contoured Ivory & Deep Brown Executive Chair behind desk (z = +1.02 -> world z = 2.52)
  const { primaryMesh: execChairSeat } = furniture.buildExecutiveChair({
    x: 0,
    y: 0,
    z: 1.02,
    rotY: Math.PI,
    outerMat: fl10DeepBrownMat,
    cushionMat: fl10IvoryBoucleMat,
    metalMat: fl10ChampagneMat,
    highBack: true,
    parent: deskGroup,
  });

  // Realistic Male CEO / Founder seated naturally behind Floor 10 Executive Desk (Reference Image 1 Style)
  const humanFactory = createHumanRigFactory(quality, shell.trackRes);
  const ceoAvatar = humanFactory.createHuman({
    x: 0,
    y: 0.1,
    z: 2.38,
    rotY: Math.PI,
    gender: "male",
    heightScale: 1.04,
    jawWidth: 1.02,
    faceTone: 0xe8c3a8,
    lipColor: 0xc27e70,
    hairColor: 0x5c3c29,
    eyeColor: 0x453022,
    hairStyle: "pompadourWave",
    facialHair: "trimmedBeard",
    rolledSleeves: true,
    hasWatch: true,
    shirtMat: humanFactory.makeMat(0xf4f1ec, { roughness: 0.6, cloth: true }),
    pantsMat: humanFactory.makeMat(0x2a2f38, { roughness: 0.68, cloth: true }),
    beltTone: "cognac",
    seated: true,
    seatedY: 0.54,
    idlePhase: 0.5,
    role: "executive",
  });
  shell.group.add(ceoAvatar.root);

  shell.addCollider(-1.95, 1.95, 0.65, 3.05, "fl10-ceo-desk");
  shell.registerInteractive(
    [deskTop, deskModesty, m1, laptopBase, laptopLid, execChairSeat, ...ceoAvatar.interactiveParts],
    {
      ...stations.ceoDesk,
      interactPos: { x: 0, z: -0.25 },
    },
  );

  // West Wing: Panoramic Private Executive Lounge
  shell.addLoungeSet({
    x: -6.4,
    z: 1.8,
    rotY: 0.45,
    station: {
      ...stations.skylineLounge,
      interactPos: { x: -4.6, z: 0.6 },
    },
    tag: "fl10-private-lounge",
  });

  // East Wing: Round Honed Marble Executive Meeting Table & 4 Sculpted Barrel Chairs
  shell.addBox(3.4, 0.02, 3.4, 6.4, 0.11, 1.8, fl10IvoryMat);
  const { primaryMesh: meetTable } = furniture.buildLuxuryCoffeeTable({
    x: 6.4,
    y: 0.12,
    z: 1.8,
    width: 1.85,
    depth: 1.85,
    height: 0.74,
    topMat: fl10IvoryMat,
    baseMat: fl10ChampagneMat,
    woodMat: fl10WalnutMat,
    accentMat: fl10CognacMat,
    round: true,
    withDecor: true,
    parent: shell.group,
  });
  [
    [5.1, 1.8, Math.PI * 0.5],
    [7.7, 1.8, -Math.PI * 0.5],
    [6.4, 0.5, 0],
    [6.4, 3.1, Math.PI],
  ].forEach(([cx, cz, crot]) => {
    furniture.buildVisitorArmchair({
      x: cx,
      y: 0.12,
      z: cz,
      rotY: crot,
      upholsteryMat: fl10DeepBrownMat,
      accentMat: fl10CognacMat,
      frameMat: fl10ChampagneMat,
      backDirection: "back",
      parent: shell.group,
    });
  });
  shell.addCollider(4.65, 8.15, 0.05, 3.55, "fl10-meeting-zone");
  shell.registerInteractive([meetTable], {
    ...stations.meetingCorner,
    interactPos: { x: 4.1, z: 0.6 },
  });

  // Architectural Wall Displays flanking West & East walls
  shell.addWallScreen({
    x: -9.85,
    y: 2.05,
    z: -2.2,
    rotY: Math.PI / 2,
    w: 3.6,
    h: 1.85,
    heading: "EXECUTIVE BRIEF",
    subline: "Het Nariya · Software Development",
    bullets: [
      "Full Stack Web Applications (React, Node, Express, MySQL)",
      "Independent Real-World Builds & Case Studies",
      "Direct Inquiries Welcome at /contact",
    ],
    badge: "FOUNDER NOTE",
    station: {
      ...stations.ceoDesk,
      id: "fl10-brief-wall",
      interactPos: { x: -7.8, z: -2.2 },
    },
  });

  shell.addPlant(-8.8, -5.2, 1.05);
  shell.addPlant(8.8, -5.2, 1.05);
  shell.addPlant(-8.8, 4.6, 1.15);
  shell.addPlant(8.8, 4.6, 1.15);

  let execGreetBlend = 0;
  const onUpdate = (elapsed, dt, visitorPos, reducedMotion) => {
    const distToVisitor = visitorPos
      ? Math.hypot(visitorPos.x - ceoAvatar.root.position.x, visitorPos.z - ceoAvatar.root.position.z)
      : 99;
    const isGreeting = distToVisitor < 5.2;
    execGreetBlend += ((isGreeting ? 1 : 0) - execGreetBlend) * Math.min(1, dt * 4.5);

    const idleBreath = reducedMotion ? 0 : Math.sin(elapsed * 2.0) * 0.007;
    ceoAvatar.bodyPivot.position.y = ceoAvatar.seatedY + idleBreath;

    // Seated leg pose
    ceoAvatar.leftLegPivot.rotation.x = -1.28;
    ceoAvatar.rightLegPivot.rotation.x = -1.28;
    ceoAvatar.leftKneePivot.rotation.x = 1.26;
    ceoAvatar.rightKneePivot.rotation.x = 1.26;

    // Head look toward approaching visitor
    let targetHeadYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.6) * 0.12;
    if (isGreeting && visitorPos) {
      const worldYaw = Math.atan2(
        visitorPos.x - ceoAvatar.root.position.x,
        visitorPos.z - ceoAvatar.root.position.z,
      );
      let relYaw = worldYaw - ceoAvatar.root.rotation.y;
      while (relYaw > Math.PI) relYaw -= Math.PI * 2;
      while (relYaw < -Math.PI) relYaw += Math.PI * 2;
      targetHeadYaw = Math.max(-0.6, Math.min(0.6, relYaw));
    }
    ceoAvatar.headPivot.rotation.y += (targetHeadYaw - ceoAvatar.headPivot.rotation.y) * Math.min(1, dt * 6);

    const typingWave = reducedMotion ? 0 : Math.sin(elapsed * 6.5) * 0.04;
    ceoAvatar.leftArmPivot.rotation.x = -0.58 + typingWave * (1 - execGreetBlend);
    ceoAvatar.leftForearmPivot.rotation.x = -0.78;

    const gestureBob = reducedMotion ? 0 : Math.sin(elapsed * 3.8) * 0.08;
    const targetRightArmX = THREE.MathUtils.lerp(-0.58 - typingWave, -0.95 + gestureBob, execGreetBlend);
    const targetRightForeX = THREE.MathUtils.lerp(-0.78, -0.62 + gestureBob * 0.4, execGreetBlend);
    ceoAvatar.rightArmPivot.rotation.x += (targetRightArmX - ceoAvatar.rightArmPivot.rotation.x) * Math.min(1, dt * 8);
    ceoAvatar.rightForearmPivot.rotation.x += (targetRightForeX - ceoAvatar.rightForearmPivot.rotation.x) * Math.min(1, dt * 8);
  };

  return {
    floorNumber: 10,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    onUpdate,
    dispose: shell.dispose,
  };
}
