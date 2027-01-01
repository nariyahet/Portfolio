/**
 * Smart Office Directory definitions & live location detector for Floor 05 (6,989.9 sq ft).
 * Coordinates and room bounds match OFFICE_LOCAL_ROOM_BOUNDS and HQEngine.walkToFloor5Zone.
 */

export const FLOOR5_DIRECTORY_ITEMS = [
  {
    id: "reception",
    num: "01",
    zoneId: "reception",
    label: "Lobby Reception",
    subtitle: "Front Desk & Concierge",
    wing: "Lobby",
    actionType: "walk",
  },
  {
    id: "entrance",
    num: "02",
    zoneId: "entrance",
    label: "Waiting Lounge",
    subtitle: "Main Glass Entrance Atrium",
    wing: "Center Hall",
    actionType: "walk",
  },
  {
    id: "cabin-r1",
    num: "03",
    zoneId: "cabin-r1",
    label: "Strategy Cabin R1",
    subtitle: "Private Glass Office · About Me",
    wing: "Glass Cabin",
    actionType: "walk",
  },
  {
    id: "workstations",
    num: "04",
    zoneId: "workstations",
    label: "Workstations Bay",
    subtitle: "16-Seat Engineering Studio",
    wing: "Center Hall",
    actionType: "walk",
  },
  {
    id: "cabin-l1",
    num: "05",
    zoneId: "about",
    label: "Engineering Cabin L1",
    subtitle: "Private Glass Office · Architecture",
    wing: "Glass Cabin",
    actionType: "walk",
  },
  {
    id: "skills",
    num: "06",
    zoneId: "skills",
    label: "Meeting Room L2",
    subtitle: "Skills & Tech Stack Lab",
    wing: "Glass Cabin",
    actionType: "walk",
  },
  {
    id: "cabin-l3",
    num: "07",
    zoneId: "cabin-l3",
    label: "Design Studio L3",
    subtitle: "Private Glass Office · UI/UX",
    wing: "Glass Cabin",
    actionType: "walk",
  },
  {
    id: "cabin-l4",
    num: "08",
    zoneId: "cabin-l4",
    label: "Operations Lab L4",
    subtitle: "Private Glass Office · Cloud & Systems",
    wing: "Glass Cabin",
    actionType: "walk",
  },
  {
    id: "projects",
    num: "09",
    zoneId: "projects",
    label: "Boardroom R2",
    subtitle: "Executive Project Presentation",
    wing: "Glass Cabin",
    actionType: "walk",
  },
  {
    id: "services",
    num: "10",
    zoneId: "services",
    label: "Collaboration Lounge",
    subtitle: "Executive Sofas & Services Display",
    wing: "Center North",
    actionType: "walk",
  },
  {
    id: "contact",
    num: "11",
    zoneId: "contact",
    label: "CEO Suite R3",
    subtitle: "Boss Office & Executive Meeting",
    wing: "Glass Cabin",
    actionType: "walk",
  },
];

export function detectFloor5DirectoryLocation(vp) {
  if (!vp) {
    return FLOOR5_DIRECTORY_ITEMS[0];
  }
  const x = vp.x;
  const z = vp.z;

  if (z < -0.15) {
    if (x <= -1.45) {
      return FLOOR5_DIRECTORY_ITEMS[0]; // Lobby Reception
    }
    return {
      id: "lobby",
      num: "00",
      zoneId: "lobby",
      label: z < -4.65 && Math.abs(x) < 2.25 ? "Elevator Alcove" : "Floor 05 Lobby",
      subtitle: "Concierge & Glass Portal",
      wing: "Lobby",
    };
  }

  // East wing in world coords (x <= -5.65): R1, R2, R3
  if (x <= -5.65) {
    if (z >= 15.88) return FLOOR5_DIRECTORY_ITEMS[10]; // CEO Suite R3
    if (z >= 6.08) return FLOOR5_DIRECTORY_ITEMS[8]; // Boardroom R2
    return FLOOR5_DIRECTORY_ITEMS[2]; // Strategy Cabin R1
  }

  // West wing in world coords (x >= 5.85): L1, L2, L3, L4
  if (x >= 5.85) {
    if (z >= 20.33) return FLOOR5_DIRECTORY_ITEMS[7]; // Operations Lab L4
    if (z >= 13.48) return FLOOR5_DIRECTORY_ITEMS[6]; // Design Studio L3
    if (z >= 6.08) return FLOOR5_DIRECTORY_ITEMS[5]; // Meeting Room L2
    return FLOOR5_DIRECTORY_ITEMS[4]; // Engineering Cabin L1
  }

  // Central Hall
  if (z >= 21.8) {
    return FLOOR5_DIRECTORY_ITEMS[9]; // Collaboration Lounge
  }
  if (z >= 7.2) {
    return FLOOR5_DIRECTORY_ITEMS[3]; // Workstations Bay
  }
  return FLOOR5_DIRECTORY_ITEMS[1]; // Waiting Lounge
}
