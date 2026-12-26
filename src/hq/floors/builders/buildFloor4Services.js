import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR4_SERVICES_DATA } from "../floorContentData";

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

  // Center-East Panoramic Client Consultation Lounge
  const consultTable = shell.addBox(2.6, 0.08, 1.5, 4.6, 0.78, 2.5, mats.iceSilver, {
    castShadow: true,
    colliderTag: "fl4-consult-table",
  });
  shell.addBox(0.32, 0.68, 0.75, 4.6, 0.4, 2.5, mats.graphite);
  shell.addBox(3.4, 0.02, 2.6, 4.6, 0.11, 2.5, mats.loungeRug);
  [
    [3.1, 2.5],
    [6.1, 2.5],
    [4.6, 1.2],
    [4.6, 3.8],
  ].forEach(([cx, cz]) => {
    shell.addBox(0.56, 0.1, 0.56, cx, 0.48, cz, mats.loungeChair);
    shell.addBox(0.12, 0.4, 0.12, cx, 0.26, cz, mats.titanium);
  });
  shell.registerInteractive([consultTable], {
    ...stations.consultation,
    interactPos: { x: 2.3, z: 2.0 },
  });

  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(8.8, 4.3, 1.0);

  return {
    floorNumber: 4,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    dispose: shell.dispose,
  };
}
