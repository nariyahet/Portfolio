export const ELEVATOR_FLOORS = [
  {
    floor: 1,
    code: "01",
    title: "Grand Reception",
    subtitle: "Luxury Lobby & Visitor Lounge",
    statusLabel: "Active Lobby",
    ready: true,
  },
  {
    floor: 2,
    code: "02",
    title: "Office Floor 02",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
  {
    floor: 3,
    code: "03",
    title: "Office Floor 03",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
  {
    floor: 4,
    code: "04",
    title: "Office Floor 04",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
  {
    floor: 5,
    code: "05",
    title: "Main Portfolio Office",
    subtitle: "7-Zone Interactive 3D Portfolio Office",
    statusLabel: "Enter 3D Office",
    ready: true,
  },
  {
    floor: 6,
    code: "06",
    title: "Office Floor 06",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
  {
    floor: 7,
    code: "07",
    title: "Office Floor 07",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
  {
    floor: 8,
    code: "08",
    title: "Office Floor 08",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
  {
    floor: 9,
    code: "09",
    title: "Office Floor 09",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
  {
    floor: 10,
    code: "10",
    title: "Office Floor 10",
    subtitle: "Office Space",
    statusLabel: "Office Space",
    ready: true,
  },
];

export const ELEVATOR_CONFIG = {
  portalZ: -6.55,
  cabinCenter: { x: -0.34, z: -7.72 },
  outsideBoardPos: { x: 0, z: -5.1 },
  cabinBounds: {
    minX: -1.42,
    maxX: 1.42,
    minZ: -8.92,
    maxZ: -6.72,
  },
  cabinCamera: {
    pos: [-1.24, 1.88, -8.84],
    lookAt: [0.36, 1.44, -7.28],
  },
  floor1Pose: {
    origin: { x: -2.3, y: 0, z: -2.0 },
    rotY: Math.PI / 2,
    portalX: -8.85,
    portalZ: -2.0,
    cabinCenter: { x: -10.02, z: -1.66 },
    outsideBoardPos: { x: -6.15, z: -2.0 },
    facingRotY: Math.PI / 2,
    cabinBounds: {
      minX: -11.22,
      maxX: -9.02,
      minZ: -3.42,
      maxZ: -0.58,
    },
    cabinCamera: {
      pos: [-11.14, 1.88, -0.76],
      lookAt: [-9.58, 1.44, -2.36],
    },
  },
  doorOpenDuration: 0.65,
  doorCloseDuration: 0.6,
  perFloorTravelSeconds: 0.42,
  minTravelSeconds: 1.15,
  maxTravelSeconds: 3.1,
  arrivalPauseSeconds: 0.48,
  failsafeTimeoutSeconds: 8.5,
};

export function getElevatorPose(floorNumber = 1) {
  if (floorNumber === 1) {
    return ELEVATOR_CONFIG.floor1Pose;
  }
  return {
    origin: { x: 0, y: 0, z: 0 },
    rotY: 0,
    portalX: 0,
    portalZ: ELEVATOR_CONFIG.portalZ,
    cabinCenter: ELEVATOR_CONFIG.cabinCenter,
    outsideBoardPos: ELEVATOR_CONFIG.outsideBoardPos,
    facingRotY: 0,
    cabinBounds: ELEVATOR_CONFIG.cabinBounds,
    cabinCamera: ELEVATOR_CONFIG.cabinCamera,
  };
}
