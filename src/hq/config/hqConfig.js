export const HQ_CONFIG = {
  totalFloors: 10,
  groundFloorHeight: 4.6,
  upperFloorHeight: 3.65,
  buildingWidth: 23.2,
  buildingDepth: 16.4,
  buildingCenterZ: -2,
  facadeFrontZ: 6,
  entranceHalfWidth: 2.2,
  visitorSpawn: { x: 0, y: 0.08, z: 20.5, rotY: Math.PI },
  exteriorOverviewCamera: {
    pos: [0.0, 14.5, 74.0],
    lookAt: [0.0, 15.6, 2.0],
  },
  mobileOverviewCamera: {
    pos: [0.0, 16.5, 96.0],
    lookAt: [0.0, 17.5, 2.0],
  },
  followCameraOffset: {
    distance: 8.4,
    height: 3.55,
    lookAtHeight: 1.48,
  },
  lobbyFollowOffset: {
    distance: 4.6,
    height: 2.32,
    lookAtHeight: 1.42,
  },
  worldBounds: {
    minX: -24.5,
    maxX: 38.5,
    minZ: -9.5,
    maxZ: 25.5,
    radius: 0.48,
  },
};

export const HQ_FLOOR_DIRECTORY = [
  { floor: 1, title: "Grand Reception Atrium", status: "Active Lobby" },
  { floor: 2, title: "Office Floor 02", status: "Office Space" },
  { floor: 3, title: "Office Floor 03", status: "Office Space" },
  { floor: 4, title: "Office Floor 04", status: "Office Space" },
  { floor: 5, title: "Main 3D Portfolio Office", status: "Integrated 3D Office (/office)" },
  { floor: 6, title: "Office Floor 06", status: "Office Space" },
  { floor: 7, title: "Office Floor 07", status: "Office Space" },
  { floor: 8, title: "Office Floor 08", status: "Office Space" },
  { floor: 9, title: "Office Floor 09", status: "Office Space" },
  { floor: 10, title: "Office Floor 10", status: "Office Space" },
];
