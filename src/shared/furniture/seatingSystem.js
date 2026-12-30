const OFFICE_OFFSET_Z = 9.78;

function wrapAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Unoccupied seats inside the 5,877 sq ft Floor 05 Corporate Office (local Office coordinates).
 * Every seat defines an unobstructed approachPos outside colliders, exact front-cushion seatPos,
 * world facingRotY, and calibrated seatedY matching the chair/sofa seat cushion.
 */
export const OFFICE_LOCAL_SEATS = [
  // Grand Entrance Visitor Waiting Lounge (West Foyer)
  {
    id: "off-wait-sofa",
    title: "Visitor Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -1.65, z: 4.55 },
    seatPos: { x: -2.05, y: 0.16, z: 4.55 },
    facingRotY: Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.95,
  },
  {
    id: "off-wait-chair",
    title: "Visitor Lounge Armchair",
    seatType: "chair",
    approachPos: { x: -0.45, z: 3.9 },
    seatPos: { x: -0.78, y: 0.16, z: 4.3 },
    facingRotY: -Math.PI * 0.34,
    seatedY: 0.51,
    triggerRadius: 0.72,
  },
  // Rear Panoramic Soft Lounge Pavilion
  {
    id: "off-rear-sofa",
    title: "Panoramic Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -0.55, z: -14.1 },
    seatPos: { x: -0.55, y: 0.16, z: -14.7 },
    facingRotY: 0,
    seatedY: 0.525,
    triggerRadius: 1.0,
  },
  {
    id: "off-rear-chair-l",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: -2.15, z: -12.9 },
    seatPos: { x: -1.65, y: 0.16, z: -13.4 },
    facingRotY: Math.PI * 0.72,
    seatedY: 0.51,
    triggerRadius: 0.68,
  },
  {
    id: "off-rear-chair-r",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 1.95, z: -12.9 },
    seatPos: { x: 1.45, y: 0.16, z: -13.4 },
    facingRotY: -Math.PI * 0.72,
    seatedY: 0.51,
    triggerRadius: 0.68,
  },
  // 13 unoccupied Honey Oak Workstation chairs across Cluster 1 & Cluster 2 (excluding NPCs [0], [1], [3])
  ...[
    { id: "off-ws-c1-w1", ax: -1.85, sx: -1.28, z: -2.18, rot: Math.PI / 2 },
    { id: "off-ws-c1-w2", ax: -1.85, sx: -1.28, z: -1.06, rot: Math.PI / 2 },
    { id: "off-ws-c1-w3", ax: -1.85, sx: -1.28, z: 0.06, rot: Math.PI / 2 },
    { id: "off-ws-c1-e1", ax: 1.65, sx: 1.08, z: -2.18, rot: -Math.PI / 2 },
    { id: "off-ws-c1-e3", ax: 1.65, sx: 1.08, z: 0.06, rot: -Math.PI / 2 },
    { id: "off-ws-c1-e4", ax: 1.65, sx: 1.08, z: 1.18, rot: -Math.PI / 2 },
    { id: "off-ws-c2-w1", ax: -1.85, sx: -1.28, z: -9.58, rot: Math.PI / 2 },
    { id: "off-ws-c2-w2", ax: -1.85, sx: -1.28, z: -8.46, rot: Math.PI / 2 },
    { id: "off-ws-c2-w4", ax: -1.85, sx: -1.28, z: -6.22, rot: Math.PI / 2 },
    { id: "off-ws-c2-e1", ax: 1.65, sx: 1.08, z: -9.58, rot: -Math.PI / 2 },
    { id: "off-ws-c2-e2", ax: 1.65, sx: 1.08, z: -8.46, rot: -Math.PI / 2 },
    { id: "off-ws-c2-e3", ax: 1.65, sx: 1.08, z: -7.34, rot: -Math.PI / 2 },
    { id: "off-ws-c2-e4", ax: 1.65, sx: 1.08, z: -6.22, rot: -Math.PI / 2 },
  ].map((w) => ({
    id: w.id,
    title: "Workstation Chair",
    seatType: "chair",
    approachPos: { x: w.ax, z: w.z },
    seatPos: { x: w.sx, y: 0.16, z: w.z },
    facingRotY: w.rot,
    seatedY: 0.555,
    triggerRadius: 0.48,
  })),
  // Left Meeting Room L2 Executive Chairs
  ...[-1.05, 0, 1.05].map((dz, idx) => ({
    id: `off-lmeet-e${idx + 1}`,
    title: "Meeting Room Chair",
    seatType: "chair",
    approachPos: { x: -6.3, z: 0.35 + dz },
    seatPos: { x: -6.88, y: 0.16, z: 0.35 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.515,
    triggerRadius: 0.56,
  })),
  // Private Offices Visitor Chairs (L1, L3, L4, R1)
  {
    id: "off-l1-vchair",
    title: "Office Visitor Chair",
    seatType: "chair",
    approachPos: { x: -6.55, z: 6.27 },
    seatPos: { x: -7.12, y: 0.16, z: 6.27 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.62,
  },
  {
    id: "off-l3-vchair",
    title: "Office Visitor Chair",
    seatType: "chair",
    approachPos: { x: -6.55, z: -6.93 },
    seatPos: { x: -7.12, y: 0.16, z: -6.93 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.62,
  },
  {
    id: "off-r1-vchair",
    title: "Office Visitor Chair",
    seatType: "chair",
    approachPos: { x: 6.45, z: 6.27 },
    seatPos: { x: 7.02, y: 0.16, z: 6.27 },
    facingRotY: Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.62,
  },
  // Grand CEO Office R3 Visitor Chairs & Luxury Sofa
  {
    id: "off-ceo-vchair-1",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 6.72, z: -11.35 },
    seatPos: { x: 7.35, y: 0.16, z: -11.35 },
    facingRotY: Math.PI / 2 - 0.18,
    seatedY: 0.535,
    triggerRadius: 0.52,
  },
  {
    id: "off-ceo-vchair-2",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 6.72, z: -9.65 },
    seatPos: { x: 7.35, y: 0.16, z: -9.65 },
    facingRotY: Math.PI / 2 + 0.18,
    seatedY: 0.535,
    triggerRadius: 0.52,
  },
  {
    id: "off-ceo-sofa",
    title: "Executive Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 6.85, z: -14.7 },
    seatPos: { x: 8.25, y: 0.16, z: -14.8 },
    facingRotY: 0,
    seatedY: 0.53,
    triggerRadius: 1.0,
  },
  // 12 Executive Conference Room R2 Chairs (x in [+5.00..+10.50], center = [7.65, -0.90])
  ...[-1.72, -0.86, 0, 0.86, 1.72].map((dz, idx) => ({
    id: `off-board-w${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 6.08, z: -0.9 + dz },
    seatPos: { x: 6.48, y: 0.16, z: -0.9 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.44,
  })),
  ...[-1.72, -0.86, 0, 0.86, 1.72].map((dz, idx) => ({
    id: `off-board-e${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 9.3, z: -0.9 + dz },
    seatPos: { x: 8.82, y: 0.16, z: -0.9 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.48,
  })),
  {
    id: "off-board-n",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 7.65, z: 2.68 },
    seatPos: { x: 7.65, y: 0.16, z: 2.1 },
    facingRotY: Math.PI,
    seatedY: 0.535,
    triggerRadius: 0.56,
  },
  {
    id: "off-board-s",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 7.65, z: -4.48 },
    seatPos: { x: 7.65, y: 0.16, z: -3.9 },
    facingRotY: 0,
    seatedY: 0.535,
    triggerRadius: 0.56,
  },
];

/**
 * Unoccupied Luxury Lobby Lounge seats on HQ Floor 5 Entrance (preserving Floor 5 Lobby)
 */
export const HQ_FLOOR5_LOBBY_SEATS = [
  {
    id: "f5-lobby-sofa",
    title: "Floor 05 Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 4.18, z: -3.28 },
    seatPos: { x: 4.78, y: 0.1, z: -3.28 },
    facingRotY: -Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 1.0,
  },
  {
    id: "f5-lobby-chair",
    title: "Floor 05 Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 3.18, z: -4.22 },
    seatPos: { x: 3.38, y: 0.1, z: -4.82 },
    facingRotY: -2.78,
    seatedY: 0.51,
    triggerRadius: 0.9,
  },
];

export const HQ_FLOOR5_ALL_SEATS = [
  ...HQ_FLOOR5_LOBBY_SEATS,
  ...OFFICE_LOCAL_SEATS.map((seat) => ({
    ...seat,
    approachPos: {
      x: -seat.approachPos.x,
      z: OFFICE_OFFSET_Z - seat.approachPos.z,
    },
    seatPos: {
      x: -seat.seatPos.x,
      y: 0.1,
      z: OFFICE_OFFSET_Z - seat.seatPos.z,
    },
    seatedY: seat.seatedY - 0.06,
    facingRotY: wrapAngle(seat.facingRotY + Math.PI),
  })),
];

export function getSeatById(seatList, seatId) {
  return seatList.find((s) => s.id === seatId) || null;
}

export function findNearestInteractableSeatWithDistance(seatList, pos, collisionSystem = null) {
  let closest = null;
  let bestDist = Infinity;

  for (let i = 0; i < seatList.length; i += 1) {
    const seat = seatList[i];
    const distToApproach = Math.hypot(
      pos.x - seat.approachPos.x,
      pos.z - seat.approachPos.z,
    );
    const distToSeat = Math.hypot(pos.x - seat.seatPos.x, pos.z - seat.seatPos.z);
    const effectiveDist = Math.min(distToApproach, distToSeat);
    if (effectiveDist > seat.triggerRadius) continue;

    if (
      collisionSystem &&
      typeof collisionSystem.hasPartitionWallBetween === "function" &&
      collisionSystem.hasPartitionWallBetween(pos.x, pos.z, seat.seatPos.x, seat.seatPos.z)
    ) {
      continue;
    }

    if (effectiveDist < bestDist) {
      bestDist = effectiveDist;
      closest = seat;
    }
  }

  return closest ? { seat: closest, distance: bestDist } : null;
}

export function findNearestInteractableSeat(seatList, pos, collisionSystem = null) {
  return findNearestInteractableSeatWithDistance(seatList, pos, collisionSystem)?.seat || null;
}
