/**
 * Lazy-loads individual Phase 4 floor builders on demand so all 8 new floor
 * interiors are code-split and never mounted simultaneously in WebGL memory.
 */
export async function loadAndBuildFloor(floorNumber, scene, matCtx, quality, collisionSystem) {
  switch (floorNumber) {
    case 2: {
      const { buildFloor2Company } = await import("./builders/buildFloor2Company");
      return buildFloor2Company(scene, matCtx, quality, collisionSystem);
    }
    case 3: {
      const { buildFloor3TechLab } = await import("./builders/buildFloor3TechLab");
      return buildFloor3TechLab(scene, matCtx, quality, collisionSystem);
    }
    case 4: {
      const { buildFloor4Services } = await import("./builders/buildFloor4Services");
      return buildFloor4Services(scene, matCtx, quality, collisionSystem);
    }
    case 6: {
      const { buildFloor6Projects } = await import("./builders/buildFloor6Projects");
      return buildFloor6Projects(scene, matCtx, quality, collisionSystem);
    }
    case 7: {
      const { buildFloor7Experience } = await import("./builders/buildFloor7Experience");
      return buildFloor7Experience(scene, matCtx, quality, collisionSystem);
    }
    case 8: {
      const { buildFloor8AILab } = await import("./builders/buildFloor8AILab");
      return buildFloor8AILab(scene, matCtx, quality, collisionSystem);
    }
    case 9: {
      const { buildFloor9Conference } = await import("./builders/buildFloor9Conference");
      return buildFloor9Conference(scene, matCtx, quality, collisionSystem);
    }
    case 10: {
      const { buildFloor10Penthouse } = await import("./builders/buildFloor10Penthouse");
      return buildFloor10Penthouse(scene, matCtx, quality, collisionSystem);
    }
    default:
      return null;
  }
}
