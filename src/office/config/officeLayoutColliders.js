/**
 * Single source of truth for the 6,989.9 sq ft (23.70m x 27.40m = 649.38 m²)
 * Floor 05 Corporate Office architecture colliders, individually expanded rooms,
 * widened 2.50m sliding-glass Meeting Room entrances with >= 1.64m door-to-chair
 * clearance, chair/NPC safety, and thicker 3D camera occluders shared identically
 * by /office and HQ Floor 05.
 */
export const FLOOR5_AREA_METRICS = {
  widthMeters: 23.7,
  lengthMeters: 27.4,
  widthFeet: 77.76,
  lengthFeet: 89.9,
  areaSqMeters: 649.38,
  areaSqFeet: 6989.9,
  minX: -11.8,
  maxX: 11.9,
  minZ: -17.4,
  maxZ: 10.0,
};

export const EXPANDED_OFFICE_LOCAL_BOUNDS = {
  minX: -11.8,
  maxX: 11.9,
  minZ: -17.4,
  maxZ: 12.6,
};

/**
 * Room bounding rects (local XZ) used for individual room sizing, UI room detection,
 * and camera containment so sitting or orbiting inside a glass room never clips outside mullions.
 */
export const OFFICE_LOCAL_ROOM_BOUNDS = {
  l1: { minX: -11.75, maxX: -5.85, minZ: 3.75, maxZ: 9.95 },
  l2: { minX: -11.75, maxX: -5.85, minZ: -3.65, maxZ: 3.65 },
  l3: { minX: -11.75, maxX: -5.85, minZ: -10.5, maxZ: -3.75 },
  l4: { minX: -11.75, maxX: -5.85, minZ: -17.35, maxZ: -10.6 },
  r1: { minX: 5.65, maxX: 11.85, minZ: 3.75, maxZ: 9.95 },
  r2: { minX: 5.65, maxX: 11.85, minZ: -6.05, maxZ: 3.65 },
  r3: { minX: 5.65, maxX: 11.85, minZ: -17.35, maxZ: -6.15 },
};

export const OFFICE_INTERIOR_BOXES = [
  // Exterior glazing walls, flanking front wing closure (z = 10.00), and ceiling
  { id: "ext-west", minX: -12.05, maxX: -11.74, minY: 0, maxY: 4.18, minZ: -17.6, maxZ: 10.2, isPartitionWall: true },
  { id: "ext-east", minX: 11.84, maxX: 12.15, minY: 0, maxY: 4.18, minZ: -17.6, maxZ: 10.2, isPartitionWall: true },
  { id: "ext-rear", minX: -12.05, maxX: 12.15, minY: 0, maxY: 4.18, minZ: -17.65, maxZ: -17.34, isPartitionWall: true },
  { id: "front-wing-west", minX: -12.05, maxX: -6.28, minY: 0, maxY: 4.15, minZ: 9.92, maxZ: 10.22, isPartitionWall: true },
  { id: "front-wing-east", minX: 6.28, maxX: 12.15, minY: 0, maxY: 4.15, minZ: 9.92, maxZ: 10.22, isPartitionWall: true },
  { id: "office-ceiling", minX: -12.05, maxX: 12.15, minY: 3.84, maxY: 4.25, minZ: -17.65, maxZ: 12.8, blocksWalk: false, blocksCamera: true },

  // Left Wing Horizontal Glass Dividers (x in [-11.80..-5.80], 6.00m wide)
  { id: "left-div-l1l2", minX: -11.8, maxX: -5.8, minY: 0.16, maxY: 3.88, minZ: 3.62, maxZ: 3.78, isPartitionWall: true },
  { id: "left-div-l2l3", minX: -11.8, maxX: -5.8, minY: 0.16, maxY: 3.88, minZ: -3.78, maxZ: -3.62, isPartitionWall: true },
  { id: "left-div-l3l4", minX: -11.8, maxX: -5.8, minY: 0.16, maxY: 3.88, minZ: -10.63, maxZ: -10.47, isPartitionWall: true },

  // Left Wing Glass Front Wall Legs (x = -5.80; L1 1.90m, L2 Meeting 2.50m, L3 1.90m, L4 1.90m)
  { id: "left-front-l1-n", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: 7.9, maxZ: 10.0, isPartitionWall: true },
  { id: "left-front-l1-s", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: 3.7, maxZ: 6.0, isPartitionWall: true },
  { id: "left-front-l2-n", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: 1.25, maxZ: 3.7, isPartitionWall: true },
  { id: "left-front-l2-s", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: -3.7, maxZ: -1.25, isPartitionWall: true },
  { id: "left-front-l3-n", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: -6.05, maxZ: -3.7, isPartitionWall: true },
  { id: "left-front-l3-s", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: -10.55, maxZ: -7.95, isPartitionWall: true },
  { id: "left-front-l4-n", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: -13.05, maxZ: -10.55, isPartitionWall: true },
  { id: "left-front-l4-s", minX: -5.9, maxX: -5.7, minY: 0.16, maxY: 3.88, minZ: -17.4, maxZ: -14.95, isPartitionWall: true },

  // Right Wing Horizontal Glass Dividers (x in [+5.60..+11.90], 6.30m wide)
  { id: "right-div-r1r2", minX: 5.6, maxX: 11.9, minY: 0.16, maxY: 3.88, minZ: 3.62, maxZ: 3.78, isPartitionWall: true },
  { id: "right-div-r2r3", minX: 5.6, maxX: 11.9, minY: 0.16, maxY: 3.88, minZ: -6.18, maxZ: -6.02, isPartitionWall: true },

  // Right Wing Glass Front Wall Legs (x = +5.60; R1 1.90m, R2 Conference 2.50m at z in [-0.15..+2.35], R3 CEO 2.50m)
  { id: "right-front-r1-n", minX: 5.5, maxX: 5.7, minY: 0.16, maxY: 3.88, minZ: 7.8, maxZ: 10.0, isPartitionWall: true },
  { id: "right-front-r1-s", minX: 5.5, maxX: 5.7, minY: 0.16, maxY: 3.88, minZ: 3.7, maxZ: 5.9, isPartitionWall: true },
  { id: "right-front-r2-n", minX: 5.5, maxX: 5.7, minY: 0.16, maxY: 3.88, minZ: 2.35, maxZ: 3.7, isPartitionWall: true },
  { id: "right-front-r2-s", minX: 5.5, maxX: 5.7, minY: 0.16, maxY: 3.88, minZ: -6.1, maxZ: -0.15, isPartitionWall: true },
  { id: "right-front-r3-n", minX: 5.5, maxX: 5.7, minY: 0.16, maxY: 3.88, minZ: -7.5, maxZ: -6.1, isPartitionWall: true },
  { id: "right-front-r3-s", minX: 5.5, maxX: 5.7, minY: 0.16, maxY: 3.88, minZ: -17.4, maxZ: -10.0, isPartitionWall: true },

  // Grand Entrance Visitor Waiting Lounge (unwanted brown reception desk completely removed)
  { id: "entrance-wait-sofa", seatId: "off-wait-sofa", minX: -2.96, maxX: -1.94, minY: 0.16, maxY: 1.05, minZ: 4.1, maxZ: 6.4, blocksCamera: false },
  { id: "entrance-wait-table", minX: -1.4, maxX: -0.6, minY: 0.16, maxY: 0.8, minZ: 4.62, maxZ: 5.88, blocksCamera: false },
  { id: "off-wait-chair", seatId: "off-wait-chair", minX: -1.54, maxX: -0.46, minY: 0.16, maxY: 1.05, minZ: 3.26, maxZ: 4.18, blocksCamera: false },
  { id: "off-wait-sofa-n", seatId: "off-wait-sofa-n", minX: -1.54, maxX: -0.46, minY: 0.16, maxY: 1.05, minZ: 6.32, maxZ: 7.24, blocksCamera: false },

  // Central Engineering Workstation Clusters (encloses BOTH oak islands + 16 seated chairs & developers)
  { id: "ws-island-1", minX: -1.5, maxX: 1.3, minY: 0.16, maxY: 1.55, minZ: -2.85, maxZ: 1.85, blocksCamera: false },
  { id: "ws-island-2", minX: -1.5, maxX: 1.3, minY: 0.16, maxY: 1.55, minZ: -10.25, maxZ: -5.55, blocksCamera: false },

  // Enlarged Rear Center Soft Lounge Pavilion (3.10m Executive Sofa + Symmetrical One-Seater Sofas)
  { id: "rear-lounge-sofa", seatId: "off-rear-sofa", minX: -1.68, maxX: 1.48, minY: 0.16, maxY: 1.05, minZ: -16.78, maxZ: -15.72, blocksCamera: false },
  { id: "rear-lounge-table", minX: -0.82, maxX: 0.62, minY: 0.16, maxY: 0.8, minZ: -15.04, maxZ: -14.16, blocksCamera: false },
  { id: "off-rear-chair-l", seatId: "off-rear-chair-l", minX: -2.68, maxX: -1.68, minY: 0.16, maxY: 1.05, minZ: -15.22, maxZ: -14.08, blocksCamera: false },
  { id: "off-rear-chair-r", seatId: "off-rear-chair-r", minX: 1.48, maxX: 2.48, minY: 0.16, maxY: 1.05, minZ: -15.22, maxZ: -14.08, blocksCamera: false },
  { id: "rear-lounge-side-l", minX: -2.62, maxX: -1.94, minY: 0.16, maxY: 0.72, minZ: -16.6, maxZ: -15.9, blocksCamera: false },
  { id: "rear-lounge-side-r", minX: 1.74, maxX: 2.42, minY: 0.16, maxY: 0.72, minZ: -16.6, maxZ: -15.9, blocksCamera: false },
  { id: "rear-lounge-display", minX: -4.25, maxX: -3.45, minY: 0.16, maxY: 1.85, minZ: -16.25, maxZ: -15.45, blocksCamera: false },

  // Left Wing Private Offices (L1, L3, L4 — expanded 6.00m wide)
  { id: "room-l1-desk", minX: -10.17, maxX: -8.65, minY: 0.16, maxY: 1.55, minZ: 5.9, maxZ: 7.8, blocksCamera: false },
  { id: "room-l1-cred", minX: -10.45, maxX: -7.85, minY: 0.16, maxY: 1.1, minZ: 9.28, maxZ: 9.86, blocksCamera: false },
  { id: "off-l1-vchair", seatId: "off-l1-vchair", minX: -8.31, maxX: -7.75, minY: 0.16, maxY: 1.12, minZ: 5.99, maxZ: 6.55, blocksCamera: false },
  { id: "off-l1-vchair-2", seatId: "off-l1-vchair-2", minX: -8.31, maxX: -7.75, minY: 0.16, maxY: 1.12, minZ: 7.15, maxZ: 7.71, blocksCamera: false },

  // Left Meeting Room L2 (478 sq ft: x in [-11.80..-5.80], z in [-3.70..+3.70], 2.50m sliding doorway, 2.08m entrance clearance)
  { id: "room-l2-conf", minX: -10.0, maxX: -8.7, minY: 0.16, maxY: 1.15, minZ: -1.65, maxZ: 1.65, blocksCamera: false },
  { id: "room-l2-cred", minX: -11.74, maxX: -11.24, minY: 0.16, maxY: 1.05, minZ: -1.1, maxZ: 1.1, blocksCamera: false },
  ...[-1.05, 0, 1.05].flatMap((dz, idx) => [
    { id: `off-lmeet-w${idx + 1}`, seatId: `off-lmeet-w${idx + 1}`, minX: -10.74, maxX: -10.14, minY: 0.16, maxY: 1.12, minZ: dz - 0.28, maxZ: dz + 0.28, blocksCamera: false },
    { id: `off-lmeet-e${idx + 1}`, seatId: `off-lmeet-e${idx + 1}`, minX: -8.56, maxX: -7.96, minY: 0.16, maxY: 1.12, minZ: dz - 0.28, maxZ: dz + 0.28, blocksCamera: false },
  ]),
  { id: "off-lmeet-n", seatId: "off-lmeet-n", minX: -9.65, maxX: -9.05, minY: 0.16, maxY: 1.12, minZ: 1.98, maxZ: 2.58, blocksCamera: false },
  { id: "off-lmeet-s", seatId: "off-lmeet-s", minX: -9.65, maxX: -9.05, minY: 0.16, maxY: 1.12, minZ: -2.58, maxZ: -1.98, blocksCamera: false },

  { id: "room-l3-desk", minX: -10.17, maxX: -8.65, minY: 0.16, maxY: 1.55, minZ: -7.95, maxZ: -6.05, blocksCamera: false },
  { id: "room-l3-cred", minX: -11.66, maxX: -11.06, minY: 0.16, maxY: 1.4, minZ: -9.9, maxZ: -7.7, blocksCamera: false },
  { id: "off-l3-vchair", seatId: "off-l3-vchair", minX: -8.31, maxX: -7.75, minY: 0.16, maxY: 1.12, minZ: -7.86, maxZ: -7.3, blocksCamera: false },
  { id: "off-l3-vchair-2", seatId: "off-l3-vchair-2", minX: -8.31, maxX: -7.75, minY: 0.16, maxY: 1.12, minZ: -6.7, maxZ: -6.14, blocksCamera: false },

  { id: "room-l4-desk", minX: -10.17, maxX: -8.65, minY: 0.16, maxY: 1.55, minZ: -14.95, maxZ: -13.05, blocksCamera: false },
  { id: "room-l4-cred", minX: -11.66, maxX: -11.06, minY: 0.16, maxY: 1.4, minZ: -16.8, maxZ: -14.6, blocksCamera: false },
  { id: "off-l4-vchair", seatId: "off-l4-vchair", minX: -8.31, maxX: -7.75, minY: 0.16, maxY: 1.12, minZ: -14.86, maxZ: -14.3, blocksCamera: false },
  { id: "off-l4-vchair-2", seatId: "off-l4-vchair-2", minX: -8.31, maxX: -7.75, minY: 0.16, maxY: 1.12, minZ: -13.7, maxZ: -13.14, blocksCamera: false },

  // Right Wing Lower Private Office R1 (427 sq ft: x in [+5.60..+11.90], z in [+3.70..+10.00])
  { id: "room-r1-desk", minX: 8.55, maxX: 10.07, minY: 0.16, maxY: 1.55, minZ: 5.9, maxZ: 7.8, blocksCamera: false },
  { id: "room-r1-cred", minX: 7.75, maxX: 10.35, minY: 0.16, maxY: 1.1, minZ: 9.28, maxZ: 9.86, blocksCamera: false },
  { id: "off-r1-vchair", seatId: "off-r1-vchair", minX: 7.65, maxX: 8.21, minY: 0.16, maxY: 1.12, minZ: 5.99, maxZ: 6.55, blocksCamera: false },
  { id: "off-r1-vchair-2", seatId: "off-r1-vchair-2", minX: 7.65, maxX: 8.21, minY: 0.16, maxY: 1.12, minZ: 7.15, maxZ: 7.71, blocksCamera: false },

  // Main Executive Conference Room R2 (664.6 sq ft: x in [+5.60..+11.90], z in [-6.10..+3.70],
  // 2.50m sliding doorway z in [-0.15..+2.35], unobstructed north foyer & 1.64m doorway-to-chair clearance)
  { id: "boardroom-table", minX: 8.15, maxX: 9.55, minY: 0.16, maxY: 1.15, minZ: -4.75, maxZ: -0.55, blocksCamera: false },
  { id: "boardroom-credenza", minX: 11.2, maxX: 11.76, minY: 0.16, maxY: 1.25, minZ: -4.45, maxZ: -0.85, blocksCamera: true },
  ...[-1.64, -0.82, 0, 0.82, 1.64].flatMap((dz, idx) => [
    { id: `off-board-w${idx + 1}`, seatId: `off-board-w${idx + 1}`, minX: 7.32, maxX: 7.94, minY: 0.16, maxY: 1.25, minZ: -2.65 + dz - 0.3, maxZ: -2.65 + dz + 0.3, blocksCamera: false },
    { id: `off-board-e${idx + 1}`, seatId: `off-board-e${idx + 1}`, minX: 9.76, maxX: 10.38, minY: 0.16, maxY: 1.25, minZ: -2.65 + dz - 0.3, maxZ: -2.65 + dz + 0.3, blocksCamera: false },
  ]),
  { id: "off-board-n", seatId: "off-board-n", minX: 8.54, maxX: 9.16, minY: 0.16, maxY: 1.25, minZ: -0.52, maxZ: 0.08, blocksCamera: false },
  { id: "off-board-s", seatId: "off-board-s", minX: 8.54, maxX: 9.16, minY: 0.16, maxY: 1.25, minZ: -5.38, maxZ: -4.78, blocksCamera: false },
  { id: "off-board-sofa", seatId: "off-board-sofa", minX: 8.05, maxX: 10.15, minY: 0.16, maxY: 1.05, minZ: 2.52, maxZ: 3.44, blocksCamera: false },
  { id: "off-board-sidetable", minX: 7.42, maxX: 7.98, minY: 0.16, maxY: 0.72, minZ: 2.7, maxZ: 3.26, blocksCamera: false },

  // Grand CEO Executive Suite R3 (766.3 sq ft: x in [+5.60..+11.90], z in [-17.40..-6.10], 2.50m sliding doorway)
  { id: "ceo-desk", minX: 9.1, maxX: 10.6, minY: 0.16, maxY: 1.55, minZ: -12.6, maxZ: -10.1, blocksCamera: false },
  { id: "off-ceo-vchair-1", seatId: "off-ceo-vchair-1", minX: 8.1, maxX: 8.72, minY: 0.16, maxY: 1.15, minZ: -12.5, maxZ: -11.9, blocksCamera: false },
  { id: "off-ceo-vchair-mid", seatId: "off-ceo-vchair-mid", minX: 8.1, maxX: 8.72, minY: 0.16, maxY: 1.15, minZ: -11.65, maxZ: -11.05, blocksCamera: false },
  { id: "off-ceo-vchair-2", seatId: "off-ceo-vchair-2", minX: 8.1, maxX: 8.72, minY: 0.16, maxY: 1.15, minZ: -10.8, maxZ: -10.2, blocksCamera: false },
  { id: "ceo-lounge", minX: 7.72, maxX: 10.58, minY: 0.16, maxY: 1.05, minZ: -16.82, maxZ: -14.58, blocksCamera: false },
  { id: "off-ceo-1seater", seatId: "off-ceo-1seater", minX: 6.96, maxX: 7.94, minY: 0.16, maxY: 1.05, minZ: -15.42, maxZ: -14.28, blocksCamera: false },
  { id: "ceo-bookshelf-east", minX: 11.14, maxX: 11.74, minY: 0.16, maxY: 2.35, minZ: -16.6, maxZ: -14.7, blocksCamera: true },

  // Stationary Ambient NPCs in open foyer & central corridor aisle (prevent character overlap)
  { id: "npc-waiting-lobby", minX: -2.75, maxX: -2.15, minY: 0.16, maxY: 1.85, minZ: 8.75, maxZ: 9.35, blocksCamera: false },
  { id: "npc-collab-west", minX: -2.7, maxX: -2.1, minY: 0.16, maxY: 1.85, minZ: -4.3, maxZ: -3.7, blocksCamera: false },
];

/**
 * Architectural sliding double-leaf glass doors for every private office, meeting room,
 * conference room, and CEO suite on Floor 05 (L1, L2, L3, L4, R1, R2, R3).
 * Both leaves start CLOSED (`openAmount = 0`) and synchronize 1:1 with dynamic leaf colliders.
 */
export const OFFICE_AUTO_DOOR_SPECS = [
  {
    id: "auto-door-l1",
    label: "Private Office L1",
    roomType: "office",
    wing: "left",
    wallX: -5.8,
    minZ: 6.0,
    maxZ: 7.9,
    centerZ: 6.95,
    slideTrackZ: 3.9,
  },
  {
    id: "auto-door-l2",
    label: "Meeting Room L2",
    roomType: "meeting",
    wing: "left",
    wallX: -5.8,
    minZ: -1.25,
    maxZ: 1.25,
    centerZ: 0.0,
    slideTrackZ: 5.1,
  },
  {
    id: "auto-door-l3",
    label: "Private Office L3",
    roomType: "office",
    wing: "left",
    wallX: -5.8,
    minZ: -7.95,
    maxZ: -6.05,
    centerZ: -7.0,
    slideTrackZ: 3.9,
  },
  {
    id: "auto-door-l4",
    label: "Private Office L4",
    roomType: "office",
    wing: "left",
    wallX: -5.8,
    minZ: -14.95,
    maxZ: -13.05,
    centerZ: -14.0,
    slideTrackZ: 3.9,
  },
  {
    id: "auto-door-r1",
    label: "Private Office R1",
    roomType: "office",
    wing: "right",
    wallX: 5.6,
    minZ: 5.9,
    maxZ: 7.8,
    centerZ: 6.85,
    slideTrackZ: 3.9,
  },
  {
    id: "auto-door-r2",
    label: "Conference Room R2",
    roomType: "meeting",
    wing: "right",
    wallX: 5.6,
    minZ: -0.15,
    maxZ: 2.35,
    centerZ: 1.1,
    slideTrackZ: 5.1,
  },
  {
    id: "auto-door-r3",
    label: "CEO Executive Suite R3",
    roomType: "ceo",
    wing: "right",
    wallX: 5.6,
    minZ: -10.0,
    maxZ: -7.5,
    centerZ: -8.75,
    slideTrackZ: 5.1,
  },
];

/**
 * Computes exact world/local collider boxes for the two physical sliding glass door leaves
 * at any `openAmount` in `[0, 1]`. Zero-gap seal at `0`; smoothly parts from the center as
 * visible glass panels slide along the track; unlocks full doorway once leaves clear `[minZ..maxZ]`.
 */
export function computeSlidingDoorLeafColliders(spec, openAmount = 0) {
  const t = Math.max(0, Math.min(1, Number.isFinite(openAmount) ? openAmount : 0));
  const halfSpan = (spec.maxZ - spec.minZ) * 0.5;
  const slideOffset = t * halfSpan;
  const fullyClear = t >= 0.94;
  return [
    {
      id: `${spec.id}-a`,
      parentId: spec.id,
      minX: spec.wallX - 0.11,
      maxX: spec.wallX + 0.11,
      minZ: spec.centerZ + slideOffset,
      maxZ: spec.maxZ + slideOffset,
      enabled: !fullyClear,
    },
    {
      id: `${spec.id}-b`,
      parentId: spec.id,
      minX: spec.wallX - 0.11,
      maxX: spec.wallX + 0.11,
      minZ: spec.minZ - slideOffset,
      maxZ: spec.centerZ - slideOffset,
      enabled: !fullyClear,
    },
  ];
}

export const OFFICE_AUTO_DOOR_BOXES = OFFICE_AUTO_DOOR_SPECS.flatMap((spec) =>
  computeSlidingDoorLeafColliders(spec, 0).map((leaf) => ({
    ...leaf,
    minY: 0.16,
    maxY: 2.55,
    blocksWalk: true,
    blocksCamera: false,
    isPartitionWall: false,
    isAutoDoor: true,
    enabled: true,
  })),
);
