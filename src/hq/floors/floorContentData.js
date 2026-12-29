function buildGenericOfficeFloorConfig(floorNumber) {
  const code = String(floorNumber).padStart(2, "0");
  const floorTitle = `Office Floor ${code}`;
  return {
    floorNumber,
    code,
    title: floorTitle,
    badge: `FLOOR ${code} · OFFICE SPACE`,
    subtitle: "Office Space",
    leftDoor: {
      suiteCode: `SUITE ${code}A`,
      signTitle: `Office ${code}A`,
      signSub: "Office Space · Left Suite",
      id: `fl${floorNumber}-door-left`,
      eyebrow: `${floorTitle.toUpperCase()} · SUITE ${code}A (LEFT OFFICE)`,
      title: `Office ${code}A`,
      badge: "Office Space",
      description: `Private architectural office suite on ${floorTitle}. Interactive portfolio rooms are hosted in Grand Reception (Floor 01) and Main Portfolio Office (Floor 05).`,
      highlights: [
        `Floor Level: ${floorTitle} — Office Space.`,
        "Visit Floor 01 (Grand Reception) or Floor 05 (Main Portfolio Office) to explore active portfolio spaces.",
      ],
      tags: [floorTitle, `Suite ${code}A`, "Office Space"],
      links: [
        { label: "Visit Floor 05 Office (/office) →", to: "/office" },
        { label: "Open 2D Portfolio (/portfolio) →", to: "/portfolio" },
      ],
    },
    rightDoor: {
      suiteCode: `SUITE ${code}B`,
      signTitle: `Office ${code}B`,
      signSub: "Office Space · Right Suite",
      id: `fl${floorNumber}-door-right`,
      eyebrow: `${floorTitle.toUpperCase()} · SUITE ${code}B (RIGHT OFFICE)`,
      title: `Office ${code}B`,
      badge: "Office Space",
      description: `Private architectural office suite opposite Suite ${code}A on ${floorTitle}. Interactive portfolio showcases are located on Floor 01 and Floor 05.`,
      highlights: [
        `Floor Level: ${floorTitle} — Office Space.`,
        "Use the central elevator to travel to Floor 01 (Grand Reception) or Floor 05 (Main Portfolio Office).",
      ],
      tags: [floorTitle, `Suite ${code}B`, "Office Space"],
      links: [
        { label: "Visit Floor 05 Office (/office) →", to: "/office" },
        { label: "Open 2D Portfolio (/portfolio) →", to: "/portfolio" },
      ],
    },
    overviewStation: {
      id: `fl${floorNumber}-overview`,
      eyebrow: `FLOOR ${code} · DIRECTORY`,
      title: `${floorTitle} Directory`,
      badge: "Office Space",
      description: `Central elevator lobby serving Suites ${code}A and ${code}B on ${floorTitle}. Ride the elevator to Floor 01 (Grand Reception) or Floor 05 (Main Portfolio Office) for active portfolio destinations.`,
      highlights: [
        `Suites on this floor: Office ${code}A (Left) and Office ${code}B (Right).`,
        "Floor 01 — Grand Reception | Floor 05 — Main Portfolio Office (/office).",
      ],
      tags: [floorTitle, "Office Space", `Floor ${code}`],
      links: [
        { label: "Visit Floor 05 Office (/office) →", to: "/office" },
        { label: "View 2D Portfolio (/portfolio) →", to: "/portfolio" },
      ],
    },
  };
}

/**
 * Neutral, generic Office Floor configurations for Floors 02–04 and 06–10.
 * Preserves Floor 01 (Grand Reception) and Floor 05 (Main Portfolio Office) untouched.
 */
export const UNIFIED_FLOOR_LOBBIES = {
  2: buildGenericOfficeFloorConfig(2),
  3: buildGenericOfficeFloorConfig(3),
  4: buildGenericOfficeFloorConfig(4),
  6: buildGenericOfficeFloorConfig(6),
  7: buildGenericOfficeFloorConfig(7),
  8: buildGenericOfficeFloorConfig(8),
  9: buildGenericOfficeFloorConfig(9),
  10: buildGenericOfficeFloorConfig(10),
};
