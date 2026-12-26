import * as THREE from "three";
import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR9_CONFERENCE_DATA } from "../floorContentData";

/**
 * Floor 9 — Executive Conference Center
 * Executive boardroom table & chairs, glass partitions, large wall presentation
 * display, interactive presentation lectern, and digital meeting interface.
 */
export function buildFloor9Conference(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 9, {
    headerBadge: "FLOOR 09 · CONFERENCE SUITE",
  });
  const { mats } = ctx;
  const { stations } = FLOOR9_CONFERENCE_DATA;

  shell.addSkylineView({ extraDense: true });

  // Conference Room Enclosure Carpet & Subtle Glass Acoustic Partitions
  shell.addBox(11.4, 0.02, 7.4, 0, 0.11, 0.3, mats.loungeRug);

  // Left & Right Architectural Glass Acoustic Fin Partitions (clear aisles x < -6.2 and x > +6.2)
  [-5.6, 5.6].forEach((gx, idx) => {
    shell.addBox(0.1, 3.6, 5.6, gx, 1.9, 0.3, mats.glass, {
      receiveShadow: false,
      colliderTag: `fl9-glass-${idx}`,
    });
    shell.addBox(0.16, 0.16, 5.7, gx, 3.74, 0.3, mats.titanium);
    shell.addBox(0.16, 0.24, 5.7, gx, 0.2, 0.3, mats.graphite);
  });

  // Grand Executive Boardroom Table + 8 Ergonomic Executive Chairs
  const tableTop = shell.addBox(5.6, 0.12, 2.2, 0, 0.84, 0.35, mats.graphite, {
    castShadow: true,
    colliderTag: "fl9-conf-table",
  });
  shell.addBox(5.72, 0.04, 2.32, 0, 0.89, 0.35, mats.titanium);
  shell.addBox(0.55, 0.72, 1.2, -1.75, 0.44, 0.35, mats.graphiteMatte);
  shell.addBox(0.55, 0.72, 1.2, 1.75, 0.44, 0.35, mats.graphiteMatte);

  // Subtle recessed tabletop center LED conference bar
  shell.addBox(3.4, 0.025, 0.36, 0, 0.92, 0.35, mats.iceSilver);

  // 8 Executive Leather Chairs around table (3 North, 3 South, 1 West, 1 East head)
  const chairSpots = [
    [-1.6, -1.15, 0],
    [0.0, -1.15, 0],
    [1.6, -1.15, 0],
    [-1.6, 1.85, Math.PI],
    [0.0, 1.85, Math.PI],
    [1.6, 1.85, Math.PI],
    [-3.35, 0.35, Math.PI / 2],
    [3.35, 0.35, -Math.PI / 2],
  ];
  const chairParts = [tableTop];
  chairSpots.forEach(([cx, cz, rotY]) => {
    const cGroup = new THREE.Group();
    cGroup.position.set(cx, 0.1, cz);
    cGroup.rotation.y = rotY;
    shell.group.add(cGroup);
    const seat = shell.addBox(0.58, 0.1, 0.56, 0, 0.46, 0, mats.executiveLeather, {
      parent: cGroup,
    });
    shell.addBox(0.54, 0.68, 0.1, 0, 0.84, -0.24, mats.executiveLeather, {
      parent: cGroup,
    });
    shell.addBox(0.1, 0.4, 0.1, 0, 0.22, 0, mats.titanium, { parent: cGroup });
    chairParts.push(seat);
  });
  shell.addCollider(-3.65, 3.65, -1.35, 2.05, "fl9-table-chairs");
  shell.registerInteractive(chairParts, {
    ...stations.table,
    interactPos: { x: 0, z: -2.6 },
  });

  // East & West Large Presentation Display Walls
  shell.addWallScreen({
    x: -9.85,
    y: 2.1,
    z: 0.35,
    rotY: Math.PI / 2,
    w: 5.4,
    h: 2.35,
    heading: "CAPABILITIES PRESENTATION",
    subline: "Full-Stack Architecture & Live Works",
    bullets: [
      "Full-Stack Business Apps: SmartBilling & Real Estate",
      "Frontend Utilities & Games: CurrencyPro, Tic-Tac-Toe, RPS",
      "Services: Web, Full-Stack, REST APIs, MySQL, Graphic Design",
    ],
    badge: "EXECUTIVE DECK",
    station: {
      ...stations.presentationScreen,
      interactPos: { x: -7.8, z: 0.35 },
    },
  });

  // South-East Digital Meeting Interface Lectern & Secondary Briefing Screen
  shell.addInfoStand({
    x: 7.4,
    z: 2.1,
    rotY: -0.65,
    heading: "DIGITAL MEETING HUB",
    subline: "Remote Client Collaboration",
    bullets: [
      "Requirement Scoping & Sprint Planning",
      "Architecture Walkthroughs & Demos",
      "Direct Contact Form Available (/contact)",
    ],
    badge: "MEETING POD",
    station: {
      ...stations.meetingPod,
      interactPos: { x: 6.4, z: 0.9 },
    },
    tag: "fl9-meeting-pod",
  });

  shell.addWallScreen({
    x: 9.85,
    y: 2.1,
    z: -1.4,
    rotY: -Math.PI / 2,
    w: 3.8,
    h: 1.9,
    heading: "COLLABORATION AGENDA",
    subline: "Het Nariya · Remote & Freelance",
    bullets: [
      "1. Product Requirements & Timeline Alignment",
      "2. UI Design, REST APIs & MySQL Persistence",
      "3. Responsive Browser Verification",
    ],
    badge: "BOARDROOM",
    station: {
      ...stations.meetingPod,
      id: "fl9-agenda-wall",
      interactPos: { x: 7.9, z: -1.4 },
    },
  });

  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(-8.8, 4.4, 1.05);
  shell.addPlant(8.8, 4.4, 1.05);

  return {
    floorNumber: 9,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    dispose: shell.dispose,
  };
}
