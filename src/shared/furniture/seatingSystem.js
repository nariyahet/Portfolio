const OFFICE_OFFSET_Z = 9.78;

function wrapAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Unoccupied seats inside the 7-Zone Main Portfolio Office (local Office coordinates).
 * Every seat specifies a clear floor approachPos outside the furniture collider, an
 * exact seatPos on the front cushion edge (so thighs sit on cushion and calves drop clear),
 * exact world facingRotY, and calibrated seatedY matching the furniture seat cushion height.
 */
export const OFFICE_LOCAL_SEATS = [
  {
    id: "off-front-sofa",
    title: "Reception Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 4.82, z: 7.95 },
    seatPos: { x: 5.22, y: 0.16, z: 7.95 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 1.1,
  },
  {
    id: "off-front-armchair",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 3.88, z: 7.52 },
    seatPos: { x: 3.4, y: 0.16, z: 7.46 },
    facingRotY: Math.PI * 0.42,
    seatedY: 0.51,
    triggerRadius: 0.9,
  },
  {
    id: "off-front-armchair-2",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 3.88, z: 8.88 },
    seatPos: { x: 3.4, y: 0.16, z: 8.94 },
    facingRotY: Math.PI * 0.58,
    seatedY: 0.51,
    triggerRadius: 0.9,
  },
  {
    id: "off-services-sofa",
    title: "Services Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -0.25, z: -4.62 },
    seatPos: { x: -0.25, y: 0.16, z: -5.12 },
    facingRotY: 0,
    seatedY: 0.525,
    triggerRadius: 1.05,
  },
  {
    id: "off-services-chair",
    title: "Services Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 0.92, z: -3.55 },
    seatPos: { x: 1.24, y: 0.16, z: -3.9 },
    facingRotY: -Math.PI * 0.72,
    seatedY: 0.51,
    triggerRadius: 0.52,
  },
  // All 9 unoccupied Honey Oak Workstation Island chairs across both central islands (excluding NPCs [0], [1], [3])
  ...[
    { id: "off-ws-chair-1", ax: -1.48, sx: -1.08, z: 4.32, rot: Math.PI / 2 },
    { id: "off-ws-chair-1b", ax: -1.48, sx: -1.08, z: 5.0, rot: Math.PI / 2 },
    { id: "off-ws-chair-2", ax: 1.32, sx: 0.88, z: 4.32, rot: -Math.PI / 2 },
    { id: "off-ws-chair-2b", ax: 1.32, sx: 0.88, z: 5.68, rot: -Math.PI / 2 },
    { id: "off-ws-chair-3", ax: -1.48, sx: -1.08, z: 1.27, rot: Math.PI / 2 },
    { id: "off-ws-chair-4", ax: -1.48, sx: -1.08, z: 2.63, rot: Math.PI / 2 },
    { id: "off-ws-chair-5", ax: 1.32, sx: 0.88, z: 1.27, rot: -Math.PI / 2 },
    { id: "off-ws-chair-5b", ax: 1.32, sx: 0.88, z: 1.95, rot: -Math.PI / 2 },
    { id: "off-ws-chair-5c", ax: 1.32, sx: 0.88, z: 2.63, rot: -Math.PI / 2 },
  ].map((w) => ({
    id: w.id,
    title: "Workstation Chair",
    seatType: "chair",
    approachPos: { x: w.ax, z: w.z },
    seatPos: { x: w.sx, y: 0.16, z: w.z },
    facingRotY: w.rot,
    seatedY: 0.555,
    triggerRadius: 0.44,
  })),
  {
    id: "off-meet-w1",
    title: "Collaboration Chair",
    seatType: "chair",
    approachPos: { x: -3.12, z: 3.9 },
    seatPos: { x: -3.68, y: 0.16, z: 3.9 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.5,
    triggerRadius: 0.72,
  },
  {
    id: "off-collab-chair",
    title: "About Cabin Chair",
    seatType: "chair",
    approachPos: { x: -3.95, z: 8.7 },
    seatPos: { x: -3.95, y: 0.16, z: 9.45 },
    facingRotY: Math.PI,
    seatedY: 0.5,
    triggerRadius: 0.65,
  },
  {
    id: "off-ceo-vchair-1",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 3.68, z: -3.68 },
    seatPos: { x: 3.96, y: 0.16, z: -3.6 },
    facingRotY: Math.PI / 2 - 0.18,
    seatedY: 0.535,
    triggerRadius: 0.48,
  },
  {
    id: "off-ceo-vchair-2",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 3.68, z: -2.52 },
    seatPos: { x: 3.96, y: 0.16, z: -2.6 },
    facingRotY: Math.PI / 2 + 0.18,
    seatedY: 0.535,
    triggerRadius: 0.48,
  },
  {
    id: "off-ceo-sofa",
    title: "Executive Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 3.35, z: -5.15 },
    seatPos: { x: 4.35, y: 0.16, z: -5.35 },
    facingRotY: 0,
    seatedY: 0.53,
    triggerRadius: 0.95,
  },
  // 10 Executive Boardroom Chairs inside Room E3 (x in [2.30..6.30], z_center = 2.90)
  ...[-1.26, -0.42, 0.42, 1.26].map((dz, idx) => ({
    id: `off-board-w${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 2.8, z: 2.9 + dz },
    seatPos: { x: 3.24, y: 0.16, z: 2.9 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.44,
  })),
  ...[-1.26, -0.42, 0.42, 1.26].map((dz, idx) => ({
    id: `off-board-e${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 5.45, z: 2.9 + dz },
    seatPos: { x: 5.06, y: 0.16, z: 2.9 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.44,
  })),
  {
    id: "off-board-n",
    title: "Boardroom Head Chair",
    seatType: "chair",
    approachPos: { x: 4.15, z: 5.75 },
    seatPos: { x: 4.15, y: 0.16, z: 5.28 },
    facingRotY: Math.PI,
    seatedY: 0.535,
    triggerRadius: 0.58,
  },
  {
    id: "off-board-s",
    title: "Boardroom Chair",
    seatType: "chair",
    approachPos: { x: 4.15, z: 0.05 },
    seatPos: { x: 4.15, y: 0.16, z: 0.52 },
    facingRotY: 0,
    seatedY: 0.535,
    triggerRadius: 0.58,
  },
];

/**
 * Unoccupied seats inside HQ Floor 05 Landing Lobby (HQ world coordinates).
 */
export const HQ_FLOOR5_LOBBY_SEATS = [
  {
    id: "f5-lobby-sofa",
    title: "Charcoal Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 4.04, z: -3.28 },
    seatPos: { x: 4.78, y: 0.1, z: -3.28 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.585,
    triggerRadius: 2.35,
  },
  {
    id: "f5-lobby-chair",
    title: "Graphite Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 2.52, z: -4.4 },
    seatPos: { x: 3.31, y: 0.1, z: -4.68 },
    facingRotY: 0.36,
    seatedY: 0.58,
    triggerRadius: 2.05,
  },
];

/**
 * All interactive seats visible on HQ Floor 05 (both Floor 05 Lobby AND mapped Office suite).
 * Note: Mapped Office sits at floor y = 0.10 in HQ (0.16 - 0.06 offset) and rotated Math.PI around (0, 0, OFFICE_OFFSET_Z).
 */
export const HQ_FLOOR5_ALL_SEATS = [
  ...HQ_FLOOR5_LOBBY_SEATS,
  ...OFFICE_LOCAL_SEATS.map((s) => ({
    ...s,
    approachPos: {
      x: -s.approachPos.x,
      z: OFFICE_OFFSET_Z - s.approachPos.z,
    },
    seatPos: {
      x: -s.seatPos.x,
      y: 0.1,
      z: OFFICE_OFFSET_Z - s.seatPos.z,
    },
    facingRotY: wrapAngle(s.facingRotY + Math.PI),
  })),
];

export function findNearestInteractableSeatWithDistance(
  seats,
  pos,
  collisionSystem = null,
) {
  let best = null;
  let bestDist = Infinity;

  for (let i = 0; i < seats.length; i += 1) {
    const s = seats[i];
    const ax = s.approachPos.x;
    const az = s.approachPos.z;
    const sx = s.seatPos.x;
    const sz = s.seatPos.z;

    if (collisionSystem) {
      if (typeof collisionSystem.isSeparatedByWall === "function") {
        if (collisionSystem.isSeparatedByWall(pos.x, pos.z, sx, sz)) continue;
      } else if (typeof collisionSystem.hasCameraObstruction === "function") {
        if (collisionSystem.hasCameraObstruction(pos.x, 1.0, pos.z, sx, 1.0, sz)) continue;
      }
    }

    const dApproach = Math.hypot(pos.x - ax, pos.z - az);
    const dSeat = Math.hypot(pos.x - sx, pos.z - sz);
    const d = Math.min(dApproach, dSeat);
    if (d <= s.triggerRadius && d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best ? { seat: best, distance: bestDist } : null;
}

export function findNearestInteractableSeat(seats, pos, collisionSystem = null) {
  return findNearestInteractableSeatWithDistance(seats, pos, collisionSystem)?.seat || null;
}

export function getSeatById(seats, seatId) {
  return seats.find((s) => s.id === seatId) || null;
}
