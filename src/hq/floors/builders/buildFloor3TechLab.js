import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR3_TECH_DATA } from "../floorContentData";

/**
 * Floor 3 — Technology Lab
 * Developer multi-monitor workstations, software architecture wall display,
 * database & API console, AI dev workstation, server rack array, and collaboration area.
 */
export function buildFloor3TechLab(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 3, {
    headerBadge: "FLOOR 03 · TECH LAB",
  });
  const { mats } = ctx;
  const { stations } = FLOOR3_TECH_DATA;

  shell.addSkylineView();

  // West Wing: Dual Multi-Monitor Developer Workstations
  shell.addWorkstation({
    x: -6.4,
    z: -1.8,
    rotY: Math.PI / 2,
    monitorCount: 3,
    screenTitle: "FRONTEND WORKSTATION",
    screenSub: "React.js · HTML5 · CSS3",
    station: {
      ...stations.workstations,
      interactPos: { x: -4.4, z: -1.8 },
    },
    tag: "fl3-dev-1",
  });

  shell.addWorkstation({
    x: -6.4,
    z: 2.2,
    rotY: Math.PI / 2,
    monitorCount: 2,
    screenTitle: "AI DEV WORKSTATION",
    screenSub: "Exploratory Workflow & QA",
    station: {
      ...stations.aiWorkstation,
      interactPos: { x: -4.4, z: 2.2 },
    },
    tag: "fl3-ai-ws",
  });

  // West Wall Interactive Software Architecture Diagram
  shell.addWallScreen({
    x: -9.85,
    y: 2.05,
    z: 0.2,
    rotY: Math.PI / 2,
    w: 4.5,
    h: 2.1,
    heading: "SOFTWARE ARCHITECTURE",
    subline: "React Client -> Express REST API -> MySQL",
    bullets: [
      "Client: Modular UI & Responsive State Flows",
      "API: Auth Sessions, Validation & Route Handlers",
      "Database: Normalized Relational Tables & Queries",
    ],
    badge: "SYSTEM MAP",
    station: {
      ...stations.architecture,
      interactPos: { x: -7.9, z: 0.2 },
    },
  });

  // East Wing: Database & API Console + Server Rack Array
  shell.addWorkstation({
    x: 5.8,
    z: -2.0,
    rotY: -Math.PI / 2,
    monitorCount: 2,
    screenTitle: "DATABASE & API LAB",
    screenSub: "MySQL · Node.js · Express",
    station: {
      ...stations.databaseApi,
      interactPos: { x: 4.0, z: -2.0 },
    },
    tag: "fl3-db-ws",
  });

  // Titanium Graphite Server Rack Towers along East Wall
  const rackInteractive = [];
  [-0.3, 1.4, 3.1].forEach((rz, idx) => {
    const rack = shell.addBox(0.95, 2.55, 1.25, 9.35, 1.38, rz, mats.graphite, {
      castShadow: true,
      colliderTag: `fl3-rack-${idx}`,
    });
    shell.addBox(0.06, 2.4, 1.1, 8.85, 1.38, rz, mats.titanium);
    // Subtle recessed LED telemetry bars
    for (let ledIdx = 0; ledIdx < 4; ledIdx++) {
      shell.addBox(
        0.04,
        0.06,
        0.72,
        8.8,
        0.65 + ledIdx * 0.45,
        rz,
        mats.ceilingLight,
        { receiveShadow: false },
      );
    }
    rackInteractive.push(rack);
  });
  shell.registerInteractive(rackInteractive, {
    ...stations.serverRack,
    interactPos: { x: 7.4, z: 1.4 },
  });

  // Center-South Collaboration Area (Table + Display Kiosk + Chairs)
  const collabTable = shell.addBox(3.4, 0.1, 1.65, 0.8, 0.84, 2.3, mats.iceSilver, {
    castShadow: true,
    colliderTag: "fl3-collab-table",
  });
  shell.addBox(0.32, 0.72, 0.9, 0.8, 0.44, 2.3, mats.graphite);
  [
    [-0.1, 1.25],
    [1.7, 1.25],
    [-0.1, 3.35],
    [1.7, 3.35],
  ].forEach(([cx, cz]) => {
    shell.addBox(0.52, 0.1, 0.52, cx, 0.52, cz, mats.chairFabric);
    shell.addBox(0.1, 0.42, 0.1, cx, 0.28, cz, mats.titanium);
  });
  shell.registerInteractive([collabTable], {
    ...stations.collaboration,
    interactPos: { x: 0.8, z: 0.2 },
  });

  // Interactive Tech Wall Display on East Wall North Side
  shell.addWallScreen({
    x: 9.85,
    y: 2.05,
    z: -3.2,
    rotY: -Math.PI / 2,
    w: 3.4,
    h: 1.85,
    heading: "DATABASE & API STACK",
    subline: "Verified Portfolio Technologies",
    bullets: [
      "REST Endpoints & Auth Middleware",
      "Relational Joins, CRUD & Low-Stock Queries",
      "Git Branching & Automated Vite Builds",
    ],
    badge: "LAB SCREEN",
    station: {
      ...stations.databaseApi,
      id: "fl3-db-wall",
      interactPos: { x: 7.8, z: -3.2 },
    },
  });

  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(-8.8, 4.6, 1.0);

  return {
    floorNumber: 3,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    dispose: shell.dispose,
  };
}
