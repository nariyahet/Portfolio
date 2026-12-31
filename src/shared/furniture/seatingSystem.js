const OFFICE_OFFSET_Z = 9.78;

function wrapAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Unoccupied interactive seats across the 5,877 sq ft Floor 05 Corporate Office
 * (since all 16 Central Workstations & 4 Private Office executive desks are actively
 * occupied by working engineers/managers). Every seat aligns flush with full-scale
 * 1.0x sofas, visitor armchairs, Left Meeting Room L2, and Main Conference Room R2.
 */
export const OFFICE_LOCAL_SEATS = [
  // Grand Entrance Visitor Waiting Lounge (Full-Scale 2.65m x 0.96m Sofa)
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
    title: "Visitor Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 0.25, z: 3.9 },
    seatPos: { x: 0.2, y: 0.16, z: 4.58 },
    facingRotY: -Math.PI * 0.42,
    seatedY: 0.545,
    triggerRadius: 0.78,
  },
  // Rear Panoramic Soft Lounge Pavilion (Image 7 Luxury Sofa + Image 8 Cream/Walnut Chairs)
  {
    id: "off-rear-sofa",
    title: "Panoramic Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -0.75, z: -14.12 },
    seatPos: { x: -0.72, y: 0.16, z: -14.78 },
    facingRotY: 0,
    seatedY: 0.562,
    triggerRadius: 1.05,
  },
  {
    id: "off-rear-chair-l",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: -2.35, z: -12.9 },
    seatPos: { x: -1.78, y: 0.16, z: -13.38 },
    facingRotY: Math.PI * 0.68,
    seatedY: 0.545,
    triggerRadius: 0.72,
  },
  {
    id: "off-rear-chair-r",
    title: "Lounge Armchair",
    seatType: "chair",
    approachPos: { x: 2.15, z: -12.9 },
    seatPos: { x: 1.58, y: 0.16, z: -13.38 },
    facingRotY: -Math.PI * 0.68,
    seatedY: 0.545,
    triggerRadius: 0.72,
  },
  // Left Meeting Room L2 (8 Executive Chairs)
  ...[-1.05, 0, 1.05].map((dz, idx) => ({
    id: `off-lmeet-e${idx + 1}`,
    title: "Meeting Room Chair",
    seatType: "chair",
    approachPos: { x: -6.28, z: 0.35 + dz },
    seatPos: { x: -6.82, y: 0.16, z: 0.35 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.56,
  })),
  ...[-1.05, 0, 1.05].map((dz, idx) => ({
    id: `off-lmeet-w${idx + 1}`,
    title: "Meeting Room Chair",
    seatType: "chair",
    approachPos: { x: -9.52, z: 0.35 + dz },
    seatPos: { x: -8.98, y: 0.16, z: 0.35 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.525,
    triggerRadius: 0.56,
  })),
  {
    id: "off-lmeet-n",
    title: "Meeting Room Chair",
    seatType: "chair",
    approachPos: { x: -7.9, z: 3.1 },
    seatPos: { x: -7.9, y: 0.16, z: 2.52 },
    facingRotY: Math.PI,
    seatedY: 0.525,
    triggerRadius: 0.58,
  },
  {
    id: "off-lmeet-s",
    title: "Meeting Room Chair",
    seatType: "chair",
    approachPos: { x: -7.9, z: -2.4 },
    seatPos: { x: -7.9, y: 0.16, z: -1.82 },
    facingRotY: 0,
    seatedY: 0.525,
    triggerRadius: 0.58,
  },
  // Private Offices Visitor Chairs (both front & rear visitor seats in L1, L3, L4, R1)
  ...[
    { id: "off-l1-vchair", x: -7.08, appX: -6.52, z: 6.27, rotY: -Math.PI / 2 },
    { id: "off-l1-vchair-2", x: -7.08, appX: -6.52, z: 7.43, rotY: -Math.PI / 2 },
    { id: "off-l3-vchair", x: -7.08, appX: -6.52, z: -6.93, rotY: -Math.PI / 2 },
    { id: "off-l3-vchair-2", x: -7.08, appX: -6.52, z: -5.77, rotY: -Math.PI / 2 },
    { id: "off-l4-vchair", x: -7.08, appX: -6.52, z: -13.43, rotY: -Math.PI / 2 },
    { id: "off-l4-vchair-2", x: -7.08, appX: -6.52, z: -12.27, rotY: -Math.PI / 2 },
    { id: "off-r1-vchair", x: 6.98, appX: 6.42, z: 6.27, rotY: Math.PI / 2 },
    { id: "off-r1-vchair-2", x: 6.98, appX: 6.42, z: 7.43, rotY: Math.PI / 2 },
  ].map((vc) => ({
    id: vc.id,
    title: "Office Visitor Chair",
    seatType: "chair",
    approachPos: { x: vc.appX, z: vc.z },
    seatPos: { x: vc.x, y: 0.16, z: vc.z },
    facingRotY: vc.rotY,
    seatedY: 0.525,
    triggerRadius: 0.58,
  })),
  // Grand CEO Office R3 Visitor Chairs & Full-Scale Luxury Sofa (2.75m x 0.96m)
  {
    id: "off-ceo-vchair-1",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 6.68, z: -11.35 },
    seatPos: { x: 7.32, y: 0.19, z: -11.35 },
    facingRotY: Math.PI / 2 - 0.18,
    seatedY: 0.565,
    triggerRadius: 0.52,
  },
  {
    id: "off-ceo-vchair-mid",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 6.68, z: -10.5 },
    seatPos: { x: 7.32, y: 0.19, z: -10.5 },
    facingRotY: Math.PI / 2,
    seatedY: 0.565,
    triggerRadius: 0.52,
  },
  {
    id: "off-ceo-vchair-2",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 6.68, z: -9.65 },
    seatPos: { x: 7.32, y: 0.19, z: -9.65 },
    facingRotY: Math.PI / 2 + 0.18,
    seatedY: 0.565,
    triggerRadius: 0.52,
  },
  {
    id: "off-ceo-sofa",
    title: "Executive Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 6.45, z: -14.2 },
    seatPos: { x: 7.58, y: 0.19, z: -14.88 },
    facingRotY: 0,
    seatedY: 0.592,
    triggerRadius: 1.05,
  },
  // 12 Executive Conference Room R2 Chairs (x = 6.40 / 8.90, aligned outside 1.38m table)
  ...[-1.72, -0.86, 0, 0.86, 1.72].map((dz, idx) => ({
    id: `off-board-w${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 6.02, z: -0.9 + dz },
    seatPos: { x: 6.4, y: 0.16, z: -0.9 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.44,
  })),
  ...[-1.72, -0.86, 0, 0.86, 1.72].map((dz, idx) => ({
    id: `off-board-e${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 9.35, z: -0.9 + dz },
    seatPos: { x: 8.9, y: 0.16, z: -0.9 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.44,
  })),
  {
    id: "off-board-n",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 7.65, z: 2.72 },
    seatPos: { x: 7.65, y: 0.16, z: 2.14 },
    facingRotY: Math.PI,
    seatedY: 0.535,
    triggerRadius: 0.56,
  },
  {
    id: "off-board-s",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    approachPos: { x: 7.65, z: -4.52 },
    seatPos: { x: 7.65, y: 0.16, z: -3.94 },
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
