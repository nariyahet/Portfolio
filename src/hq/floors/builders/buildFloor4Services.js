import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR4_SERVICES_DATA } from "../floorContentData";
import {
  animateAmbientHuman,
  createHumanRigFactory,
} from "../../../shared/characters/createRealisticHuman";

/**
 * Floor 4 — Digital Services Studio
 * Web Dev studio, UI/UX workstation, Graphic Design station, Full-Stack/SaaS presentation,
 * Service category display walls, and Client consultation area.
 */
export function buildFloor4Services(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 4, {
    headerBadge: "FLOOR 04 · SERVICES STUDIO",
  });
  const { mats } = ctx;
  const { stations, services } = FLOOR4_SERVICES_DATA;

  shell.addSkylineView();

  // West Zone: Web Development Studio + UI/UX Design Workstation + Graphic Design Studio
  shell.addWorkstation({
    x: -6.4,
    z: -2.4,
    rotY: Math.PI / 2,
    monitorCount: 2,
    screenTitle: "WEB DEV STUDIO",
    screenSub: "HTML · CSS · JavaScript",
    station: {
      ...stations.webStudio,
      interactPos: { x: -4.4, z: -2.4 },
    },
    tag: "fl4-web-ws",
  });

  shell.addWorkstation({
    x: -6.4,
    z: 0.9,
    rotY: Math.PI / 2,
    monitorCount: 2,
    screenTitle: "UI / UX STUDIO",
    screenSub: "React.js · Responsive Systems",
    station: {
      ...stations.uiuxDesign,
      interactPos: { x: -4.4, z: 0.9 },
    },
    tag: "fl4-uiux-ws",
  });

  shell.addInfoStand({
    x: -6.2,
    z: 3.7,
    rotY: 0.55,
    heading: "GRAPHIC DESIGN",
    subline: "Photoshop · Illustrator",
    bullets: [
      "Digital Banners & Brand Templates",
      "Promotional Graphics & UI Assets",
    ],
    badge: "DESIGN",
    station: {
      ...stations.graphicDesign,
      interactPos: { x: -4.8, z: 3.2 },
    },
    tag: "fl4-graphic-stand",
  });

  // West Wall Service Categories Showcase Screen
  shell.addWallScreen({
    x: -9.85,
    y: 2.05,
    z: -0.6,
    rotY: Math.PI / 2,
    w: 4.8,
    h: 2.15,
    heading: "DIGITAL SERVICE CATEGORIES",
    subline: "Editable Studio Offering Catalog",
    bullets: services.slice(0, 5).map((s) => `${s.title} — ${s.technologies.join(", ")}`),
    badge: "SERVICES",
    station: {
      ...stations.consultation,
      id: "fl4-categories-wall",
      interactPos: { x: -7.9, z: -0.6 },
    },
  });

  // East Wall Full-Stack & SaaS Capabilities Display Wall
  shell.addWallScreen({
    x: 9.85,
    y: 2.05,
    z: -0.6,
    rotY: -Math.PI / 2,
    w: 4.8,
    h: 2.15,
    heading: "FULL-STACK & SAAS STUDIO",
    subline: "Frontend + Backend APIs + MySQL",
    bullets: [
      "React.js Dashboards & Business Portals",
      "Express.js REST APIs & Auth Security",
      "Structured MySQL Database Integration",
    ],
    badge: "FULL-STACK",
    station: {
      ...stations.fullstackSaas,
      interactPos: { x: 7.9, z: -0.6 },
    },
  });

  // East Workstation for SaaS / Backend Architecture Presentation
  shell.addInfoStand({
    x: 6.4,
    z: -2.6,
    rotY: -0.45,
    heading: "SAAS PRESENTATION",
    subline: "SmartBilling & Real Estate Architecture",
    bullets: [
      "Role-Based Admin & Inventory Workflows",
      "Invoice Generation & Reporting Modules",
    ],
    badge: "ARCHITECTURE",
    station: {
      ...stations.fullstackSaas,
      id: "fl4-saas-kiosk",
      interactPos: { x: 5.0, z: -1.8 },
    },
    tag: "fl4-saas-stand",
  });

  // Center-East Panoramic Client Consultation Lounge (Sculpted Marble Table + 4 Barrel Armchairs)
  shell.addBox(3.4, 0.02, 2.6, 4.6, 0.11, 2.5, mats.loungeRug);
  const { primaryMesh: consultTable } = shell.furniture.buildLuxuryCoffeeTable({
    x: 4.6,
    y: 0.12,
    z: 2.5,
    width: 2.55,
    depth: 1.48,
    height: 0.7,
    topMat: mats.iceSilver,
    baseMat: mats.titanium,
    woodMat: mats.graphite,
    withDecor: true,
    parent: shell.group,
  });
  shell.addCollider(3.3, 5.9, 1.75, 3.25, "fl4-consult-table");
  [
    [3.1, 2.5, Math.PI * 0.5],
    [6.1, 2.5, -Math.PI * 0.5],
    [4.6, 1.2, 0],
    [4.6, 3.8, Math.PI],
  ].forEach(([cx, cz, crot]) => {
    shell.furniture.buildVisitorArmchair({
      x: cx,
      y: 0.12,
      z: cz,
      rotY: crot,
      upholsteryMat: mats.loungeChair,
      accentMat: mats.graphite,
      frameMat: mats.titanium,
      backDirection: "back",
      parent: shell.group,
    });
  });
  shell.registerInteractive([consultTable], {
    ...stations.consultation,
    interactPos: { x: 2.3, z: 2.0 },
  });

  // Female UI/UX & Digital Product Specialist by Consultation Wing
  const humanFactory = createHumanRigFactory(quality, shell.trackRes);
  const studioLead = humanFactory.createHuman({
    x: 3.2,
    y: 0.1,
    z: -1.6,
    rotY: -0.55,
    gender: "female",
    heightScale: 0.98,
    jawWidth: 0.94,
    faceTone: 0xf1d1bb,
    lipColor: 0xc4776a,
    hairColor: 0x5a3122,
    eyeColor: 0x453528,
    hairStyle: "sleekPonytail",
    hasBlazer: true,
    hasWatch: true,
    shirtMat: humanFactory.makeMat(0x9c5a42, { roughness: 0.62, cloth: true }),
    pantsMat: humanFactory.makeMat(0xe0d6c8, { roughness: 0.68, cloth: true }),
    beltTone: "cognac",
    idlePhase: 1.7,
    role: "designLead",
  });
  shell.group.add(studioLead.root);
  shell.addCollider(2.88, 3.52, -1.92, -1.28, "fl4-design-lead");
  shell.registerInteractive(studioLead.interactiveParts, {
    ...stations.consultation,
    id: "fl4-design-host",
    interactPos: { x: 2.0, z: -1.2 },
  });

  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(8.8, 4.3, 1.0);

  const onUpdate = (elapsed, dt, visitorPos, reducedMotion) => {
    animateAmbientHuman(studioLead, elapsed, dt, visitorPos, reducedMotion);
  };

  return {
    floorNumber: 4,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    onUpdate,
    dispose: shell.dispose,
  };
}
