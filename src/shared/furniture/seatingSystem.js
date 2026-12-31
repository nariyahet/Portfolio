const OFFICE_OFFSET_Z = 9.78;

function wrapAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Complete unoccupied interactive seating across the 6,510 sq ft Floor 05 Corporate Office.
 * Every chair approachPos sits outside its chair collider with ample walking clearance.
 */
export const OFFICE_LOCAL_SEATS = [
  // Grand Entrance Visitor Waiting Lounge
  {
    id: "off-wait-sofa",
    title: "Visitor Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -1.48, z: 4.35 },
    seatPos: { x: -2.15, y: 0.16, z: 4.52 },
    facingRotY: Math.PI / 2,
    seatedY: 0.562,
    triggerRadius: 1.05,
  },
  {
    id: "off-wait-chair",
    title: "Visitor Lounge Chair",
    seatType: "chair",
    approachPos: { x: 0.35, z: 3.85 },
    seatPos: { x: 0.25, y: 0.16, z: 4.65 },
    facingRotY: -Math.PI * 0.42,
    seatedY: 0.545,
    triggerRadius: 0.85,
  },
  // Rear Panoramic Soft Lounge Pavilion
  {
    id: "off-rear-sofa",
    title: "Panoramic Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -0.75, z: -15.12 },
    seatPos: { x: -0.72, y: 0.16, z: -15.78 },
    facingRotY: 0,
    seatedY: 0.562,
    triggerRadius: 1.05,
  },
  {
    id: "off-rear-chair-l",
    title: "Lounge Executive Chair",
    seatType: "chair",
    approachPos: { x: -2.55, z: -13.9 },
    seatPos: { x: -1.85, y: 0.16, z: -14.35 },
    facingRotY: Math.PI * 0.68,
    seatedY: 0.545,
    triggerRadius: 0.82,
  },
  {
    id: "off-rear-chair-r",
    title: "Lounge Executive Chair",
    seatType: "chair",
    approachPos: { x: 2.35, z: -13.9 },
    seatPos: { x: 1.65, y: 0.16, z: -14.35 },
    facingRotY: -Math.PI * 0.68,
    seatedY: 0.545,
    triggerRadius: 0.82,
  },
  // Left Meeting Room L2 (expanded 430 sq ft: centered at x = -8.65, z = 0.25)
  ...[-1.05, 0, 1.05].map((dz, idx) => ({
    id: `off-lmeet-e${idx + 1}`,
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -6.92, z: 0.25 + dz },
    seatPos: { x: -7.57, y: 0.16, z: 0.25 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.66,
  })),
  ...[-1.05, 0, 1.05].map((dz, idx) => ({
    id: `off-lmeet-w${idx + 1}`,
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -10.32, z: 0.25 + dz },
    seatPos: { x: -9.73, y: 0.16, z: 0.25 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.66,
  })),
  {
    id: "off-lmeet-n",
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -8.65, z: 3.05 },
    seatPos: { x: -8.65, y: 0.16, z: 2.42 },
    facingRotY: Math.PI,
    seatedY: 0.535,
    triggerRadius: 0.68,
  },
  {
    id: "off-lmeet-s",
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -8.65, z: -2.55 },
    seatPos: { x: -8.65, y: 0.16, z: -1.92 },
    facingRotY: 0,
    seatedY: 0.535,
    triggerRadius: 0.68,
  },
  // Private Offices Visitor Chairs (L1, L3, L4, R1)
  ...[
    { id: "off-l1-vchair", x: -7.58, appX: -6.92, z: 6.27, rotY: -Math.PI / 2 },
    { id: "off-l1-vchair-2", x: -7.58, appX: -6.92, z: 7.43, rotY: -Math.PI / 2 },
    { id: "off-l3-vchair", x: -7.58, appX: -6.92, z: -7.33, rotY: -Math.PI / 2 },
    { id: "off-l3-vchair-2", x: -7.58, appX: -6.92, z: -6.17, rotY: -Math.PI / 2 },
    { id: "off-l4-vchair", x: -7.58, appX: -6.92, z: -14.23, rotY: -Math.PI / 2 },
    { id: "off-l4-vchair-2", x: -7.58, appX: -6.92, z: -13.07, rotY: -Math.PI / 2 },
    { id: "off-r1-vchair", x: 7.53, appX: 6.86, z: 6.27, rotY: Math.PI / 2 },
    { id: "off-r1-vchair-2", x: 7.53, appX: 6.86, z: 7.43, rotY: Math.PI / 2 },
  ].map((vc) => ({
    id: vc.id,
    title: "Office Visitor Chair",
    seatType: "chair",
    approachPos: { x: vc.appX, z: vc.z },
    seatPos: { x: vc.x, y: 0.16, z: vc.z },
    facingRotY: vc.rotY,
    seatedY: 0.535,
    triggerRadius: 0.65,
  })),
  // Grand CEO Office R3 Visitor Chairs & Luxury Sofa
  {
    id: "off-ceo-vchair-1",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 7.22, z: -12.05 },
    seatPos: { x: 7.97, y: 0.19, z: -12.05 },
    facingRotY: Math.PI / 2 - 0.18,
    seatedY: 0.565,
    triggerRadius: 0.64,
  },
  {
    id: "off-ceo-vchair-mid",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 7.22, z: -11.2 },
    seatPos: { x: 7.97, y: 0.19, z: -11.2 },
    facingRotY: Math.PI / 2,
    seatedY: 0.565,
    triggerRadius: 0.64,
  },
  {
    id: "off-ceo-vchair-2",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 7.22, z: -10.35 },
    seatPos: { x: 7.97, y: 0.19, z: -10.35 },
    facingRotY: Math.PI / 2 + 0.18,
    seatedY: 0.565,
    triggerRadius: 0.64,
  },
  {
    id: "off-ceo-sofa",
    title: "Executive Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 6.72, z: -15.2 },
    seatPos: { x: 8.15, y: 0.19, z: -15.85 },
    facingRotY: 0,
    seatedY: 0.592,
    triggerRadius: 1.05,
  },
  // 12 Executive Conference Room R2 Chairs (expanded 600 sq ft: centered at x = 8.05, z = -1.00)
  ...[-1.72, -0.86, 0, 0.86, 1.72].map((dz, idx) => ({
    id: `off-board-w${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 6.2, z: -1.0 + dz },
    seatPos: { x: 6.82, y: 0.16, z: -1.0 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.56,
  })),
  ...[-1.72, -0.86, 0, 0.86, 1.72].map((dz, idx) => ({
    id: `off-board-e${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 9.95, z: -1.0 + dz },
    seatPos: { x: 9.28, y: 0.16, z: -1.0 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.52,
  })),
  {
    id: "off-board-n",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 8.05, z: 2.68 },
    seatPos: { x: 8.05, y: 0.16, z: 2.04 },
    facingRotY: Math.PI,
    seatedY: 0.535,
    triggerRadius: 0.65,
  },
  {
    id: "off-board-s",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 8.05, z: -4.68 },
    seatPos: { x: 8.05, y: 0.16, z: -4.04 },
    facingRotY: 0,
    seatedY: 0.535,
    triggerRadius: 0.65,
  },
];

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
