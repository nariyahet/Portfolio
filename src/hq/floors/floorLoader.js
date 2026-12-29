/**
 * Lazy-loads the reusable Unified Corporate Lobby builder for Floors 02–04 and 06–10
 * so all eight upper lobby floors share one cached architecture while Floor 01
 * (Grand Reception) and Floor 05 (Main Portfolio Office) remain completely independent.
 */
const UNIFIED_LOBBY_FLOORS = new Set([2, 3, 4, 6, 7, 8, 9, 10]);

export async function loadAndBuildFloor(floorNumber, scene, matCtx, quality, collisionSystem) {
  if (floorNumber === 5) {
    const { buildFloor5OfficePreview } = await import("./builders/buildFloor5OfficePreview");
    return buildFloor5OfficePreview(scene, matCtx, quality, collisionSystem);
  }
  if (!UNIFIED_LOBBY_FLOORS.has(floorNumber)) {
    return null;
  }
  const { buildUnifiedOfficeLobby } = await import("./builders/buildUnifiedOfficeLobby");
  return buildUnifiedOfficeLobby(floorNumber, scene, matCtx, quality, collisionSystem);
}
