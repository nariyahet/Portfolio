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
    title: "Lobby Waiting Sofa",
    seatType: "sofa",
    approachPos: { x: 8.68, z: 5.76 },
    seatPos: { x: 8.68, y: 0.16, z: 7.98 },
    facingRotY: Math.PI,
    seatedY: 0.605,
    triggerRadius: 2.35,
  },
  {
    id: "off-services-sofa",
    title: "Services Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 8.05, z: -6.12 },
    seatPos: { x: 8.05, y: 0.16, z: -8.38 },
    facingRotY: 0,
    seatedY: 0.605,
    triggerRadius: 1.45,
  },
  {
    id: "off-services-chair",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 10.65, z: -6.12 },
    seatPos: { x: 10.94, y: 0.16, z: -7.6 },
    facingRotY: -Math.PI * 0.5,
    seatedY: 0.605,
    triggerRadius: 1.45,
  },
  // All 9 unoccupied Honey Oak Workstation Island chairs (excluding NPCs [0], [1], [3])
  ...[
    { id: "off-ws-chair-1", ax: -5.55, sx: -4.85, z: 1.4, rot: Math.PI / 2 },
    { id: "off-ws-chair-1b", ax: -5.55, sx: -4.85, z: 0.25, rot: Math.PI / 2 },
    { id: "off-ws-chair-2", ax: -1.65, sx: -2.35, z: 2.55, rot: -Math.PI / 2 },
    { id: "off-ws-chair-2b", ax: -1.65, sx: -2.35, z: 1.4, rot: -Math.PI / 2 },
    { id: "off-ws-chair-3", ax: -5.55, sx: -4.85, z: -3.45, rot: Math.PI / 2 },
    { id: "off-ws-chair-4", ax: -5.55, sx: -4.85, z: -5.75, rot: Math.PI / 2 },
    { id: "off-ws-chair-5", ax: -1.65, sx: -2.35, z: -5.75, rot: -Math.PI / 2 },
    { id: "off-ws-chair-5b", ax: -1.65, sx: -2.35, z: -4.6, rot: -Math.PI / 2 },
    { id: "off-ws-chair-5c", ax: -1.65, sx: -2.35, z: -3.45, rot: -Math.PI / 2 },
  ].map((w) => ({
    id: w.id,
    title: "Workstation Chair",
    seatType: "chair",
    approachPos: { x: w.ax, z: w.z },
    seatPos: { x: w.sx, y: 0.16, z: w.z },
    facingRotY: w.rot,
    seatedY: 0.585,
    triggerRadius: 0.88,
  })),
  {
    id: "off-meet-w1",
    title: "Meeting Room Chair",
    seatType: "chair",
    approachPos: { x: -9.35, z: 2.6 },
    seatPos: { x: -10.05, y: 0.16, z: 2.6 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.585,
    triggerRadius: 1.15,
  },
  {
    id: "off-collab-chair",
    title: "Collaboration Chair",
    seatType: "chair",
    approachPos: { x: -2.45, z: 7.7 },
    seatPos: { x: -2.45, y: 0.16, z: 7.0 },
    facingRotY: Math.PI,
    seatedY: 0.585,
    triggerRadius: 1.05,
  },
  {
    id: "off-front-armchair",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 5.25, z: 7.15 },
    seatPos: { x: 6.0, y: 0.16, z: 7.15 },
    facingRotY: Math.PI * 0.42,
    seatedY: 0.58,
    triggerRadius: 1.25,
  },
  {
    id: "off-ceo-vchair-1",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: -2.3, z: -11.65 },
    seatPos: { x: -2.3, y: 0.16, z: -12.32 },
    facingRotY: Math.PI + 0.18,
    seatedY: 0.595,
    triggerRadius: 0.85,
  },
  {
    id: "off-ceo-vchair-2",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: -0.92, z: -11.65 },
    seatPos: { x: -0.92, y: 0.16, z: -12.32 },
    facingRotY: Math.PI - 0.18,
    seatedY: 0.595,
    triggerRadius: 0.85,
  },
  {
    id: "off-ceo-sofa",
    title: "Executive Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 3.75, z: -11.52 },
    seatPos: { x: 3.75, y: 0.16, z: -13.84 },
    facingRotY: 0,
    seatedY: 0.605,
    triggerRadius: 2.45,
  },
  // 10 Executive Boardroom Chairs around Dark Walnut Conference Table (East Wing, z_center = -1.35)
  ...[-1.8, -0.6, 0.6, 1.8].map((dz, idx) => ({
    id: `off-board-w${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 6.12, z: -1.35 + dz },
    seatPos: { x: 6.72, y: 0.16, z: -1.35 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.595,
    triggerRadius: 0.68,
  })),
  ...[-1.8, -0.6, 0.6, 1.8].map((dz, idx) => ({
    id: `off-board-e${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 10.58, z: -1.35 + dz },
    seatPos: { x: 9.98, y: 0.16, z: -1.35 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.595,
    triggerRadius: 0.68,
  })),
  {
    id: "off-board-n",
    title: "Boardroom Head Chair",
    seatType: "chair",
    approachPos: { x: 8.35, z: 2.58 },
    seatPos: { x: 8.35, y: 0.16, z: 1.9 },
    facingRotY: Math.PI,
    seatedY: 0.595,
    triggerRadius: 0.9,
  },
  {
    id: "off-board-s",
    title: "Boardroom Chair",
    seatType: "chair",
    approachPos: { x: 8.35, z: -5.28 },
    seatPos: { x: 8.35, y: 0.16, z: -4.6 },
    facingRotY: 0,
    seatedY: 0.595,
    triggerRadius: 0.9,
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
