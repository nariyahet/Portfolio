import * as THREE from "three";
import {
  EXPANDED_OFFICE_LOCAL_BOUNDS,
  OFFICE_AUTO_DOOR_BOXES,
  OFFICE_INTERIOR_BOXES,
  computeSlidingDoorLeafColliders,
} from "../config/officeLayoutColliders";

const DEFAULT_WALK_RADIUS = 0.25;
const CAMPUS_MIN_X = EXPANDED_OFFICE_LOCAL_BOUNDS.minX;
const CAMPUS_MAX_X = EXPANDED_OFFICE_LOCAL_BOUNDS.maxX;
const CAMPUS_MIN_Z = EXPANDED_OFFICE_LOCAL_BOUNDS.minZ;
const CAMPUS_MAX_Z = EXPANDED_OFFICE_LOCAL_BOUNDS.maxZ;

function createBox(id, minX, maxX, minY, maxY, minZ, maxZ, options = {}) {
  return {
    id,
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    seatId: options.seatId || null,
    blocksWalk: options.blocksWalk ?? true,
    blocksCamera: options.blocksCamera ?? true,
    isPartitionWall: options.isPartitionWall ?? false,
    enabled: options.enabled ?? true,
  };
}

/**
 * Lightweight 2D XZ walk collision + 3D camera ray-occlusion + room-wall separation
 * controller tuned to exact Office interior & exterior geometry.
 */
export class OfficeCollisionSystem {
  constructor() {
    this.colliders = [];
    this.walkColliders = [];
    this.cameraOccluders = [];
    this.partitionWalls = [];
    this.seatColliders = [];
    this.colliderMap = new Map();

    // Reusable scratch vectors to guarantee zero allocations per frame
    this._rayDir = new THREE.Vector3();
    this._npcVec = new THREE.Vector3();

    this._buildColliders();
  }

  _add(box) {
    this.colliders.push(box);
    this.colliderMap.set(box.id, box);
    if (box.blocksWalk) this.walkColliders.push(box);
    if (box.blocksCamera) this.cameraOccluders.push(box);
    if (box.isPartitionWall) this.partitionWalls.push(box);
    if (box.seatId) this.seatColliders.push(box);
  }

  _buildColliders() {
    // Solid vestibule north curtain glass wall & side glazing walls (standalone /office)
    this._add(createBox("ext-north", -6.45, 6.45, 0, 4.18, 12.42, 12.88, { isPartitionWall: true }));
    this._add(createBox("vestibule-wall-w", -6.48, -6.12, 0, 4.18, 9.95, 12.8, { isPartitionWall: true }));
    this._add(createBox("vestibule-wall-e", 6.12, 6.48, 0, 4.18, 9.95, 12.8, { isPartitionWall: true }));
    OFFICE_INTERIOR_BOXES.forEach((box) => {
      this._add(createBox(box.id, box.minX, box.maxX, box.minY, box.maxY, box.minZ, box.maxZ, box));
    });
    OFFICE_AUTO_DOOR_BOXES.forEach((box) => {
      this._add(createBox(box.id, box.minX, box.maxX, box.minY, box.maxY, box.minZ, box.maxZ, box));
    });
  }

  setGateOpen(isOpen) {
    const gate = this.colliderMap.get("front-gate-door");
    if (gate) gate.enabled = !isOpen;
  }

  setActiveSeatCollider(activeSeatId = null) {
    for (let i = 0; i < this.seatColliders.length; i += 1) {
      const box = this.seatColliders[i];
      box.enabled = !activeSeatId || box.seatId !== activeSeatId;
    }
  }

  resolveNpcWalk(nextX, nextZ, _curX, _curZ, radius = 0.34) {
    this._npcVec.set(nextX, 0.16, nextZ);
    this.resolveWalk(this._npcVec, radius, 2);
    return { x: this._npcVec.x, z: this._npcVec.z };
  }

  setAutoDoorsState(doorStates = []) {
    for (let i = 0; i < doorStates.length; i += 1) {
      const door = doorStates[i];
      const leaves = computeSlidingDoorLeafColliders(door, door.openAmount ?? (door.passable ? 1 : 0));
      for (let l = 0; l < leaves.length; l += 1) {
        const lf = leaves[l];
        const box = this.colliderMap.get(lf.id);
        if (!box) continue;
        box.minX = lf.minX;
        box.maxX = lf.maxX;
        box.minZ = lf.minZ;
        box.maxZ = lf.maxZ;
        box.enabled = lf.enabled;
      }
    }
  }

  /**
   * Push a 3D point `(pos.x, pos.z)` out of all active XZ walk colliders.
   */
  resolveWalk(pos, radius = DEFAULT_WALK_RADIUS, iterations = 3) {
    pos.x = Math.max(CAMPUS_MIN_X + radius, Math.min(CAMPUS_MAX_X - radius, pos.x));
    pos.z = Math.max(CAMPUS_MIN_Z + radius, Math.min(CAMPUS_MAX_Z - radius, pos.z));

    for (let iter = 0; iter < iterations; iter += 1) {
      let moved = false;
      for (let i = 0; i < this.walkColliders.length; i += 1) {
        const b = this.walkColliders[i];
        if (!b.enabled) continue;

        const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
        const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq >= radius * radius) continue;

        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          pos.x += (dx / dist) * overlap;
          pos.z += (dz / dist) * overlap;
          moved = true;
        } else {
          // Center fell inside AABB: push along shallowest exit axis
          const penLeft = Math.abs(pos.x - b.minX);
          const penRight = Math.abs(b.maxX - pos.x);
          const penMinZ = Math.abs(pos.z - b.minZ);
          const penMaxZ = Math.abs(b.maxZ - pos.z);
          const minPen = Math.min(penLeft, penRight, penMinZ, penMaxZ);

          if (minPen === penLeft) pos.x = b.minX - radius;
          else if (minPen === penRight) pos.x = b.maxX + radius;
          else if (minPen === penMinZ) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
          moved = true;
        }
      }
      pos.x = Math.max(CAMPUS_MIN_X + radius, Math.min(CAMPUS_MAX_X - radius, pos.x));
      pos.z = Math.max(CAMPUS_MIN_Z + radius, Math.min(CAMPUS_MAX_Z - radius, pos.z));
      if (!moved) break;
    }

    return pos;
  }

  /**
   * 3D ray-slab test from camera focus `target` to `desiredPos`.
   * Clamps `outPos` safely in front of any hit wall, glass frame, desk, or kiosk.
   */
  resolveCameraRay(target, desiredPos, outPos, margin = 0.28) {
    this._rayDir.subVectors(desiredPos, target);
    const totalDist = this._rayDir.length();
    if (totalDist < 0.05) {
      outPos.copy(desiredPos);
      return outPos;
    }

    const ox = target.x;
    const oy = target.y;
    const oz = target.z;
    const dx = this._rayDir.x;
    const dy = this._rayDir.y;
    const dz = this._rayDir.z;

    let minT = 1.0;

    for (let i = 0; i < this.cameraOccluders.length; i += 1) {
      const b = this.cameraOccluders[i];
      if (!b.enabled) continue;

      let t0 = 0.02;
      let t1 = minT;

      // X slab
      if (Math.abs(dx) < 1e-6) {
        if (ox < b.minX || ox > b.maxX) continue;
      } else {
        const inv = 1 / dx;
        let tn = (b.minX - ox) * inv;
        let tf = (b.maxX - ox) * inv;
        if (tn > tf) {
          const tmp = tn;
          tn = tf;
          tf = tmp;
        }
        t0 = Math.max(t0, tn);
        t1 = Math.min(t1, tf);
        if (t0 > t1) continue;
      }

      // Y slab
      if (Math.abs(dy) < 1e-6) {
        if (oy < b.minY || oy > b.maxY) continue;
      } else {
        const inv = 1 / dy;
        let tn = (b.minY - oy) * inv;
        let tf = (b.maxY - oy) * inv;
        if (tn > tf) {
          const tmp = tn;
          tn = tf;
          tf = tmp;
        }
        t0 = Math.max(t0, tn);
        t1 = Math.min(t1, tf);
        if (t0 > t1) continue;
      }

      // Z slab
      if (Math.abs(dz) < 1e-6) {
        if (oz < b.minZ || oz > b.maxZ) continue;
      } else {
        const inv = 1 / dz;
        let tn = (b.minZ - oz) * inv;
        let tf = (b.maxZ - oz) * inv;
        if (tn > tf) {
          const tmp = tn;
          tn = tf;
          tf = tmp;
        }
        t0 = Math.max(t0, tn);
        t1 = Math.min(t1, tf);
        if (t0 > t1) continue;
      }

      if (t0 > 0.02 && t0 < minT) {
        minT = t0;
      }
    }

    if (minT < 1.0) {
      const pulledT = Math.max(0.24, minT - margin / totalDist);
      outPos.set(ox + dx * pulledT, oy + dy * pulledT, oz + dz * pulledT);
    } else {
      outPos.copy(desiredPos);
    }

    if (outPos.y < 0.55) outPos.y = 0.55;
    return outPos;
  }

  /**
   * Returns true if a 2D segment `(ax, az) -> (bx, bz)` crosses any solid partition wall
   * (used to prevent proximity hints from bleeding through glass walls).
   */
  isSeparatedByWall(ax, az, bx, bz) {
    const dx = bx - ax;
    const dz = bz - az;

    for (let i = 0; i < this.partitionWalls.length; i += 1) {
      const w = this.partitionWalls[i];
      if (!w.enabled) continue;

      let t0 = 0.0;
      let t1 = 1.0;

      if (Math.abs(dx) < 1e-6) {
        if (ax < w.minX || ax > w.maxX) continue;
      } else {
        const inv = 1 / dx;
        let tn = (w.minX - ax) * inv;
        let tf = (w.maxX - ax) * inv;
        if (tn > tf) {
          const tmp = tn;
          tn = tf;
          tf = tmp;
        }
        t0 = Math.max(t0, tn);
        t1 = Math.min(t1, tf);
        if (t0 > t1) continue;
      }

      if (Math.abs(dz) < 1e-6) {
        if (az < w.minZ || az > w.maxZ) continue;
      } else {
        const inv = 1 / dz;
        let tn = (w.minZ - az) * inv;
        let tf = (w.maxZ - az) * inv;
        if (tn > tf) {
          const tmp = tn;
          tn = tf;
          tf = tmp;
        }
        t0 = Math.max(t0, tn);
        t1 = Math.min(t1, tf);
        if (t0 > t1) continue;
      }

      if (t0 <= t1 && t1 > 0.01 && t0 < 0.99) {
        return true;
      }
    }
    return false;
  }
}

