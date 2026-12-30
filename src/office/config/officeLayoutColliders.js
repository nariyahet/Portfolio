/**
 * Single source of truth for the ~2,000 sq ft (12.00m x 15.48m = 185.76 m²) Floor 05
 * Corporate Office architecture colliders, room doorways, furniture bounds, and 3D
 * camera occluders shared identically by /office (OfficeCollisionSystem) and HQ Floor 05.
 */
export const FLOOR5_AREA_METRICS = {
  widthMeters: 12.0,
  lengthMeters: 15.48,
  areaSqMeters: 185.76,
  areaSqFeet: 1999.5,
  minX: -6.0,
  maxX: 6.0,
  minZ: -5.58,
  maxZ: 9.9,
};

export const EXPANDED_OFFICE_LOCAL_BOUNDS = {
  minX: -6.0,
  maxX: 6.0,
  minZ: -5.58,
  maxZ: 12.5,
};

export const OFFICE_INTERIOR_BOXES = [
  // Exterior glazing walls + rear bays + ceiling
  { id: "ext-west", minX: -6.22, maxX: -5.92, minY: 0, maxY: 4.1, minZ: -5.8, maxZ: 12.7, isPartitionWall: true },
  { id: "ext-east", minX: 5.92, maxX: 6.22, minY: 0, maxY: 4.1, minZ: -5.8, maxZ: 12.7, isPartitionWall: true },
  { id: "ext-rear", minX: -6.25, maxX: 6.25, minY: 0, maxY: 4.1, minZ: -5.82, maxZ: -5.52, isPartitionWall: true },
  { id: "office-ceiling", minX: -6.25, maxX: 6.25, minY: 3.82, maxY: 4.25, minZ: -5.82, maxZ: 12.7, blocksWalk: false, blocksCamera: true },

  // Left Wing Dividers & Utility Closet (x in [-6.0..-3.1])
  { id: "left-div-front", minX: -6.0, maxX: -3.1, minY: 0.16, maxY: 2.3, minZ: 6.72, maxZ: 6.9, isPartitionWall: true },
  { id: "left-util-front", minX: -6.0, maxX: -4.45, minY: 0.16, maxY: 2.25, minZ: 7.82, maxZ: 8.0, isPartitionWall: true },
  { id: "left-util-side", minX: -4.58, maxX: -4.42, minY: 0.16, maxY: 2.25, minZ: 6.8, maxZ: 7.95, isPartitionWall: true },
  { id: "left-div-l1l2", minX: -6.0, maxX: -3.1, minY: 0.16, maxY: 2.25, minZ: 3.74, maxZ: 3.86, isPartitionWall: true },
  { id: "left-div-l2l3", minX: -6.0, maxX: -3.1, minY: 0.16, maxY: 2.25, minZ: 0.84, maxZ: 0.96, isPartitionWall: true },
  { id: "left-div-l3l4", minX: -6.0, maxX: -3.1, minY: 0.16, maxY: 2.25, minZ: -2.96, maxZ: -2.84, isPartitionWall: true },

  // Left Wing Glass Front Wall Legs (x = -3.1, doorways into L1, L2, L3, L4)
  { id: "left-front-0", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: 5.95, maxZ: 6.8, isPartitionWall: true },
  { id: "left-front-1", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: 3.8, maxZ: 4.65, isPartitionWall: true },
  { id: "left-front-2", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: 3.0, maxZ: 3.8, isPartitionWall: true },
  { id: "left-front-3", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: 0.9, maxZ: 1.7, isPartitionWall: true },
  { id: "left-front-4", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: -0.35, maxZ: 0.9, isPartitionWall: true },
  { id: "left-front-5", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: -2.9, maxZ: -1.65, isPartitionWall: true },
  { id: "left-front-6", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: -3.55, maxZ: -2.9, isPartitionWall: true },
  { id: "left-front-7", minX: -3.16, maxX: -3.04, minY: 0.16, maxY: 2.25, minZ: -5.58, maxZ: -4.95, isPartitionWall: true },

  // Right Wing Dividers (x in [+2.9..+6.0])
  { id: "right-div-r1", minX: 2.9, maxX: 6.0, minY: 0.16, maxY: 2.25, minZ: 6.44, maxZ: 6.56, isPartitionWall: true },
  { id: "right-div-r1e3", minX: 2.9, maxX: 6.0, minY: 0.16, maxY: 2.25, minZ: 3.24, maxZ: 3.36, isPartitionWall: true },
  { id: "right-div-e3e4", minX: 2.9, maxX: 6.0, minY: 0.16, maxY: 2.25, minZ: -1.81, maxZ: -1.69, isPartitionWall: true },

  // Right Wing Glass Front Wall Legs (x = +2.9, doorways into R1, Boardroom E3, CEO Penthouse E4)
  { id: "right-front-0", minX: 2.84, maxX: 2.96, minY: 0.16, maxY: 2.25, minZ: 5.55, maxZ: 6.5, isPartitionWall: true },
  { id: "right-front-1", minX: 2.84, maxX: 2.96, minY: 0.16, maxY: 2.25, minZ: 3.3, maxZ: 4.25, isPartitionWall: true },
  { id: "right-front-2", minX: 2.84, maxX: 2.96, minY: 0.16, maxY: 2.25, minZ: 1.7, maxZ: 3.3, isPartitionWall: true },
  { id: "right-front-3", minX: 2.84, maxX: 2.96, minY: 0.16, maxY: 2.25, minZ: -1.75, maxZ: -0.15, isPartitionWall: true },
  { id: "right-front-4", minX: 2.84, maxX: 2.96, minY: 0.16, maxY: 2.25, minZ: -2.75, maxZ: -1.75, isPartitionWall: true },
  { id: "right-front-5", minX: 2.84, maxX: 2.96, minY: 0.16, maxY: 2.25, minZ: -5.58, maxZ: -4.45, isPartitionWall: true },

  // Center Promenade Furniture: About Me Console, Collaboration Table, 3 Oak Islands, Skills Console
  { id: "about-board", minX: -2.95, maxX: -1.52, minY: 0.16, maxY: 2.1, minZ: 8.1, maxZ: 8.98, blocksCamera: true },
  { id: "front-collab-table", minX: -1.0, maxX: 0.8, minY: 0.16, maxY: 1.15, minZ: 6.2, maxZ: 7.1, blocksCamera: false },
  { id: "ws-island-1", minX: -0.84, maxX: 0.64, minY: 0.16, maxY: 1.35, minZ: 3.24, maxZ: 5.16, blocksCamera: false },
  { id: "ws-island-2", minX: -0.84, maxX: 0.64, minY: 0.16, maxY: 1.35, minZ: 0.64, maxZ: 2.56, blocksCamera: false },
  { id: "ws-island-3", minX: -0.84, maxX: 0.64, minY: 0.16, maxY: 1.35, minZ: -1.96, maxZ: -0.04, blocksCamera: false },
  { id: "skills-board", minX: -2.92, maxX: -2.18, minY: 0.16, maxY: 2.1, minZ: 0.86, maxZ: 2.34, blocksCamera: true },

  // Left Rooms Furniture
  { id: "front-left-wait", minX: -5.65, maxX: -3.65, minY: 0.16, maxY: 1.0, minZ: 8.65, maxZ: 9.35, blocksCamera: false },
  { id: "left-util-cred", minX: -5.85, maxX: -4.65, minY: 0.16, maxY: 1.0, minZ: 6.85, maxZ: 7.25, blocksCamera: false },
  { id: "room-l1-desk", minX: -4.92, maxX: -4.05, minY: 0.16, maxY: 1.25, minZ: 4.62, maxZ: 5.98, blocksCamera: false },
  { id: "room-l1-cred", minX: -5.88, maxX: -5.45, minY: 0.16, maxY: 1.0, minZ: 4.6, maxZ: 6.0, blocksCamera: false },
  { id: "room-l2-table", minX: -5.12, maxX: -3.98, minY: 0.16, maxY: 1.1, minZ: 1.78, maxZ: 2.92, blocksCamera: false },
  { id: "room-l3-conf", minX: -5.02, maxX: -4.08, minY: 0.16, maxY: 1.15, minZ: -2.25, maxZ: 0.25, blocksCamera: false },
  { id: "room-l4-counter-back", minX: -5.95, maxX: -3.5, minY: 0.16, maxY: 1.2, minZ: -5.56, maxZ: -4.96, blocksCamera: false },
  { id: "room-l4-counter-side", minX: -5.96, maxX: -5.4, minY: 0.16, maxY: 1.2, minZ: -5.1, maxZ: -3.2, blocksCamera: false },
  { id: "room-l4-table", minX: -4.6, maxX: -3.9, minY: 0.16, maxY: 1.1, minZ: -4.62, maxZ: -3.28, blocksCamera: false },

  // Rear Center Soft Lounge Pavilion & Services Board
  { id: "rear-lounge-sofa", minX: -1.2, maxX: 1.0, minY: 0.16, maxY: 1.0, minZ: -5.3, maxZ: -4.55, blocksCamera: false },
  { id: "rear-lounge-table", minX: -0.55, maxX: 0.35, minY: 0.16, maxY: 0.8, minZ: -4.26, maxZ: -3.38, blocksCamera: false },
  { id: "services-board", minX: -2.65, maxX: -1.25, minY: 0.16, maxY: 2.1, minZ: -4.98, maxZ: -4.12, blocksCamera: true },

  // Right Rooms Furniture (Bottom Lounge, R1, Boardroom E3, CEO Penthouse E4)
  { id: "front-right-cred", minX: 3.7, maxX: 5.2, minY: 0.16, maxY: 1.0, minZ: 6.55, maxZ: 6.95, blocksCamera: false },
  { id: "front-right-sofa", minX: 5.0, maxX: 5.8, minY: 0.16, maxY: 1.0, minZ: 7.25, maxZ: 9.15, blocksCamera: false },
  { id: "front-right-table", minX: 4.02, maxX: 4.88, minY: 0.16, maxY: 0.8, minZ: 7.78, maxZ: 8.62, blocksCamera: false },
  { id: "room-r1-desk", minX: 4.05, maxX: 4.85, minY: 0.16, maxY: 1.25, minZ: 4.22, maxZ: 5.58, blocksCamera: false },
  { id: "room-r1-cred", minX: 5.45, maxX: 5.88, minY: 0.16, maxY: 1.0, minZ: 4.2, maxZ: 5.6, blocksCamera: false },

  // Executive Project Presentation Boardroom E3 (x in [2.9..6.0], z in [-1.75..+3.30])
  { id: "boardroom-table", minX: 3.72, maxX: 4.68, minY: 0.16, maxY: 1.15, minZ: -0.74, maxZ: 2.3, blocksCamera: false },
  { id: "boardroom-credenza", minX: 5.42, maxX: 5.88, minY: 0.16, maxY: 1.05, minZ: -0.6, maxZ: 2.16, blocksCamera: true },

  // CEO Executive Penthouse Suite E4 (x in [2.9..6.0], z in [-5.58..-1.75])
  { id: "ceo-desk", minX: 4.26, maxX: 5.1, minY: 0.16, maxY: 1.2, minZ: -4.12, maxZ: -2.18, blocksCamera: false },
  { id: "ceo-visitor-chairs", minX: 3.65, maxX: 4.18, minY: 0.16, maxY: 0.95, minZ: -3.85, maxZ: -2.45, blocksCamera: false },
  { id: "ceo-bookshelf-east", minX: 5.45, maxX: 5.88, minY: 0.16, maxY: 2.3, minZ: -5.5, maxZ: -4.35, blocksCamera: true },
  { id: "ceo-lounge", minX: 3.55, maxX: 5.15, minY: 0.16, maxY: 1.05, minZ: -5.45, maxZ: -4.05, blocksCamera: false },

  // Stationary Ambient NPCs
  { id: "npc-waiting-lobby", minX: 1.25, maxX: 1.75, minY: 0.16, maxY: 1.85, minZ: 8.65, maxZ: 9.15, blocksCamera: false },
  { id: "npc-collab-west", minX: -1.65, maxX: -1.15, minY: 0.16, maxY: 1.85, minZ: 2.65, maxZ: 3.15, blocksCamera: false },
];
