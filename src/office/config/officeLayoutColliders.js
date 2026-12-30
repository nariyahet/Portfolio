/**
 * Single source of truth for the spacious 2,197 sq ft (12.60m x 16.20m = 204.12 m²)
 * Floor 05 Corporate Office architecture colliders, full-height cabin doorways, furniture bounds,
 * and 3D camera occluders shared identically by /office and HQ Floor 05.
 */
export const FLOOR5_AREA_METRICS = {
  widthMeters: 12.6,
  lengthMeters: 16.2,
  areaSqMeters: 204.12,
  areaSqFeet: 2197.1,
  minX: -6.3,
  maxX: 6.3,
  minZ: -6.3,
  maxZ: 9.9,
};

export const EXPANDED_OFFICE_LOCAL_BOUNDS = {
  minX: -6.3,
  maxX: 6.3,
  minZ: -6.3,
  maxZ: 12.5,
};

export const OFFICE_INTERIOR_BOXES = [
  // Exterior glazing walls + rear bays + ceiling
  { id: "ext-west", minX: -6.55, maxX: -6.24, minY: 0, maxY: 4.15, minZ: -6.5, maxZ: 12.7, isPartitionWall: true },
  { id: "ext-east", minX: 6.24, maxX: 6.55, minY: 0, maxY: 4.15, minZ: -6.5, maxZ: 12.7, isPartitionWall: true },
  { id: "ext-rear", minX: -6.55, maxX: 6.55, minY: 0, maxY: 4.15, minZ: -6.55, maxZ: -6.24, isPartitionWall: true },
  { id: "office-ceiling", minX: -6.55, maxX: 6.55, minY: 3.82, maxY: 4.25, minZ: -6.55, maxZ: 12.7, blocksWalk: false, blocksCamera: true },

  // Left Wing Dividers (x in [-6.30..-2.50], 3.80m wide cabins)
  { id: "left-div-l1l2", minX: -6.3, maxX: -2.5, minY: 0.16, maxY: 2.35, minZ: 6.24, maxZ: 6.36, isPartitionWall: true },
  { id: "left-div-l2sk", minX: -6.3, maxX: -2.5, minY: 0.16, maxY: 2.35, minZ: 1.44, maxZ: 1.56, isPartitionWall: true },
  { id: "left-div-skl3", minX: -6.3, maxX: -2.5, minY: 0.16, maxY: 2.35, minZ: -2.16, maxZ: -2.04, isPartitionWall: true },

  // Left Wing Glass Front Wall Legs (x = -2.50, wide 1.50m doorways into About Me L1, Meeting L2, Pantry L3; Skills bay is open!)
  { id: "left-front-l1-n", minX: -2.56, maxX: -2.44, minY: 0.16, maxY: 2.35, minZ: 8.85, maxZ: 9.9, isPartitionWall: true },
  { id: "left-front-l1-s", minX: -2.56, maxX: -2.44, minY: 0.16, maxY: 2.35, minZ: 6.3, maxZ: 7.35, isPartitionWall: true },
  { id: "left-front-l2-n", minX: -2.56, maxX: -2.44, minY: 0.16, maxY: 2.35, minZ: 4.65, maxZ: 6.3, isPartitionWall: true },
  { id: "left-front-l2-s", minX: -2.56, maxX: -2.44, minY: 0.16, maxY: 2.35, minZ: 1.5, maxZ: 3.15, isPartitionWall: true },
  { id: "left-front-l3-n", minX: -2.56, maxX: -2.44, minY: 0.16, maxY: 2.35, minZ: -3.45, maxZ: -2.1, isPartitionWall: true },
  { id: "left-front-l3-s", minX: -2.56, maxX: -2.44, minY: 0.16, maxY: 2.35, minZ: -6.3, maxZ: -4.95, isPartitionWall: true },

  // Right Wing Dividers (x in [+2.30..+6.30], 4.00m wide cabins)
  { id: "right-div-lounge-e3", minX: 2.3, maxX: 6.3, minY: 0.16, maxY: 2.35, minZ: 6.34, maxZ: 6.46, isPartitionWall: true },
  { id: "right-div-e3-e4", minX: 2.3, maxX: 6.3, minY: 0.16, maxY: 2.35, minZ: -0.66, maxZ: -0.54, isPartitionWall: true },

  // Right Wing Glass Front Wall Legs (x = +2.30, wide 1.80m Boardroom doors & 1.65m CEO door)
  { id: "right-front-e3-n", minX: 2.24, maxX: 2.36, minY: 0.16, maxY: 2.35, minZ: 3.8, maxZ: 6.4, isPartitionWall: true },
  { id: "right-front-e3-s", minX: 2.24, maxX: 2.36, minY: 0.16, maxY: 2.35, minZ: -0.6, maxZ: 2.0, isPartitionWall: true },
  { id: "right-front-e4-n", minX: 2.24, maxX: 2.36, minY: 0.16, maxY: 2.35, minZ: -2.3, maxZ: -0.6, isPartitionWall: true },
  { id: "right-front-e4-s", minX: 2.24, maxX: 2.36, minY: 0.16, maxY: 2.35, minZ: -6.3, maxZ: -3.95, isPartitionWall: true },

  // Center Engineering Workstations (Two 6-seat Honey Oak Islands centered at x = -0.10) & Tech Bay
  { id: "ws-island-1", minX: -0.82, maxX: 0.62, minY: 0.16, maxY: 1.35, minZ: 3.92, maxZ: 6.08, blocksCamera: false },
  { id: "ws-island-2", minX: -0.82, maxX: 0.62, minY: 0.16, maxY: 1.35, minZ: 0.87, maxZ: 3.03, blocksCamera: false },
  { id: "skills-board", minX: -5.95, maxX: -4.95, minY: 0.16, maxY: 2.15, minZ: -1.18, maxZ: 0.58, blocksCamera: true },

  // Left Rooms Furniture (L1 About Me Cabin, L2 Discussion Room, L3 Pantry)
  { id: "about-board", minX: -5.95, maxX: -4.95, minY: 0.16, maxY: 2.15, minZ: 7.22, maxZ: 8.98, blocksCamera: true },
  { id: "room-l1-desk", minX: -4.35, maxX: -3.55, minY: 0.16, maxY: 1.25, minZ: 8.75, maxZ: 9.65, blocksCamera: false },
  { id: "room-l2-conf", minX: -4.98, maxX: -3.82, minY: 0.16, maxY: 1.15, minZ: 2.75, maxZ: 5.05, blocksCamera: false },
  { id: "room-l3-counter-back", minX: -6.22, maxX: -3.1, minY: 0.16, maxY: 1.2, minZ: -6.24, maxZ: -5.6, blocksCamera: false },
  { id: "room-l3-counter-side", minX: -6.24, maxX: -5.65, minY: 0.16, maxY: 1.2, minZ: -5.65, maxZ: -2.9, blocksCamera: false },
  { id: "room-l3-table", minX: -4.6, maxX: -3.75, minY: 0.16, maxY: 1.1, minZ: -4.95, maxZ: -3.35, blocksCamera: false },

  // Rear Center Soft Lounge Pavilion & Services Board
  { id: "rear-lounge-sofa", minX: -1.3, maxX: 1.1, minY: 0.16, maxY: 1.0, minZ: -5.95, maxZ: -5.05, blocksCamera: false },
  { id: "rear-lounge-table", minX: -0.6, maxX: 0.4, minY: 0.16, maxY: 0.8, minZ: -4.65, maxZ: -3.65, blocksCamera: false },
  { id: "services-board", minX: -2.25, maxX: -0.95, minY: 0.16, maxY: 2.15, minZ: -5.75, maxZ: -4.75, blocksCamera: true },

  // Front-Right Visitor Welcome Lounge (x in [2.3..6.2], z in [6.4..9.9])
  { id: "front-right-cred", minX: 3.55, maxX: 5.05, minY: 0.16, maxY: 1.0, minZ: 6.48, maxZ: 6.88, blocksCamera: false },
  { id: "front-right-sofa", minX: 5.15, maxX: 6.02, minY: 0.16, maxY: 1.0, minZ: 7.1, maxZ: 9.3, blocksCamera: false },
  { id: "front-right-table", minX: 3.92, maxX: 4.88, minY: 0.16, maxY: 0.8, minZ: 7.72, maxZ: 8.68, blocksCamera: false },

  // Large Executive Project Presentation Boardroom E3 (x in [+2.30..+6.30], z in [-0.60..+6.40])
  { id: "boardroom-table", minX: 3.55, maxX: 4.75, minY: 0.16, maxY: 1.15, minZ: 1.0, maxZ: 4.8, blocksCamera: false },
  { id: "boardroom-credenza", minX: 5.72, maxX: 6.22, minY: 0.16, maxY: 1.05, minZ: 1.45, maxZ: 4.35, blocksCamera: true },

  // Spacious CEO Executive Penthouse Cabin E4 (x in [+2.30..+6.30], z in [-6.30..-0.60])
  { id: "ceo-desk", minX: 4.42, maxX: 5.3, minY: 0.16, maxY: 1.2, minZ: -4.15, maxZ: -2.05, blocksCamera: false },
  { id: "ceo-visitor-chairs", minX: 3.68, maxX: 4.28, minY: 0.16, maxY: 0.95, minZ: -3.95, maxZ: -2.25, blocksCamera: false },
  { id: "ceo-bookshelf-east", minX: 5.75, maxX: 6.22, minY: 0.16, maxY: 2.3, minZ: -5.95, maxZ: -4.55, blocksCamera: true },
  { id: "ceo-lounge", minX: 3.45, maxX: 5.35, minY: 0.16, maxY: 1.05, minZ: -6.05, maxZ: -4.3, blocksCamera: false },

  // Stationary Ambient NPCs
  { id: "npc-waiting-lobby", minX: 1.15, maxX: 1.65, minY: 0.16, maxY: 1.85, minZ: 8.65, maxZ: 9.15, blocksCamera: false },
  { id: "npc-collab-west", minX: -1.65, maxX: -1.15, minY: 0.16, maxY: 1.85, minZ: 3.25, maxZ: 3.75, blocksCamera: false },
];
