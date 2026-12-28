import * as THREE from "three";
import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR2_COMPANY_DATA } from "../floorContentData";
import {
  animateAmbientHuman,
  createHumanRigFactory,
} from "../../../shared/characters/createRealisticHuman";

/**
 * Floor 2 — Company Overview
 * Identity wall, mission & vision display, company values kiosk,
 * overview presentation screen, visitor kiosk, and seating lounge.
 */
export function buildFloor2Company(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 2, {
    headerBadge: "FLOOR 02 · OVERVIEW",
  });
  const { mats } = ctx;
  const { stations } = FLOOR2_COMPANY_DATA;

  shell.addSkylineView();

  // Central Company Identity Architectural Plinth + Display Wall (south-center, clear path around)
  shell.addBox(4.8, 2.6, 0.34, 0, 1.4, -1.2, mats.graphite, {
    castShadow: true,
    colliderTag: "identity-wall",
  });
  shell.addBox(5.0, 0.14, 0.4, 0, 2.75, -1.2, mats.titanium);
  shell.addWallScreen({
    x: 0,
    y: 1.75,
    z: -1.0,
    rotY: 0,
    w: 4.1,
    h: 1.65,
    heading: FLOOR2_COMPANY_DATA.bannerTitle,
    subline: FLOOR2_COMPANY_DATA.bannerSubtitle,
    bullets: [
      "Het Nariya — Full Stack Developer (BCA 2023–2026 Completed)",
      "Core Stack: React.js · Node.js · Express.js · MySQL",
      "Freelance & Remote Full-Stack Web Applications",
    ],
    badge: "IDENTITY",
    station: {
      ...stations.identity,
      interactPos: { x: 0, z: 0.4 },
    },
  });

  // Back side of central monolith faces Elevator Arrival with Mission & Vision display
  shell.addWallScreen({
    x: 0,
    y: 1.75,
    z: -1.42,
    rotY: Math.PI,
    w: 3.9,
    h: 1.6,
    heading: "MISSION & VISION",
    subline: "Practical Software Engineering",
    bullets: [
      "Clean, responsive React.js user interfaces",
      "Dependable Express REST APIs & MySQL data models",
      "Maintainable products built for real-world utility",
    ],
    badge: "VISION",
    station: {
      ...stations.mission,
      interactPos: { x: 0, z: -2.8 },
    },
  });

  // West Wing: Mission & Core Values Pedestal + Overview Display Wall
  shell.addWallScreen({
    x: -9.85,
    y: 2.0,
    z: -1.2,
    rotY: Math.PI / 2,
    w: 4.2,
    h: 2.1,
    heading: "COMPANY OVERVIEW",
    subline: "End-to-End Web & App Craft",
    bullets: [
      "Frontend Interfaces & Reusable React Components",
      "Authentication, REST Endpoints & Relational Storage",
      "Cross-Device Testing & Responsive Quality",
    ],
    badge: "PRESENTATION",
    station: {
      ...stations.overview || stations.identity,
      id: "fl2-overview-wall",
      interactPos: { x: -7.8, z: -1.2 },
    },
  });

  shell.addInfoStand({
    x: -6.4,
    z: 1.8,
    rotY: 0.42,
    heading: "CORE VALUES",
    subline: "Development Standards",
    bullets: [
      "Clarity & Clean Code",
      "Practical Business Utility",
      "Responsive Design Across Viewports",
    ],
    badge: "VALUES",
    station: {
      ...stations.values,
      interactPos: { x: -5.4, z: 2.6 },
    },
    tag: "fl2-values-stand",
  });

  // East Wing: Visitor Information Kiosk + Digital Overview Wall
  shell.addInfoStand({
    x: 6.4,
    z: -2.2,
    rotY: -0.45,
    heading: "VISITOR KIOSK",
    subline: "Headquarters Directory",
    bullets: [
      "FL 03–04: Tech Lab & Digital Services",
      "FL 05: Main 3D Portfolio Office (/office)",
      "FL 06–10: Projects, Experience, AI & Suite",
    ],
    badge: "DIRECTORY",
    station: {
      ...stations.kiosk,
      interactPos: { x: 5.1, z: -1.4 },
    },
    tag: "fl2-kiosk-stand",
  });

  shell.addWallScreen({
    x: 9.85,
    y: 2.0,
    z: -0.4,
    rotY: -Math.PI / 2,
    w: 3.8,
    h: 1.9,
    heading: "TECH CAPABILITIES",
    subline: "Frontend · Backend · Relational DB",
    bullets: [
      "HTML5 · CSS3 · JavaScript · React.js",
      "Node.js · Express.js · MySQL · REST API",
      "Git & GitHub Version Control",
    ],
    badge: "VERIFIED",
    station: {
      ...stations.mission,
      id: "fl2-cap-screen",
      interactPos: { x: 7.9, z: -0.4 },
    },
  });

  // South Panoramic Premium Visitor Seating Lounge
  shell.addLoungeSet({
    x: 4.8,
    z: 2.9,
    rotY: -0.22,
    station: {
      ...stations.lounge,
      interactPos: { x: 3.6, z: 1.4 },
    },
    tag: "fl2-lounge",
  });

  // Company Host / Ambassador welcoming visitors beside main corridor
  const humanFactory = createHumanRigFactory(quality, shell.trackRes);
  const hostAvatar = humanFactory.createHuman({
    x: 3.4,
    y: 0.1,
    z: -0.8,
    rotY: -0.45,
    gender: "male",
    heightScale: 1.01,
    faceTone: 0xe6be9f,
    hairColor: 0x463022,
    eyeColor: 0x3b2c20,
    hairStyle: "sidePart",
    hasWatch: true,
    shirtMat: humanFactory.makeMat(0xd6c7b4, { roughness: 0.65, cloth: true }),
    pantsMat: humanFactory.makeMat(0x362a24, { roughness: 0.72, cloth: true }),
    beltTone: "cognac",
    idlePhase: 0.4,
    role: "ambassador",
  });
  shell.group.add(hostAvatar.root);
  shell.addCollider(3.08, 3.72, -1.12, -0.48, "fl2-host-stand");
  shell.registerInteractive(hostAvatar.interactiveParts, {
    ...stations.kiosk,
    id: "fl2-host-greeter",
    interactPos: { x: 2.3, z: -0.6 },
  });

  // Decorative Indoor Plants
  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(8.8, 4.4, 1.05);
  shell.addPlant(-8.8, 4.4, 1.05);

  const onUpdate = (elapsed, dt, visitorPos, reducedMotion) => {
    animateAmbientHuman(hostAvatar, elapsed, dt, visitorPos, reducedMotion);
  };

  return {
    floorNumber: 2,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    onUpdate,
    dispose: shell.dispose,
  };
}
