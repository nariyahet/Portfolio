/**
 * Single source of truth for the 5,877 sq ft (21.00m x 26.00m = 546.00 m²)
 * Floor 05 Corporate Office architecture colliders, wide doorways, furniture bounds,
 * and 3D camera occluders shared identically by /office and HQ Floor 05.
 * Zero plants and zero physical portfolio display boards.
 */
export const FLOOR5_AREA_METRICS = {
  widthMeters: 21.0,
  lengthMeters: 26.0,
  widthFeet: 68.9,
  lengthFeet: 85.3,
  areaSqMeters: 546.0,
  areaSqFeet: 5877.1,
  minX: -10.5,
  maxX: 10.5,
  minZ: -16.1,
  maxZ: 9.9,
};

export const EXPANDED_OFFICE_LOCAL_BOUNDS = {
  minX: -10.5,
  maxX: 10.5,
  minZ: -16.1,
  maxZ: 12.6,
};

export const OFFICE_INTERIOR_BOXES = [
  // Exterior glazing walls, flanking front wing closure (z = 9.90), and ceiling
  { id: "ext-west", minX: -10.75, maxX: -10.44, minY: 0, maxY: 4.18, minZ: -16.3, maxZ: 10.1, isPartitionWall: true },
  { id: "ext-east", minX: 10.44, maxX: 10.75, minY: 0, maxY: 4.18, minZ: -16.3, maxZ: 10.1, isPartitionWall: true },
  { id: "ext-rear", minX: -10.75, maxX: 10.75, minY: 0, maxY: 4.18, minZ: -16.35, maxZ: -16.04, isPartitionWall: true },
  { id: "front-wing-west", minX: -10.75, maxX: -6.28, minY: 0, maxY: 4.15, minZ: 9.82, maxZ: 10.08, isPartitionWall: true },
  { id: "front-wing-east", minX: 6.28, maxX: 10.75, minY: 0, maxY: 4.15, minZ: 9.82, maxZ: 10.08, isPartitionWall: true },
  { id: "office-ceiling", minX: -10.75, maxX: 10.75, minY: 3.84, maxY: 4.25, minZ: -16.35, maxZ: 12.8, blocksWalk: false, blocksCamera: true },

  // Left Wing Horizontal Glass Dividers (x in [-10.50..-5.30], 5.20m / 17.1 ft wide)
  { id: "left-div-l1l2", minX: -10.5, maxX: -5.3, minY: 0.16, maxY: 2.55, minZ: 3.74, maxZ: 3.86, isPartitionWall: true },
  { id: "left-div-l2l3", minX: -10.5, maxX: -5.3, minY: 0.16, maxY: 2.55, minZ: -3.16, maxZ: -3.04, isPartitionWall: true },
  { id: "left-div-l3l4", minX: -10.5, maxX: -5.3, minY: 0.16, maxY: 2.55, minZ: -9.66, maxZ: -9.54, isPartitionWall: true },

  // Left Wing Glass Front Wall Legs (x = -5.30; wide open doorways into L1, L2 Meeting, L3, L4)
  { id: "left-front-l1-n", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: 7.65, maxZ: 9.9, isPartitionWall: true },
  { id: "left-front-l1-s", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: 3.8, maxZ: 6.05, isPartitionWall: true },
  { id: "left-front-l2-n", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: 1.25, maxZ: 3.8, isPartitionWall: true },
  { id: "left-front-l2-s", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: -3.1, maxZ: -0.55, isPartitionWall: true },
  { id: "left-front-l3-n", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: -5.55, maxZ: -3.1, isPartitionWall: true },
  { id: "left-front-l3-s", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: -9.6, maxZ: -7.15, isPartitionWall: true },
  { id: "left-front-l4-n", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: -12.05, maxZ: -9.6, isPartitionWall: true },
  { id: "left-front-l4-s", minX: -5.36, maxX: -5.24, minY: 0.16, maxY: 2.55, minZ: -16.1, maxZ: -13.65, isPartitionWall: true },

  // Right Wing Horizontal Glass Dividers (x in [+5.00..+10.50], 5.50m / 18.0 ft wide)
  { id: "right-div-r1r2", minX: 5.0, maxX: 10.5, minY: 0.16, maxY: 2.55, minZ: 3.74, maxZ: 3.86, isPartitionWall: true },
  { id: "right-div-r2r3", minX: 5.0, maxX: 10.5, minY: 0.16, maxY: 2.55, minZ: -5.66, maxZ: -5.54, isPartitionWall: true },

  // Right Wing Glass Front Wall Legs (x = +5.00; R1 1.6m door, R2 Conference 2.2m lower-left entry, R3 CEO 2.0m doors)
  { id: "right-front-r1-n", minX: 4.94, maxX: 5.06, minY: 0.16, maxY: 2.55, minZ: 7.65, maxZ: 9.9, isPartitionWall: true },
  { id: "right-front-r1-s", minX: 4.94, maxX: 5.06, minY: 0.16, maxY: 2.55, minZ: 3.8, maxZ: 6.05, isPartitionWall: true },
  { id: "right-front-r2-n", minX: 4.94, maxX: 5.06, minY: 0.16, maxY: 2.55, minZ: 3.1, maxZ: 3.8, isPartitionWall: true },
  { id: "right-front-r2-s", minX: 4.94, maxX: 5.06, minY: 0.16, maxY: 2.55, minZ: -5.6, maxZ: 0.9, isPartitionWall: true },
  { id: "right-front-r3-n", minX: 4.94, maxX: 5.06, minY: 0.16, maxY: 2.55, minZ: -7.4, maxZ: -5.6, isPartitionWall: true },
  { id: "right-front-r3-s", minX: 4.94, maxX: 5.06, minY: 0.16, maxY: 2.55, minZ: -16.1, maxZ: -9.4, isPartitionWall: true },

  // Grand Entrance Reception Counter & Enlarged Visitor Waiting Lounge (1.0x full-scale sofa)
  { id: "entrance-reception-desk", minX: 0.52, maxX: 2.58, minY: 0.16, maxY: 1.25, minZ: 6.9, maxZ: 8.0, blocksCamera: false },
  { id: "entrance-wait-sofa", minX: -2.78, maxX: -1.72, minY: 0.16, maxY: 1.05, minZ: 3.78, maxZ: 6.52, blocksCamera: false },
  { id: "entrance-wait-table", minX: -1.32, maxX: -0.48, minY: 0.16, maxY: 0.8, minZ: 4.5, maxZ: 5.8, blocksCamera: false },

  // Central Engineering Workstation Clusters (Two 8-seat Honey Oak Islands centered at x = -0.10)
  { id: "ws-island-1", minX: -1.12, maxX: 0.92, minY: 0.16, maxY: 1.38, minZ: -2.85, maxZ: 1.85, blocksCamera: false },
  { id: "ws-island-2", minX: -1.12, maxX: 0.92, minY: 0.16, maxY: 1.38, minZ: -10.25, maxZ: -5.55, blocksCamera: false },

  // Enlarged Rear Center Soft Lounge Pavilion (3.10m x 0.98m Sofa, scale 1.0)
  { id: "rear-lounge-sofa", minX: -1.68, maxX: 1.48, minY: 0.16, maxY: 1.05, minZ: -15.48, maxZ: -14.42, blocksCamera: false },
  { id: "rear-lounge-table", minX: -0.82, maxX: 0.62, minY: 0.16, maxY: 0.8, minZ: -13.82, maxZ: -12.94, blocksCamera: false },

  // Left Wing Furniture (L1 Office, L2 Meeting Room & Wall Credenza, L3 Office, L4 Office)
  { id: "room-l1-desk", minX: -8.7, maxX: -7.7, minY: 0.16, maxY: 1.25, minZ: 5.9, maxZ: 7.8, blocksCamera: false },
  { id: "room-l1-cred", minX: -9.65, maxX: -7.05, minY: 0.16, maxY: 1.1, minZ: 9.2, maxZ: 9.78, blocksCamera: false },
  { id: "room-l2-conf", minX: -8.55, maxX: -7.25, minY: 0.16, maxY: 1.15, minZ: -1.38, maxZ: 2.08, blocksCamera: false },
  { id: "room-l2-cred", minX: -10.4, maxX: -9.84, minY: 0.16, maxY: 1.05, minZ: -0.75, maxZ: 1.45, blocksCamera: false },
  { id: "room-l3-desk", minX: -8.7, maxX: -7.7, minY: 0.16, maxY: 1.25, minZ: -7.3, maxZ: -5.4, blocksCamera: false },
  { id: "room-l3-cred", minX: -10.35, maxX: -9.8, minY: 0.16, maxY: 1.4, minZ: -9.1, maxZ: -6.9, blocksCamera: false },
  { id: "room-l4-desk", minX: -8.7, maxX: -7.7, minY: 0.16, maxY: 1.25, minZ: -13.8, maxZ: -11.9, blocksCamera: false },
  { id: "room-l4-cred", minX: -10.35, maxX: -9.8, minY: 0.16, maxY: 1.4, minZ: -15.6, maxZ: -13.4, blocksCamera: false },

  // Right Wing Lower Private Office (R1: x in [+5.00..+10.50], z in [+3.80..+9.90])
  { id: "room-r1-desk", minX: 7.6, maxX: 8.6, minY: 0.16, maxY: 1.25, minZ: 5.9, maxZ: 7.8, blocksCamera: false },
  { id: "room-r1-cred", minX: 7.05, maxX: 9.65, minY: 0.16, maxY: 1.1, minZ: 9.2, maxZ: 9.78, blocksCamera: false },

  // Main Executive Meeting / Conference Room (R2: x in [+5.00..+10.50], z in [-5.60..+3.80])
  { id: "boardroom-table", minX: 6.92, maxX: 8.38, minY: 0.16, maxY: 1.15, minZ: -3.4, maxZ: 1.6, blocksCamera: false },
  { id: "boardroom-credenza", minX: 9.72, maxX: 10.28, minY: 0.16, maxY: 1.05, minZ: -2.7, maxZ: 0.9, blocksCamera: true },

  // Grand CEO Executive Suite (R3: Enlarged 2.75m x 0.96m Executive Sofa + Marble Coffee Table)
  { id: "ceo-desk", minX: 8.02, maxX: 9.02, minY: 0.16, maxY: 1.2, minZ: -11.75, maxZ: -9.25, blocksCamera: false },
  { id: "ceo-visitor-chairs", minX: 6.98, maxX: 7.66, minY: 0.16, maxY: 0.95, minZ: -11.75, maxZ: -9.25, blocksCamera: false },
  { id: "ceo-lounge", minX: 6.62, maxX: 9.48, minY: 0.16, maxY: 1.05, minZ: -15.62, maxZ: -13.42, blocksCamera: false },
  { id: "ceo-bookshelf-east", minX: 9.8, maxX: 10.36, minY: 0.16, maxY: 2.35, minZ: -15.55, maxZ: -13.65, blocksCamera: true },

  // Stationary Ambient NPCs in open foyer
  { id: "npc-waiting-lobby", minX: -2.45, maxX: -1.95, minY: 0.16, maxY: 1.85, minZ: 8.9, maxZ: 9.4, blocksCamera: false },
  { id: "npc-collab-west", minX: -2.35, maxX: -1.85, minY: 0.16, maxY: 1.85, minZ: -4.25, maxZ: -3.75, blocksCamera: false },
];

/**
 * Smart automatic double-leaf glass doors for every private office, meeting room,
 * conference room, and CEO suite on Floor 05 (L1, L2, L3, L4, R1, R2, R3).
 * Starts closed (`openAmount = 0`) and opens automatically on visitor/staff proximity.
 */
export const OFFICE_AUTO_DOOR_SPECS = [
  {
    id: "auto-door-l1",
    label: "Private Office L1",
    wing: "left",
    wallX: -5.3,
    minZ: 6.05,
    maxZ: 7.65,
    centerZ: 6.85,
    leaves: [
      { hingeX: -5.3, hingeZ: 7.65, width: 0.78, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.3, hingeZ: 6.05, width: 0.78, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-l2",
    label: "Meeting Room L2",
    wing: "left",
    wallX: -5.3,
    minZ: -0.55,
    maxZ: 1.25,
    centerZ: 0.35,
    leaves: [
      { hingeX: -5.3, hingeZ: 1.25, width: 0.88, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.3, hingeZ: -0.55, width: 0.88, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-l3",
    label: "Private Office L3",
    wing: "left",
    wallX: -5.3,
    minZ: -7.15,
    maxZ: -5.55,
    centerZ: -6.35,
    leaves: [
      { hingeX: -5.3, hingeZ: -5.55, width: 0.78, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.3, hingeZ: -7.15, width: 0.78, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-l4",
    label: "Private Office L4",
    wing: "left",
    wallX: -5.3,
    minZ: -13.65,
    maxZ: -12.05,
    centerZ: -12.85,
    leaves: [
      { hingeX: -5.3, hingeZ: -12.05, width: 0.78, closedRotY: Math.PI, openRotY: Math.PI + 1.62 },
      { hingeX: -5.3, hingeZ: -13.65, width: 0.78, closedRotY: 0, openRotY: -1.62 },
    ],
  },
  {
    id: "auto-door-r1",
    label: "Private Office R1",
    wing: "right",
    wallX: 5.0,
    minZ: 6.05,
    maxZ: 7.65,
    centerZ: 6.85,
    leaves: [
      { hingeX: 5.0, hingeZ: 7.65, width: 0.78, closedRotY: Math.PI, openRotY: Math.PI - 1.62 },
      { hingeX: 5.0, hingeZ: 6.05, width: 0.78, closedRotY: 0, openRotY: 1.62 },
    ],
  },
  {
    id: "auto-door-r2",
    label: "Executive Conference Room R2",
    wing: "right",
    wallX: 5.0,
    minZ: 0.9,
    maxZ: 3.1,
    centerZ: 2.0,
    leaves: [
      { hingeX: 5.0, hingeZ: 3.1, width: 1.08, closedRotY: Math.PI, openRotY: Math.PI - 1.62 },
      { hingeX: 5.0, hingeZ: 0.9, width: 1.08, closedRotY: 0, openRotY: 1.62 },
    ],
  },
  {
    id: "auto-door-r3",
    label: "CEO Executive Suite R3",
    wing: "right",
    wallX: 5.0,
    minZ: -9.4,
    maxZ: -7.4,
    centerZ: -8.4,
    leaves: [
      { hingeX: 5.0, hingeZ: -7.4, width: 0.98, closedRotY: Math.PI, openRotY: Math.PI - 1.62 },
      { hingeX: 5.0, hingeZ: -9.4, width: 0.98, closedRotY: 0, openRotY: 1.62 },
    ],
  },
];

export const OFFICE_AUTO_DOOR_BOXES = OFFICE_AUTO_DOOR_SPECS.map((d) => ({
  id: d.id,
  minX: d.wallX - 0.06,
  maxX: d.wallX + 0.06,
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
