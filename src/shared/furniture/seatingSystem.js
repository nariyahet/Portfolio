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
    approachPos: { x: 4.7, z: 7.95 },
    seatPos: { x: 5.12, y: 0.16, z: 7.95 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.515,
    triggerRadius: 1.15,
  },
  {
    id: "off-front-armchair",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 4.02, z: 7.6 },
    seatPos: { x: 3.65, y: 0.16, z: 7.54 },
    facingRotY: Math.PI * 0.42,
    seatedY: 0.5,
    triggerRadius: 0.9,
  },
  {
    id: "off-front-armchair-2",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 4.02, z: 8.8 },
    seatPos: { x: 3.65, y: 0.16, z: 8.86 },
    facingRotY: Math.PI * 0.58,
    seatedY: 0.5,
    triggerRadius: 0.9,
  },
  {
    id: "off-services-sofa",
    title: "Services Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -0.25, z: -4.2 },
    seatPos: { x: -0.25, y: 0.16, z: -4.65 },
    facingRotY: 0,
    seatedY: 0.515,
    triggerRadius: 1.05,
  },
  {
    id: "off-services-chair",
    title: "Services Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 0.72, z: -3.28 },
    seatPos: { x: 1.14, y: 0.16, z: -3.65 },
    facingRotY: -Math.PI * 0.72,
    seatedY: 0.5,
    triggerRadius: 0.95,
  },
  // Unoccupied Honey Oak Workstation Island chairs across all 3 central islands (excluding NPCs [0], [1], [3])
  ...[
    { id: "off-ws-chair-1", ax: -1.62, sx: -1.12, z: 3.6, rot: Math.PI / 2 },
    { id: "off-ws-chair-1b", ax: -1.62, sx: -1.12, z: 4.2, rot: Math.PI / 2 },
    { id: "off-ws-chair-2", ax: 1.42, sx: 0.92, z: 3.6, rot: -Math.PI / 2 },
    { id: "off-ws-chair-2b", ax: 1.42, sx: 0.92, z: 4.8, rot: -Math.PI / 2 },
    { id: "off-ws-chair-3", ax: -1.62, sx: -1.12, z: 1.0, rot: Math.PI / 2 },
    { id: "off-ws-chair-4", ax: -1.62, sx: -1.12, z: 2.2, rot: Math.PI / 2 },
    { id: "off-ws-chair-5", ax: 1.42, sx: 0.92, z: 1.0, rot: -Math.PI / 2 },
    { id: "off-ws-chair-5b", ax: 1.42, sx: 0.92, z: 1.6, rot: -Math.PI / 2 },
    { id: "off-ws-chair-5c", ax: 1.42, sx: 0.92, z: 2.2, rot: -Math.PI / 2 },
    { id: "off-ws-chair-6", ax: -1.62, sx: -1.12, z: -1.6, rot: Math.PI / 2 },
    { id: "off-ws-chair-6b", ax: -1.62, sx: -1.12, z: -1.0, rot: Math.PI / 2 },
    { id: "off-ws-chair-6c", ax: 1.42, sx: 0.92, z: -0.4, rot: -Math.PI / 2 },
  ].map((w) => ({
    id: w.id,
    title: "Workstation Chair",
    seatType: "chair",
    approachPos: { x: w.ax, z: w.z },
    seatPos: { x: w.sx, y: 0.16, z: w.z },
    facingRotY: w.rot,
    seatedY: 0.555,
    triggerRadius: 0.56,
  })),
  {
    id: "off-meet-w1",
    title: "Conference Chair",
    seatType: "chair",
    approachPos: { x: -3.38, z: -1.0 },
    seatPos: { x: -3.88, y: 0.16, z: -1.0 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.475,
    triggerRadius: 0.72,
  },
  {
    id: "off-collab-chair",
    title: "Collaboration Chair",
    seatType: "chair",
    approachPos: { x: 0.46, z: 7.75 },
    seatPos: { x: 0.46, y: 0.16, z: 7.25 },
    facingRotY: Math.PI,
    seatedY: 0.475,
    triggerRadius: 0.72,
  },
  {
    id: "off-ceo-vchair-1",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 3.65, z: -3.72 },
    seatPos: { x: 3.88, y: 0.16, z: -3.55 },
    facingRotY: Math.PI / 2 - 0.18,
    seatedY: 0.53,
    triggerRadius: 0.44,
  },
  {
    id: "off-ceo-vchair-2",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 3.65, z: -2.58 },
    seatPos: { x: 3.88, y: 0.16, z: -2.75 },
    facingRotY: Math.PI / 2 + 0.18,
    seatedY: 0.53,
    triggerRadius: 0.44,
  },
  {
    id: "off-ceo-sofa",
    title: "Executive Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 3.42, z: -4.6 },
    seatPos: { x: 4.35, y: 0.16, z: -4.88 },
    facingRotY: 0,
    seatedY: 0.52,
    triggerRadius: 0.95,
  },
  // 10 Executive Boardroom Chairs inside Room E3 (x in [2.9..6.0], z_center = 0.78)
  ...[-1.02, -0.34, 0.34, 1.02].map((dz, idx) => ({
    id: `off-board-w${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 3.12, z: 0.78 + dz },
    seatPos: { x: 3.52, y: 0.16, z: 0.78 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.44,
  })),
  ...[-1.02, -0.34, 0.34, 1.02].map((dz, idx) => ({
    id: `off-board-e${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 5.18, z: 0.78 + dz },
    seatPos: { x: 4.88, y: 0.16, z: 0.78 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.44,
  })),
  {
    id: "off-board-n",
    title: "Boardroom Head Chair",
    seatType: "chair",
    approachPos: { x: 4.2, z: 2.98 },
    seatPos: { x: 4.2, y: 0.16, z: 2.62 },
    facingRotY: Math.PI,
    seatedY: 0.525,
    triggerRadius: 0.55,
  },
  {
    id: "off-board-s",
    title: "Boardroom Chair",
    seatType: "chair",
    approachPos: { x: 4.2, z: -1.42 },
    seatPos: { x: 4.2, y: 0.16, z: -1.06 },
    facingRotY: 0,
    seatedY: 0.525,
    triggerRadius: 0.55,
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
