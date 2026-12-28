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
    pos: [0.0, 14.8, 66.5],
    lookAt: [0.0, 18.8, 0.5],
  },
  mobileOverviewCamera: {
    pos: [0.0, 16.5, 86.0],
    lookAt: [0.0, 18.5, 1.5],
  },
  followCameraOffset: {
    distance: 10.5,
    height: 4.6,
    lookAtHeight: 1.55,
  },
  lobbyFollowOffset: {
    distance: 5.2,
    height: 2.35,
    lookAtHeight: 1.35,
  },
  worldBounds: {
    minX: -22,
    maxX: 22,
    minZ: -9.5,
    maxZ: 25.5,
    radius: 0.48,
  },
};

export const HQ_FLOOR_DIRECTORY = [
  { floor: 1, title: "Grand Reception Atrium", status: "Active Lobby" },
  { floor: 2, title: "Company Overview", status: "Interactive Interior" },
  { floor: 3, title: "Technology Lab", status: "Interactive Interior" },
  { floor: 4, title: "Digital Services Studio", status: "Interactive Interior" },
  { floor: 5, title: "Main 3D Portfolio Office", status: "Integrated 3D Office (/office)" },
  { floor: 6, title: "Project Gallery", status: "Interactive Interior" },
  { floor: 7, title: "Experience Center", status: "Interactive Interior" },
  { floor: 8, title: "AI Innovation Lab", status: "Concept Showcase" },
  { floor: 9, title: "Executive Conference Center", status: "Interactive Interior" },
  { floor: 10, title: "CEO Penthouse", status: "Interactive Interior" },
];
