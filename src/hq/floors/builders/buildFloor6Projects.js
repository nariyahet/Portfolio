import * as THREE from "three";
import { createUpperFloorShell } from "../createUpperFloorShell";
import { FLOOR6_PROJECTS_DATA } from "../floorContentData";

/**
 * Floor 6 — Project Gallery
 * Exhibition pedestals displaying verified projects (SmartBilling, Real Estate,
 * Dashboard, Tic-Tac-Toe, Stone Paper Scissors, Currency Converter) with
 * authentic screenshots, technology stacks, GitHub & Live Demo links.
 */
export function buildFloor6Projects(scene, ctx, quality, collisionSystem) {
  const shell = createUpperFloorShell(scene, ctx, quality, collisionSystem, 6, {
    headerBadge: "FLOOR 06 · EXHIBITION",
  });
  const { mats, loadProjectTexture } = ctx;
  const { galleryProjects, getStationForProject } = FLOOR6_PROJECTS_DATA;

  shell.addSkylineView();

  // Gallery layout: 2 spacious exhibition rows of 3 illuminated pedestals
  // Leaving wide walkways across x = -3.4, +3.4 and z = -3.6, +0.4, +4.2
  const positions = [
    { x: -6.2, z: -1.4, rotY: 0.28, ix: -5.2, iz: 0.1 },
    { x: 0.0, z: -1.6, rotY: 0.0, ix: 0.0, iz: 0.0 },
    { x: 6.2, z: -1.4, rotY: -0.28, ix: 5.2, iz: 0.1 },
    { x: -6.2, z: 2.5, rotY: 0.32, ix: -4.8, iz: 1.5 },
    { x: 0.0, z: 2.5, rotY: Math.PI, ix: 0.0, iz: 1.2 },
    { x: 6.2, z: 2.5, rotY: -0.32, ix: 4.8, iz: 1.5 },
  ];

  galleryProjects.slice(0, positions.length).forEach((project, idx) => {
    const slot = positions[idx];
    const station = {
      ...getStationForProject(project),
      interactPos: { x: slot.ix, z: slot.iz },
    };

    const previewTex = loadProjectTexture(project.image);
    if (previewTex) {
      shell.trackRes(previewTex);
    }

    const pGroup = new THREE.Group();
    pGroup.position.set(slot.x, 0.1, slot.z);
    pGroup.rotation.y = slot.rotY;
    shell.group.add(pGroup);

    // Titanium Graphite exhibition pedestal + preview screen + backlit nameplate
    const base = shell.addBox(1.85, 0.16, 1.05, 0, 0.08, 0, mats.graphite, {
      parent: pGroup,
      castShadow: true,
    });
    const column = shell.addBox(1.15, 0.96, 0.62, 0, 0.64, -0.08, mats.titanium, {
      parent: pGroup,
      castShadow: true,
    });
    const bezel = shell.addBox(2.2, 1.38, 0.12, 0, 1.72, 0, mats.graphite, {
      parent: pGroup,
      castShadow: true,
    });
    // Offset trim behind bezel cleanly so rear faces are non-coplanar (prevents z-fighting)
    const trim = shell.addBox(2.28, 1.44, 0.05, 0, 1.72, -0.045, mats.iceSilver, {
      parent: pGroup,
    });

    const screenMat = previewTex
      ? shell.trackRes(new THREE.MeshBasicMaterial({ map: previewTex }))
      : shell.makeRichScreenMaterial(project.title, project.type, project.technologies);
    const screen = new THREE.Mesh(
      shell.trackRes(new THREE.PlaneGeometry(2.04, 1.24)),
      screenMat,
    );
    screen.position.set(0, 1.72, 0.07);
    pGroup.add(screen);

    // Front lower plaque reading project title & stack
    const plaqueMat = shell.makeRichScreenMaterial(
      project.title,
      project.technologies.join(" · "),
      [],
      { badge: project.image ? "LIVE PREVIEW" : "INTERFACE", width: 512, height: 150 },
    );
    const plaque = new THREE.Mesh(
      shell.trackRes(new THREE.PlaneGeometry(1.45, 0.42)),
      plaqueMat,
    );
    plaque.position.set(0, 0.66, 0.24);
    pGroup.add(plaque);

    shell.addCollider(slot.x - 1.1, slot.x + 1.1, slot.z - 0.65, slot.z + 0.65, `fl6-stand-${idx}`);
    shell.registerInteractive([base, column, bezel, trim, screen, plaque], station);
  });

  shell.addPlant(-8.8, -5.2, 1.0);
  shell.addPlant(8.8, -5.2, 1.0);
  shell.addPlant(-8.8, 4.5, 1.0);
  shell.addPlant(8.8, 4.5, 1.0);

  return {
    floorNumber: 6,
    group: shell.group,
    stations: shell.stations,
    interactiveMeshes: shell.interactiveMeshes,
    dispose: shell.dispose,
  };
}
