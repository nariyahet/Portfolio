/**
 * Safe, throttled browser-refresh persistence for player floor, room/zone,
 * validated position (x, y, z), facing yaw, and camera framing across /office and HQ.
 */

const HQ_STORAGE_KEY = "hetnariya_hq_player_state_v1";
const OFFICE_STORAGE_KEY = "hetnariya_office_player_state_v1";
const STATE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_FRESH_HQ_SPAWN = {
  floor: 5,
  zone: "lobby_arrival",
  x: 0.0,
  y: 0.1,
  z: -5.45,
  rotY: 0,
  viewMode: "upper_landing",
  camera: null,
};

function readStorage(key) {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (
      typeof parsed.updatedAt === "number" &&
      Date.now() - parsed.updatedAt > STATE_MAX_AGE_MS
    ) {
      window.localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStorage(key, payload) {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({
        ...payload,
        updatedAt: Date.now(),
      }),
    );
    return true;
  } catch {
    return false;
  }
}

function isFiniteNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

export function saveHQPlayerState(state) {
  if (!state || !isFiniteNum(state.x) || !isFiniteNum(state.z)) return false;
  const floor = Number.isInteger(state.floor) && state.floor >= 1 && state.floor <= 10
    ? state.floor
    : 1;
  return writeStorage(HQ_STORAGE_KEY, {
    floor,
    zone: typeof state.zone === "string" ? state.zone : "",
    x: Number(state.x.toFixed(3)),
    y: Number((isFiniteNum(state.y) ? state.y : floor === 5 ? 0.1 : 0.08).toFixed(3)),
    z: Number(state.z.toFixed(3)),
    rotY: Number((isFiniteNum(state.rotY) ? state.rotY : Math.PI).toFixed(4)),
    viewMode: typeof state.viewMode === "string" ? state.viewMode : "follow",
    camera: state.camera
      ? {
          theta: Number((isFiniteNum(state.camera.theta) ? state.camera.theta : 0).toFixed(4)),
          phi: Number((isFiniteNum(state.camera.phi) ? state.camera.phi : 1.24).toFixed(4)),
          radius: Number((isFiniteNum(state.camera.radius) ? state.camera.radius : 4.2).toFixed(3)),
        }
      : null,
  });
}

export function loadHQPlayerState() {
  const data = readStorage(HQ_STORAGE_KEY);
  if (!data || !isFiniteNum(data.x) || !isFiniteNum(data.z)) return null;
  if (!Number.isInteger(data.floor) || data.floor < 1 || data.floor > 10) return null;
  return data;
}

export function saveOfficePlayerState(state) {
  if (!state || !isFiniteNum(state.x) || !isFiniteNum(state.z)) return false;
  return writeStorage(OFFICE_STORAGE_KEY, {
    zoneIndex: Number.isInteger(state.zoneIndex) ? state.zoneIndex : 0,
    mode: state.mode === "free" ? "free" : "scroll",
    x: Number(state.x.toFixed(3)),
    y: Number((isFiniteNum(state.y) ? state.y : 0.16).toFixed(3)),
    z: Number(state.z.toFixed(3)),
    rotY: Number((isFiniteNum(state.rotY) ? state.rotY : Math.PI).toFixed(4)),
    camera: state.camera
      ? {
          azimuth: Number((isFiniteNum(state.camera.azimuth) ? state.camera.azimuth : 0).toFixed(4)),
          pitch: Number((isFiniteNum(state.camera.pitch) ? state.camera.pitch : 0.34).toFixed(4)),
          distance: Number((isFiniteNum(state.camera.distance) ? state.camera.distance : 4.2).toFixed(3)),
        }
      : null,
  });
}

export function loadOfficePlayerState() {
  const data = readStorage(OFFICE_STORAGE_KEY);
  if (!data || !isFiniteNum(data.x) || !isFiniteNum(data.z)) return null;
  return data;
}
