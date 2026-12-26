import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR7_EXPERIENCE_DATA } from "../floorContentData";

/**
 * Floor 7 — Experience Center
 * Project-based experience pillars, verified technical skills wall,
 * development workflow showcase, and engineering problem-solving kiosk.
 */
export function buildFloor7Experience(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 7, {
    headerBadge: "FLOOR 07 · EXPERIENCE",
  });
  const { mats } = ctx;
  const { pillars, skillsOverviewStation, workflowStation } = FLOOR7_EXPERIENCE_DATA;

  shell.addSkylineView();

  // Three Architectural Experience Pillar Displays across central gallery arc
  const pillarCoords = [
    { x: -5.6, z: -1.4, rotY: 0.28, ix: -4.4, iz: 0.1 },
    { x: 0.0, z: -0.9, rotY: 0.0, ix: 0.0, iz: 0.6 },
    { x: 5.6, z: -1.4, rotY: -0.28, ix: 4.4, iz: 0.1 },
  ];

  pillars.forEach((pillar, idx) => {
    const slot = pillarCoords[idx];
    shell.addInfoStand({
      x: slot.x,
      z: slot.z,
      rotY: slot.rotY,
      heading: `${pillar.code}. ${pillar.title}`,
      subline: pillar.badge,
      bullets: [
        ...pillar.highlights,
        `Stack: ${pillar.tags.join(" · ")}`,
      ],
      badge: "VERIFIED",
      station: {
        ...pillar,
        interactPos: { x: slot.ix, z: slot.iz },
      },
      tag: `fl7-pillar-${idx}`,
    });
  });

  // West Wall: Technical Skills Expertise Visualization
  shell.addWallScreen({
    x: -9.85,
    y: 2.05,
    z: 0.2,
    rotY: Math.PI / 2,
    w: 4.8,
    h: 2.15,
    heading: "SKILLS EXPERTISE MATRIX",
    subline: "Frontend · Backend · Database · Design",
    bullets: [
      "Frontend: JavaScript (90%) · React.js (82%) · HTML5 · CSS3",
      "Backend & DB: Node.js · Express.js · MySQL · REST APIs",
      "Tools & Design: Git / GitHub · Photoshop · Illustrator",
    ],
    badge: "SKILLS",
    station: {
      ...skillsOverviewStation,
      interactPos: { x: -7.8, z: 0.2 },
    },
  });

  // East Wall: Development Workflow & Problem-Solving Showcase
  shell.addWallScreen({
    x: 9.85,
    y: 2.05,
    z: 0.2,
    rotY: -Math.PI / 2,
    w: 4.8,
    h: 2.15,
    heading: "ENGINEERING WORKFLOW",
    subline: "Problem Solving & Full-Stack Delivery",
    bullets: [
      "01. Scope Requirements & Normalize Relational Schema",
      "02. Build Modular React Components & REST Endpoints",
      "03. Test Auth, State Transitions & Multi-Viewport UI",
    ],
    badge: "WORKFLOW",
    station: {
      ...workflowStation,
      interactPos: { x: 7.8, z: 0.2 },
    },
  });

  // South Center Problem-Solving & BCA Education Honor Plinth
  shell.addInfoStand({
    x: 0.0,
    z: 3.1,
    rotY: Math.PI,
    heading: "BCA DEGREE · 2023–2026",
    subline: "Bachelor of Computer Applications (Completed)",
    bullets: [
      "Independent Real-World Project Development",
      "Full-Stack Integration, Debugging & QA Testing",
      "Available at /experience and /skills",
    ],
    badge: "ACADEMIC",
    station: {
      ...pillars[2],
      id: "fl7-bca-stand",
      interactPos: { x: 0.0, z: 1.8 },
    },
    tag: "fl7-bca",
  });

  shell.addBox(3.8, 0.02, 2.2, 0, 0.11, 3.1, mats.loungeRug);
  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(-8.8, 4.4, 1.0);
  shell.addPlant(8.8, 4.4, 1.0);

  return {
    floorNumber: 7,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    dispose: shell.dispose,
  };
}
