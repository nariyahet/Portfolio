import * as THREE from "three";
import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR8_AI_DATA } from "../floorContentData";

/**
 * Floor 8 — AI Innovation Lab
 * Experimental & planned R&D showcases: neural network sculptural display,
 * ML workflow visualization, data analytics concept demo, and AI automation flow.
 * All stations explicitly indicate Experimental / Planned Concept status.
 */
export function buildFloor8AILab(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 8, {
    headerBadge: "EXPERIMENTAL · PLANNED CONCEPTS",
    headerSubline: "Conceptual R&D Lab (Non-Production Prototypes)",
  });
  const { mats } = ctx;
  const { stations } = FLOOR8_AI_DATA;

  shell.addSkylineView();

  // Central Sculptural 3D Neural Network Core on Titanium Glass Plinth
  const plinth = shell.addBox(2.4, 0.52, 2.4, 0, 0.36, -0.4, mats.graphite, {
    castShadow: true,
    colliderTag: "fl8-neural-plinth",
  });
  shell.addBox(2.55, 0.08, 2.55, 0, 0.64, -0.4, mats.titanium);
  shell.addBox(1.9, 1.85, 1.9, 0, 1.62, -0.4, mats.glass, { receiveShadow: false });

  // Lightweight instanced neural nodes arranged in 3 topology layers inside plinth
  const nodeGeo = shell.trackRes(new THREE.OctahedronGeometry(0.11, 0));
  const nodeCoords = [];
  [-0.55, 0, 0.55].forEach((lx) => {
    [-0.45, 0.45].forEach((lz) => {
      [1.1, 1.65, 2.2].forEach((ly) => {
        nodeCoords.push([lx, ly, -0.4 + lz]);
      });
    });
  });
  const nodes = shell.trackRes(
    new THREE.InstancedMesh(nodeGeo, mats.iceSilver, nodeCoords.length),
  );
  const dummy = new THREE.Object3D();
  nodeCoords.forEach(([nx, ny, nz], idx) => {
    dummy.position.set(nx, ny, nz);
    dummy.rotation.set(idx * 0.3, idx * 0.4, 0);
    dummy.updateMatrix();
    nodes.setMatrixAt(idx, dummy.matrix);
  });
  nodes.instanceMatrix.needsUpdate = true;
  shell.group.add(nodes);

  shell.registerInteractive([plinth, nodes], {
    ...stations.neuralCore,
    interactPos: { x: 0, z: 1.5 },
  });

  // Left Wing: Machine Learning Workflow Display Wall + Research Terminal
  shell.addWallScreen({
    x: -9.85,
    y: 2.05,
    z: -0.4,
    rotY: Math.PI / 2,
    w: 4.8,
    h: 2.15,
    heading: "ML PIPELINE CONCEPT",
    subline: "Status: Planned Research (Not Deployed)",
    bullets: [
      "Stage 1: Structured Data Ingestion & Normalization",
      "Stage 2: Conceptual Feature Extraction & Scoring",
      "Stage 3: REST Inference Wrapper Prototype Study",
    ],
    badge: "CONCEPT",
    station: {
      ...stations.mlPipeline,
      interactPos: { x: -7.8, z: -0.4 },
    },
  });

  shell.addInfoStand({
    x: -6.0,
    z: 2.2,
    rotY: 0.45,
    heading: "ANALYTICS DASHBOARD",
    subline: "Experimental UI Concept",
    bullets: [
      "AI-Assisted Query & Trend Summaries",
      "Conceptual Anomaly Highlight Panel",
      "Explicitly Planned Prototype Only",
    ],
    badge: "EXPERIMENTAL",
    station: {
      ...stations.analyticsDemo,
      interactPos: { x: -4.7, z: 2.0 },
    },
    tag: "fl8-analytics-kiosk",
  });

  // Right Wing: AI Automation Workflow Display + Concept Console
  shell.addWallScreen({
    x: 9.85,
    y: 2.05,
    z: -0.4,
    rotY: -Math.PI / 2,
    w: 4.8,
    h: 2.15,
    heading: "AI AUTOMATION FLOWS",
    subline: "Status: Experimental Concept Exploration",
    bullets: [
      "Trigger -> Validation Queue -> Structured Output",
      "Human-in-the-Loop Verification Checkpoints",
      "Shipped Web Products Live on Floor 6",
    ],
    badge: "PLANNED R&D",
    station: {
      ...stations.automationFlow,
      interactPos: { x: 7.8, z: -0.4 },
    },
  });

  shell.addInfoStand({
    x: 6.0,
    z: 2.2,
    rotY: -0.45,
    heading: "R&D PROTOTYPE NOTICE",
    subline: "Concept Clarity Guarantee",
    bullets: [
      "All Floor 8 exhibits represent planned experiments",
      "Verified deployed projects reside on Floor 6",
    ],
    badge: "LAB NOTE",
    station: {
      ...stations.mlPipeline,
      id: "fl8-notice-kiosk",
      interactPos: { x: 4.7, z: 2.0 },
    },
    tag: "fl8-notice-kiosk",
  });

  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(-8.8, 4.5, 1.0);
  shell.addPlant(8.8, 4.5, 1.0);

  return {
    floorNumber: 8,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    dispose: shell.dispose,
  };
}
