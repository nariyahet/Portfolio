import * as THREE from "three";
import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR10_PENTHOUSE_DATA } from "../floorContentData";

/**
 * Floor 10 — CEO Penthouse
 * Luxury executive office featuring panoramic city skyline views, large CEO desk
 * with dual monitors & laptop, leather executive chair, fluted Graphite branding wall,
 * private seating lounge, and 4-seat executive meeting corner.
 */
export function buildFloor10Penthouse(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 10, {
    headerBadge: "LEVEL 10 · EXECUTIVE PENTHOUSE",
    headerSubline: "Het Nariya · Founder's Executive Suite",
  });
  const { mats, createSignTexture } = ctx;
  const { stations } = FLOOR10_PENTHOUSE_DATA;

  // Dense Elevated City Skyline outside South panoramic glass windows
  shell.addSkylineView({ extraDense: true });

  // Side Panoramic Glass Windows cut into East & West upper bays (city skyline vista!)
  [-10.2, 10.2].forEach((sx) => {
    shell.addBox(0.1, 3.2, 5.2, sx + (sx < 0 ? 0.12 : -0.12), 2.15, 2.2, mats.glass, {
      receiveShadow: false,
    });
  });

  // Luxury Center CEO Executive Zone Carpet
  shell.addBox(7.2, 0.02, 5.2, 0, 0.11, 1.4, mats.loungeRug);

  // Executive Fluted Branding Backdrop Column Behind CEO Desk (South-Center Vista Wall, low height preserves skyline view above!)
  const brandBacking = shell.addBox(4.4, 1.45, 0.24, 0, 0.85, 4.1, mats.graphite, {
    castShadow: true,
    colliderTag: "fl10-brand-wall",
  });
  shell.addBox(4.52, 0.08, 0.28, 0, 1.6, 4.1, mats.titanium);
  const brandTex = createSignTexture(
    "HETNARIYA.DEV",
    "FOUNDER · EXECUTIVE PENTHOUSE",
    "#252930",
    "#dce1e5",
    "#89939d",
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

  // CEO Executive Desk (facing North toward Elevator Arrival, Skyline Window behind)
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0.1, 1.5);
  shell.group.add(deskGroup);

  const deskTop = shell.addBox(3.4, 0.11, 1.35, 0, 0.82, 0, mats.iceSilver, {
    parent: deskGroup,
    castShadow: true,
  });
  const deskModesty = shell.addBox(3.1, 0.76, 0.16, 0, 0.39, -0.52, mats.graphite, {
    parent: deskGroup,
  });
  shell.addBox(0.75, 0.76, 1.18, -1.25, 0.39, 0, mats.graphite, { parent: deskGroup });
  shell.addBox(0.75, 0.76, 1.18, 1.25, 0.39, 0, mats.graphite, { parent: deskGroup });

  // Dual Ultrawide Monitors + Laptop aligned neatly on CEO Desk surface (y = 0.875)
  const m1 = shell.addBox(0.92, 0.52, 0.05, -0.52, 1.22, 0.25, mats.monitorBody, {
    parent: deskGroup,
    castShadow: true,
  });
  m1.rotation.y = Math.PI - 0.14;
  shell.addBox(0.1, 0.22, 0.06, -0.52, 0.96, 0.25, mats.titanium, { parent: deskGroup });

  const m2 = shell.addBox(0.92, 0.52, 0.05, 0.48, 1.22, 0.25, mats.monitorBody, {
    parent: deskGroup,
    castShadow: true,
  });
  m2.rotation.y = Math.PI + 0.14;
  shell.addBox(0.1, 0.22, 0.06, 0.48, 0.96, 0.25, mats.titanium, { parent: deskGroup });

  // Laptop perched cleanly on right wing of CEO Desk
  const laptopBase = shell.addBox(0.46, 0.03, 0.32, 1.22, 0.89, -0.05, mats.titanium, {
    parent: deskGroup,
  });
  const laptopLid = shell.addBox(0.46, 0.3, 0.03, 1.22, 1.03, 0.1, mats.monitorBody, {
    parent: deskGroup,
  });
  laptopLid.rotation.x = 0.2;

  // Leather Executive Chair positioned behind desk (z = +0.92)
  const execChairSeat = shell.addBox(0.72, 0.12, 0.68, 0, 0.52, 0.95, mats.executiveLeather, {
    parent: deskGroup,
    castShadow: true,
  });
  shell.addBox(0.68, 0.88, 0.12, 0, 0.98, 1.24, mats.executiveLeather, { parent: deskGroup });
  shell.addBox(0.14, 0.44, 0.14, 0, 0.24, 0.95, mats.titanium, { parent: deskGroup });

  shell.addCollider(-1.95, 1.95, 0.65, 2.95, "fl10-ceo-desk");
  shell.registerInteractive(
    [deskTop, deskModesty, m1, m2, laptopBase, laptopLid, execChairSeat],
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

  // East Wing: 4-Seat Executive Meeting Corner
  const meetTable = shell.addBox(1.85, 0.08, 1.85, 6.4, 0.78, 1.8, mats.iceSilver, {
    castShadow: true,
    colliderTag: "fl10-meet-table",
  });
  shell.addBox(0.32, 0.68, 0.32, 6.4, 0.4, 1.8, mats.graphite);
  shell.addBox(3.4, 0.02, 3.4, 6.4, 0.11, 1.8, mats.loungeRug);
  [
    [5.1, 1.8],
    [7.7, 1.8],
    [6.4, 0.5],
    [6.4, 3.1],
  ].forEach(([cx, cz]) => {
    shell.addBox(0.54, 0.1, 0.54, cx, 0.48, cz, mats.executiveLeather);
    shell.addBox(0.1, 0.4, 0.1, cx, 0.25, cz, mats.titanium);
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

  return {
    floorNumber: 10,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    dispose: shell.dispose,
  };
}
