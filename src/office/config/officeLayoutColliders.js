/**
 * Single source of truth for the 6,510 sq ft (22.40m x 27.00m = 604.80 m²)
 * Floor 05 Corporate Office architecture colliders, widened doorways, chair clearance,
 * NPC spacing, and thicker 3D camera occluders shared by /office and HQ Floor 05.
 * Unwanted entrance brown desk has been removed.
 */
export const FLOOR5_AREA_METRICS = {
  widthMeters: 22.4,
  lengthMeters: 27.0,
  widthFeet: 73.5,
  lengthFeet: 88.6,
  areaSqMeters: 604.8,
  areaSqFeet: 6510.0,
  minX: -11.2,
  maxX: 11.2,
  minZ: -17.1,
  maxZ: 9.9,
};

export const EXPANDED_OFFICE_LOCAL_BOUNDS = {
  minX: -11.2,
  maxX: 11.2,
  minZ: -17.1,
  maxZ: 12.6,
};

/**
 * Room bounding rects (local XZ) used by camera containment so sitting or
 * orbiting inside a glass room never pushes the camera through partition mullions.
 */
export const OFFICE_LOCAL_ROOM_BOUNDS = {
  l1: { minX: -11.15, maxX: -5.7, minZ: 3.85, maxZ: 9.85 },
  l2: { minX: -11.15, maxX: -5.7, minZ: -3.35, maxZ: 3.75 },
  l3: { minX: -11.15, maxX: -5.7, minZ: -10.15, maxZ: -3.45 },
  l4: { minX: -11.15, maxX: -5.7, minZ: -17.05, maxZ: -10.25 },
  r1: { minX: 5.5, maxX: 11.15, minZ: 3.85, maxZ: 9.85 },
  r2: { minX: 5.5, maxX: 11.15, minZ: -5.85, maxZ: 3.75 },
  r3: { minX: 5.5, maxX: 11.15, minZ: -17.05, maxZ: -5.95 },
};

export const OFFICE_INTERIOR_BOXES = [
  // Exterior glazing walls, flanking front wing closure (z = 9.90), and ceiling
  { id: "ext-west", minX: -11.45, maxX: -11.14, minY: 0, maxY: 4.18, minZ: -17.3, maxZ: 10.1, isPartitionWall: true },
  { id: "ext-east", minX: 11.14, maxX: 11.45, minY: 0, maxY: 4.18, minZ: -17.3, maxZ: 10.1, isPartitionWall: true },
  { id: "ext-rear", minX: -11.45, maxX: 11.45, minY: 0, maxY: 4.18, minZ: -17.35, maxZ: -17.04, isPartitionWall: true },
  { id: "front-wing-west", minX: -11.45, maxX: -6.28, minY: 0, maxY: 4.15, minZ: 9.82, maxZ: 10.12, isPartitionWall: true },
  { id: "front-wing-east", minX: 6.28, maxX: 11.45, minY: 0, maxY: 4.15, minZ: 9.82, maxZ: 10.12, isPartitionWall: true },
  { id: "office-ceiling", minX: -11.45, maxX: 11.45, minY: 3.84, maxY: 4.25, minZ: -17.35, maxZ: 12.8, blocksWalk: false, blocksCamera: true },

  // Left Wing Horizontal Glass Dividers (x in [-11.20..-5.65], 5.55m wide)
  { id: "left-div-l1l2", minX: -11.2, maxX: -5.65, minY: 0.16, maxY: 3.88, minZ: 3.72, maxZ: 3.88, isPartitionWall: true },
  { id: "left-div-l2l3", minX: -11.2, maxX: -5.65, minY: 0.16, maxY: 3.88, minZ: -3.48, maxZ: -3.32, isPartitionWall: true },
  { id: "left-div-l3l4", minX: -11.2, maxX: -5.65, minY: 0.16, maxY: 3.88, minZ: -10.28, maxZ: -10.12, isPartitionWall: true },

  // Left Wing Glass Front Wall Legs (x = -5.65; widened doorways L1 1.8m, L2 Meeting 2.2m, L3 1.8m, L4 1.8m)
  { id: "left-front-l1-n", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: 7.75, maxZ: 9.9, isPartitionWall: true },
  { id: "left-front-l1-s", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: 3.8, maxZ: 5.95, isPartitionWall: true },
  { id: "left-front-l2-n", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: 1.4, maxZ: 3.8, isPartitionWall: true },
  { id: "left-front-l2-s", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: -3.4, maxZ: -0.8, isPartitionWall: true },
  { id: "left-front-l3-n", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: -5.85, maxZ: -3.4, isPartitionWall: true },
  { id: "left-front-l3-s", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: -10.2, maxZ: -7.65, isPartitionWall: true },
  { id: "left-front-l4-n", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: -12.75, maxZ: -10.2, isPartitionWall: true },
  { id: "left-front-l4-s", minX: -5.73, maxX: -5.57, minY: 0.16, maxY: 3.88, minZ: -17.1, maxZ: -14.55, isPartitionWall: true },

  // Right Wing Horizontal Glass Dividers (x in [+5.45..+11.20], 5.75m wide)
  { id: "right-div-r1r2", minX: 5.45, maxX: 11.2, minY: 0.16, maxY: 3.88, minZ: 3.72, maxZ: 3.88, isPartitionWall: true },
  { id: "right-div-r2r3", minX: 5.45, maxX: 11.2, minY: 0.16, maxY: 3.88, minZ: -5.98, maxZ: -5.82, isPartitionWall: true },

  // Right Wing Glass Front Wall Legs (x = +5.45; R1 1.8m door, R2 Conference 2.4m entry, R3 CEO 2.3m doors)
  { id: "right-front-r1-n", minX: 5.37, maxX: 5.53, minY: 0.16, maxY: 3.88, minZ: 7.75, maxZ: 9.9, isPartitionWall: true },
  { id: "right-front-r1-s", minX: 5.37, maxX: 5.53, minY: 0.16, maxY: 3.88, minZ: 3.8, maxZ: 5.95, isPartitionWall: true },
  { id: "right-front-r2-n", minX: 5.37, maxX: 5.53, minY: 0.16, maxY: 3.88, minZ: 3.25, maxZ: 3.8, isPartitionWall: true },
  { id: "right-front-r2-s", minX: 5.37, maxX: 5.53, minY: 0.16, maxY: 3.88, minZ: -5.9, maxZ: 0.85, isPartitionWall: true },
  { id: "right-front-r3-n", minX: 5.37, maxX: 5.53, minY: 0.16, maxY: 3.88, minZ: -7.3, maxZ: -5.9, isPartitionWall: true },
  { id: "right-front-r3-s", minX: 5.37, maxX: 5.53, minY: 0.16, maxY: 3.88, minZ: -17.1, maxZ: -9.6, isPartitionWall: true },

  // Grand Entrance Visitor Waiting Lounge (unwanted brown reception desk completely removed)
  { id: "entrance-wait-sofa", minX: -2.78, maxX: -1.72, minY: 0.16, maxY: 1.05, minZ: 3.78, maxZ: 6.52, blocksCamera: false },
  { id: "entrance-wait-table", minX: -1.32, maxX: -0.48, minY: 0.16, maxY: 0.8, minZ: 4.5, maxZ: 5.8, blocksCamera: false },
  { id: "off-wait-chair", seatId: "off-wait-chair", minX: -0.05, maxX: 0.55, minY: 0.16, maxY: 1.15, minZ: 4.35, maxZ: 4.95, blocksCamera: false },

  // Central Engineering Workstation Clusters (encloses BOTH oak islands + 16 seated chairs & developers)
  { id: "ws-island-1", minX: -1.5, maxX: 1.3, minY: 0.16, maxY: 1.55, minZ: -2.85, maxZ: 1.85, blocksCamera: false },
  { id: "ws-island-2", minX: -1.5, maxX: 1.3, minY: 0.16, maxY: 1.55, minZ: -10.25, maxZ: -5.55, blocksCamera: false },

  // Enlarged Rear Center Soft Lounge Pavilion (3.10m x 0.98m Executive Sofa + Chairs)
  { id: "rear-lounge-sofa", minX: -1.68, maxX: 1.48, minY: 0.16, maxY: 1.05, minZ: -16.48, maxZ: -15.42, blocksCamera: false },
  { id: "rear-lounge-table", minX: -0.82, maxX: 0.62, minY: 0.16, maxY: 0.8, minZ: -14.78, maxZ: -13.9, blocksCamera: false },
  { id: "off-rear-chair-l", seatId: "off-rear-chair-l", minX: -2.15, maxX: -1.55, minY: 0.16, maxY: 1.15, minZ: -14.65, maxZ: -14.05, blocksCamera: false },
  { id: "off-rear-chair-r", seatId: "off-rear-chair-r", minX: 1.35, maxX: 1.95, minY: 0.16, maxY: 1.15, minZ: -14.65, maxZ: -14.05, blocksCamera: false },

  // Left Wing Private Offices (L1, L3, L4) + Occupied Exec Desks/Chairs + Visitor Chairs
  { id: "room-l1-desk", minX: -9.72, maxX: -8.2, minY: 0.16, maxY: 1.55, minZ: 5.9, maxZ: 7.8, blocksCamera: false },
  { id: "room-l1-cred", minX: -10.05, maxX: -7.45, minY: 0.16, maxY: 1.1, minZ: 9.2, maxZ: 9.78, blocksCamera: false },
  { id: "off-l1-vchair", seatId: "off-l1-vchair", minX: -7.86, maxX: -7.3, minY: 0.16, maxY: 1.12, minZ: 5.99, maxZ: 6.55, blocksCamera: false },
  { id: "off-l1-vchair-2", seatId: "off-l1-vchair-2", minX: -7.86, maxX: -7.3, minY: 0.16, maxY: 1.12, minZ: 7.15, maxZ: 7.71, blocksCamera: false },

  // Left Meeting Room L2 (expanded 430 sq ft: [-3.40..+3.80], generous doorway clearance from -5.65)
  { id: "room-l2-conf", minX: -9.3, maxX: -8.0, minY: 0.16, maxY: 1.15, minZ: -1.4, maxZ: 1.9, blocksCamera: false },
  { id: "room-l2-cred", minX: -11.1, maxX: -10.52, minY: 0.16, maxY: 1.05, minZ: -0.85, maxZ: 1.35, blocksCamera: false },
  ...[-1.05, 0, 1.05].flatMap((dz, idx) => [
    { id: `off-lmeet-w${idx + 1}`, seatId: `off-lmeet-w${idx + 1}`, minX: -10.02, maxX: -9.44, minY: 0.16, maxY: 1.12, minZ: 0.25 + dz - 0.28, maxZ: 0.25 + dz + 0.28, blocksCamera: false },
    { id: `off-lmeet-e${idx + 1}`, seatId: `off-lmeet-e${idx + 1}`, minX: -7.86, maxX: -7.28, minY: 0.16, maxY: 1.12, minZ: 0.25 + dz - 0.28, maxZ: 0.25 + dz + 0.28, blocksCamera: false },
  ]),
  { id: "off-lmeet-n", seatId: "off-lmeet-n", minX: -8.94, maxX: -8.36, minY: 0.16, maxY: 1.12, minZ: 2.14, maxZ: 2.7, blocksCamera: false },
  { id: "off-lmeet-s", seatId: "off-lmeet-s", minX: -8.94, maxX: -8.36, minY: 0.16, maxY: 1.12, minZ: -2.2, maxZ: -1.64, blocksCamera: false },

  { id: "room-l3-desk", minX: -9.72, maxX: -8.2, minY: 0.16, maxY: 1.55, minZ: -7.7, maxZ: -5.8, blocksCamera: false },
  { id: "room-l3-cred", minX: -11.08, maxX: -10.48, minY: 0.16, maxY: 1.4, minZ: -9.6, maxZ: -7.4, blocksCamera: false },
  { id: "off-l3-vchair", seatId: "off-l3-vchair", minX: -7.86, maxX: -7.3, minY: 0.16, maxY: 1.12, minZ: -7.61, maxZ: -7.05, blocksCamera: false },
  { id: "off-l3-vchair-2", seatId: "off-l3-vchair-2", minX: -7.86, maxX: -7.3, minY: 0.16, maxY: 1.12, minZ: -6.45, maxZ: -5.89, blocksCamera: false },

  { id: "room-l4-desk", minX: -9.72, maxX: -8.2, minY: 0.16, maxY: 1.55, minZ: -14.6, maxZ: -12.7, blocksCamera: false },
  { id: "room-l4-cred", minX: -11.08, maxX: -10.48, minY: 0.16, maxY: 1.4, minZ: -16.5, maxZ: -14.3, blocksCamera: false },
  { id: "off-l4-vchair", seatId: "off-l4-vchair", minX: -7.86, maxX: -7.3, minY: 0.16, maxY: 1.12, minZ: -14.51, maxZ: -13.95, blocksCamera: false },
  { id: "off-l4-vchair-2", seatId: "off-l4-vchair-2", minX: -7.86, maxX: -7.3, minY: 0.16, maxY: 1.12, minZ: -13.35, maxZ: -12.79, blocksCamera: false },

  // Right Wing Lower Private Office R1 (x in [+5.45..+11.20], z in [+3.80..+9.90])
  { id: "room-r1-desk", minX: 8.15, maxX: 9.67, minY: 0.16, maxY: 1.55, minZ: 5.9, maxZ: 7.8, blocksCamera: false },
  { id: "room-r1-cred", minX: 7.45, maxX: 10.05, minY: 0.16, maxY: 1.1, minZ: 9.2, maxZ: 9.78, blocksCamera: false },
  { id: "off-r1-vchair", seatId: "off-r1-vchair", minX: 7.25, maxX: 7.81, minY: 0.16, maxY: 1.12, minZ: 5.99, maxZ: 6.55, blocksCamera: false },
  { id: "off-r1-vchair-2", seatId: "off-r1-vchair-2", minX: 7.25, maxX: 7.81, minY: 0.16, maxY: 1.12, minZ: 7.15, maxZ: 7.71, blocksCamera: false },

  // Main Executive Conference Room R2 (expanded 600 sq ft: x in [5.45..11.20], z in [-5.90..+3.80])
  { id: "boardroom-table", minX: 7.32, maxX: 8.78, minY: 0.16, maxY: 1.15, minZ: -3.45, maxZ: 1.45, blocksCamera: false },
  { id: "boardroom-credenza", minX: 10.38, maxX: 10.98, minY: 0.16, maxY: 1.25, minZ: -2.8, maxZ: 0.8, blocksCamera: true },
  ...[-1.72, -0.86, 0, 0.86, 1.72].flatMap((dz, idx) => [
    { id: `off-board-w${idx + 1}`, seatId: `off-board-w${idx + 1}`, minX: 6.5, maxX: 7.12, minY: 0.16, maxY: 1.25, minZ: -1.0 + dz - 0.3, maxZ: -1.0 + dz + 0.3, blocksCamera: false },
    { id: `off-board-e${idx + 1}`, seatId: `off-board-e${idx + 1}`, minX: 8.98, maxX: 9.6, minY: 0.16, maxY: 1.25, minZ: -1.0 + dz - 0.3, maxZ: -1.0 + dz + 0.3, blocksCamera: false },
  ]),
  { id: "off-board-n", seatId: "off-board-n", minX: 7.74, maxX: 8.36, minY: 0.16, maxY: 1.25, minZ: 1.74, maxZ: 2.34, blocksCamera: false },
  { id: "off-board-s", seatId: "off-board-s", minX: 7.74, maxX: 8.36, minY: 0.16, maxY: 1.25, minZ: -4.34, maxZ: -3.74, blocksCamera: false },

  // Grand CEO Executive Suite R3 (expanded 693 sq ft: x in [5.45..11.20], z in [-17.10..-5.90])
  { id: "ceo-desk", minX: 8.65, maxX: 10.15, minY: 0.16, maxY: 1.55, minZ: -12.45, maxZ: -9.95, blocksCamera: false },
  { id: "off-ceo-vchair-1", seatId: "off-ceo-vchair-1", minX: 7.66, maxX: 8.28, minY: 0.16, maxY: 1.15, minZ: -12.35, maxZ: -11.75, blocksCamera: false },
  { id: "off-ceo-vchair-mid", seatId: "off-ceo-vchair-mid", minX: 7.66, maxX: 8.28, minY: 0.16, maxY: 1.15, minZ: -11.5, maxZ: -10.9, blocksCamera: false },
  { id: "off-ceo-vchair-2", seatId: "off-ceo-vchair-2", minX: 7.66, maxX: 8.28, minY: 0.16, maxY: 1.15, minZ: -10.65, maxZ: -10.05, blocksCamera: false },
  { id: "ceo-lounge", minX: 7.22, maxX: 10.08, minY: 0.16, maxY: 1.05, minZ: -16.58, maxZ: -14.34, blocksCamera: false },
  { id: "ceo-bookshelf-east", minX: 10.48, maxX: 11.08, minY: 0.16, maxY: 2.35, minZ: -16.35, maxZ: -14.45, blocksCamera: true },

  // Stationary Ambient NPCs in open foyer & central corridor aisle (prevent character overlap)
  { id: "npc-waiting-lobby", minX: -2.65, maxX: -2.05, minY: 0.16, maxY: 1.85, minZ: 8.75, maxZ: 9.35, blocksCamera: false },
  { id: "npc-collab-west", minX: -2.55, maxX: -1.95, minY: 0.16, maxY: 1.85, minZ: -4.3, maxZ: -3.7, blocksCamera: false },
];

/**
 * Smart automatic double-leaf glass doors for every private office, meeting room,
 * conference room, and CEO suite on Floor 05 (L1, L2, L3, L4, R1, R2, R3).
 * Starts closed (`openAmount = 0`) and opens smoothly with generous doorway clearances.
 */
export const OFFICE_AUTO_DOOR_SPECS = [
  {
    id: "auto-door-l1",
    label: "Private Office L1",
    roomType: "office",
    wing: "left",
    wallX: -5.65,
    minZ: 5.95,
    maxZ: 7.75,
    centerZ: 6.85,
    leaves: [
      { hingeX: -5.65, hingeZ: 7.75, width: 0.88, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.65, hingeZ: 5.95, width: 0.88, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-l2",
    label: "Meeting Room L2",
    roomType: "meeting",
    wing: "left",
    wallX: -5.65,
    minZ: -0.8,
    maxZ: 1.4,
    centerZ: 0.3,
    leaves: [
      { hingeX: -5.65, hingeZ: 1.4, width: 1.08, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.65, hingeZ: -0.8, width: 1.08, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-l3",
    label: "Private Office L3",
    roomType: "office",
    wing: "left",
    wallX: -5.65,
    minZ: -7.65,
    maxZ: -5.85,
    centerZ: -6.75,
    leaves: [
      { hingeX: -5.65, hingeZ: -5.85, width: 0.88, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.65, hingeZ: -7.65, width: 0.88, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-l4",
    label: "Private Office L4",
    roomType: "office",
    wing: "left",
    wallX: -5.65,
    minZ: -14.55,
    maxZ: -12.75,
    centerZ: -13.65,
    leaves: [
      { hingeX: -5.65, hingeZ: -12.75, width: 0.88, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.65, hingeZ: -14.55, width: 0.88, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-r1",
    label: "Private Office R1",
    roomType: "office",
    wing: "right",
    wallX: 5.45,
    minZ: 5.95,
    maxZ: 7.75,
    centerZ: 6.85,
    leaves: [
      { hingeX: 5.45, hingeZ: 7.75, width: 0.88, closedRotY: Math.PI, openRotY: Math.PI - 1.62 },
      { hingeX: 5.45, hingeZ: 5.95, width: 0.88, closedRotY: 0, openRotY: 1.62 },
    ],
  },
  {
    id: "auto-door-r2",
    label: "Executive Conference Room R2",
    roomType: "meeting",
    wing: "right",
    wallX: 5.45,
    minZ: 0.85,
    maxZ: 3.25,
    centerZ: 2.05,
    leaves: [
      { hingeX: 5.45, hingeZ: 3.25, width: 1.18, closedRotY: Math.PI, openRotY: Math.PI - 1.62 },
      { hingeX: 5.45, hingeZ: 0.85, width: 1.18, closedRotY: 0, openRotY: 1.62 },
    ],
  },
  {
    id: "auto-door-r3",
    label: "CEO Executive Suite R3",
    roomType: "ceo",
    wing: "right",
    wallX: 5.45,
    minZ: -9.6,
    maxZ: -7.3,
    centerZ: -8.45,
    leaves: [
      { hingeX: 5.45, hingeZ: -7.3, width: 1.13, closedRotY: Math.PI, openRotY: Math.PI - 1.62 },
      { hingeX: 5.45, hingeZ: -9.6, width: 1.13, closedRotY: 0, openRotY: 1.62 },
    ],
  },
];

export const OFFICE_AUTO_DOOR_BOXES = OFFICE_AUTO_DOOR_SPECS.map((d) => ({
  id: d.id,
  minX: d.wallX - 0.08,
  maxX: d.wallX + 0.08,
  minY: 0.16,
  maxY: 2.55,
  minZ: d.minZ,
  maxZ: d.maxZ,
  blocksWalk: true,
  blocksCamera: false,
  isPartitionWall: false,
  isAutoDoor: true,
  enabled: true,
}));
