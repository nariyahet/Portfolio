const OFFICE_OFFSET_Z = 9.78;

function wrapAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Complete unoccupied interactive seating across the 6,960.4 sq ft Floor 05 Corporate Office.
 * Every chair approachPos sits outside its chair collider with generous door & aisle clearance.
 */
export const OFFICE_LOCAL_SEATS = [
  // Grand Entrance Visitor Waiting Lounge
  {
    id: "off-wait-sofa",
    title: "Visitor Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -1.65, z: 5.25 },
    seatPos: { x: -2.35, y: 0.16, z: 5.25 },
    facingRotY: Math.PI / 2,
    seatedY: 0.562,
    triggerRadius: 1.05,
  },
  {
    id: "off-wait-chair",
    title: "Waiting Lounge Single Sofa",
    seatType: "sofa",
    approachPos: { x: -0.15, z: 3.72 },
    seatPos: { x: -1.0, y: 0.16, z: 3.72 },
    facingRotY: 0.14,
    seatedY: 0.562,
    triggerRadius: 0.9,
  },
  {
    id: "off-wait-sofa-n",
    title: "Waiting Lounge Single Sofa",
    seatType: "sofa",
    approachPos: { x: -0.15, z: 6.78 },
    seatPos: { x: -1.0, y: 0.16, z: 6.78 },
    facingRotY: Math.PI - 0.14,
    seatedY: 0.562,
    triggerRadius: 0.9,
  },
  // Rear Panoramic Soft Lounge Pavilion
  {
    id: "off-rear-sofa",
    title: "Panoramic Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: -0.75, z: -15.4 },
    seatPos: { x: -0.72, y: 0.16, z: -16.08 },
    facingRotY: 0,
    seatedY: 0.562,
    triggerRadius: 1.05,
  },
  {
    id: "off-rear-chair-l",
    title: "Lounge Single Sofa",
    seatType: "sofa",
    approachPos: { x: -2.85, z: -13.95 },
    seatPos: { x: -2.18, y: 0.16, z: -14.65 },
    facingRotY: Math.PI * 0.58,
    seatedY: 0.562,
    triggerRadius: 0.88,
  },
  {
    id: "off-rear-chair-r",
    title: "Lounge Single Sofa",
    seatType: "sofa",
    approachPos: { x: 2.65, z: -13.95 },
    seatPos: { x: 1.98, y: 0.16, z: -14.65 },
    facingRotY: -Math.PI * 0.58,
    seatedY: 0.562,
    triggerRadius: 0.88,
  },
  // Left Meeting Room L2 (478 sq ft: centered at x = -9.35, z = 0.00, 2.50m sliding doorway)
  ...[-1.05, 0, 1.05].map((dz, idx) => ({
    id: `off-lmeet-e${idx + 1}`,
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -7.58, z: dz },
    seatPos: { x: -8.26, y: 0.16, z: dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.66,
  })),
  ...[-1.05, 0, 1.05].map((dz, idx) => ({
    id: `off-lmeet-w${idx + 1}`,
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -11.0, z: dz },
    seatPos: { x: -10.44, y: 0.16, z: dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.64,
  })),
  {
    id: "off-lmeet-n",
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -9.35, z: 2.92 },
    seatPos: { x: -9.35, y: 0.16, z: 2.28 },
    facingRotY: Math.PI,
    seatedY: 0.535,
    triggerRadius: 0.68,
  },
  {
    id: "off-lmeet-s",
    title: "Meeting Room Chair",
    seatType: "chair",
    roomId: "l2",
    approachPos: { x: -9.35, z: -2.92 },
    seatPos: { x: -9.35, y: 0.16, z: -2.28 },
    facingRotY: 0,
    seatedY: 0.535,
    triggerRadius: 0.68,
  },
  // Private Offices Visitor Chairs (L1, L3, L4, R1)
  ...[
    { id: "off-l1-vchair", x: -8.03, appX: -7.32, z: 6.27, rotY: -Math.PI / 2 },
    { id: "off-l1-vchair-2", x: -8.03, appX: -7.32, z: 7.43, rotY: -Math.PI / 2 },
    { id: "off-l3-vchair", x: -8.03, appX: -7.32, z: -7.58, rotY: -Math.PI / 2 },
    { id: "off-l3-vchair-2", x: -8.03, appX: -7.32, z: -6.42, rotY: -Math.PI / 2 },
    { id: "off-l4-vchair", x: -8.03, appX: -7.32, z: -14.58, rotY: -Math.PI / 2 },
    { id: "off-l4-vchair-2", x: -8.03, appX: -7.32, z: -13.42, rotY: -Math.PI / 2 },
    { id: "off-r1-vchair", x: 7.93, appX: 7.22, z: 6.27, rotY: Math.PI / 2 },
    { id: "off-r1-vchair-2", x: 7.93, appX: 7.22, z: 7.43, rotY: Math.PI / 2 },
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
    approachPos: { x: 7.66, z: -12.2 },
    seatPos: { x: 8.42, y: 0.19, z: -12.2 },
    facingRotY: Math.PI / 2 - 0.18,
    seatedY: 0.565,
    triggerRadius: 0.64,
  },
  {
    id: "off-ceo-vchair-mid",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 7.66, z: -11.35 },
    seatPos: { x: 8.42, y: 0.19, z: -11.35 },
    facingRotY: Math.PI / 2,
    seatedY: 0.565,
    triggerRadius: 0.64,
  },
  {
    id: "off-ceo-vchair-2",
    title: "Executive Visitor Chair",
    seatType: "chair",
    approachPos: { x: 7.66, z: -10.5 },
    seatPos: { x: 8.42, y: 0.19, z: -10.5 },
    facingRotY: Math.PI / 2 + 0.18,
    seatedY: 0.565,
    triggerRadius: 0.64,
  },
  {
    id: "off-ceo-sofa",
    title: "Executive Lounge Sofa",
    seatType: "sofa",
    approachPos: { x: 7.18, z: -15.65 },
    seatPos: { x: 8.65, y: 0.19, z: -16.1 },
    facingRotY: 0,
    seatedY: 0.592,
    triggerRadius: 1.05,
  },
  {
    id: "off-ceo-1seater",
    title: "Executive Single Sofa",
    seatType: "sofa",
    approachPos: { x: 6.65, z: -14.45 },
    seatPos: { x: 7.45, y: 0.19, z: -14.85 },
    facingRotY: Math.PI * 0.44,
    seatedY: 0.592,
    triggerRadius: 0.88,
  },
  // 12 Executive Conference Room R2 Chairs (664.6 sq ft: center (8.85, -2.65), 1.64m doorway-to-chair clearance)
  ...[-1.64, -0.82, 0, 0.82, 1.64].map((dz, idx) => ({
    id: `off-board-w${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 6.94, z: -2.65 + dz },
    seatPos: { x: 7.62, y: 0.16, z: -2.65 + dz },
    facingRotY: Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.6,
  })),
  ...[-1.64, -0.82, 0, 0.82, 1.64].map((dz, idx) => ({
    id: `off-board-e${idx + 1}`,
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 10.74, z: -2.65 + dz },
    seatPos: { x: 10.08, y: 0.16, z: -2.65 + dz },
    facingRotY: -Math.PI / 2,
    seatedY: 0.535,
    triggerRadius: 0.58,
  })),
  {
    id: "off-board-n",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 8.85, z: 0.44 },
    seatPos: { x: 8.85, y: 0.16, z: -0.22 },
    facingRotY: Math.PI,
    seatedY: 0.535,
    triggerRadius: 0.68,
  },
  {
    id: "off-board-s",
    title: "Boardroom Executive Chair",
    seatType: "chair",
    roomId: "r2",
    approachPos: { x: 8.85, z: -5.66 },
    seatPos: { x: 8.85, y: 0.16, z: -5.08 },
    facingRotY: 0,
    seatedY: 0.535,
    triggerRadius: 0.68,
  },
  {
    id: "off-board-sofa",
    title: "Boardroom Executive Sofa",
    seatType: "sofa",
    roomId: "r2",
    approachPos: { x: 8.65, z: 2.15 },
    seatPos: { x: 9.1, y: 0.16, z: 2.98 },
    facingRotY: Math.PI,
    seatedY: 0.562,
    triggerRadius: 0.95,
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
    title: "Floor 05 Lounge Single Sofa",
    seatType: "sofa",
    approachPos: { x: 2.8, z: -4.65 },
    seatPos: { x: 3.55, y: 0.1, z: -5.08 },
    facingRotY: -0.18,
    seatedY: 0.525,
    triggerRadius: 0.9,
  },
  {
    id: "f5-lobby-chair-s",
    title: "Floor 05 Lounge Single Sofa",
    seatType: "sofa",
    approachPos: { x: 2.8, z: -1.9 },
    seatPos: { x: 3.55, y: 0.1, z: -1.48 },
    facingRotY: Math.PI + 0.18,
    seatedY: 0.525,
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
    if (
      collisionSystem?.isSeparatedByWall &&
      collisionSystem.isSeparatedByWall(pos.x, pos.z, seat.seatPos.x, seat.seatPos.z)
    ) {
      continue;
    }
    const distApproach = Math.hypot(pos.x - seat.approachPos.x, pos.z - seat.approachPos.z);
    const distSeat = Math.hypot(pos.x - seat.seatPos.x, pos.z - seat.seatPos.z);
    const dist = Math.min(distApproach, distSeat);
    if (dist <= seat.triggerRadius && dist < bestDist) {
      bestDist = dist;
      closest = seat;
    }
  }
  return closest ? { seat: closest, distance: bestDist } : null;
}

export function findNearestInteractableSeat(seatList, pos, collisionSystem = null) {
  return findNearestInteractableSeatWithDistance(seatList, pos, collisionSystem)?.seat || null;
}
