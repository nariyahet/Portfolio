import * as THREE from "three";

const DEFAULT_WALK_RADIUS = 0.34;
const CAMPUS_MIN_X = -13.55;
const CAMPUS_MAX_X = 13.55;
const CAMPUS_MIN_Z = -15.55;
const CAMPUS_MAX_Z = 13.8;

function createBox(id, minX, maxX, minY, maxY, minZ, maxZ, options = {}) {
  return {
    id,
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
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
    this.colliderMap = new Map();

    // Reusable scratch vectors to guarantee zero allocations per frame
    this._rayDir = new THREE.Vector3();

    this._buildColliders();
  }

  _add(box) {
    this.colliders.push(box);
    this.colliderMap.set(box.id, box);
    if (box.blocksWalk) this.walkColliders.push(box);
    if (box.blocksCamera) this.cameraOccluders.push(box);
    if (box.isPartitionWall) this.partitionWalls.push(box);
  }

  _buildColliders() {
    // 1. Complete Indoor Perimeter Glazing, North Entrance Wall & Coffered Roof (keeps orbit inside suite)
    this._add(createBox("ext-west", -14.25, -13.75, 0, 4.15, -16.2, 14.4, { isPartitionWall: true }));
    this._add(createBox("ext-east", 13.75, 14.25, 0, 4.15, -16.2, 14.4, { isPartitionWall: true }));
    this._add(createBox("ext-rear", -14.3, 14.3, 0, 4.15, -16.3, -15.75, { isPartitionWall: true }));
    this._add(createBox("ext-north", -14.3, 14.3, 0, 4.15, 13.85, 14.45, { isPartitionWall: true }));
    this._add(
      createBox("office-ceiling", -14.3, 14.3, 3.84, 4.3, -16.3, 14.45, {
        blocksWalk: false,
        blocksCamera: true,
        isPartitionWall: false,
      }),
    );

    // 2. Interior glass partitions (Warm Corporate Architecture)
    // Courtyard front dividers (W1 north encloses -13.6..-8.4; right encloses 3.85..13.15)
    this._add(createBox("glass-front-left", -13.6, -8.4, 0.16, 2.4, 9.45, 9.75, { isPartitionWall: true }));
    this._add(createBox("glass-front-right", 3.85, 13.15, 0.16, 2.4, 9.45, 9.75, { isPartitionWall: true }));

    // East wing corridor divider framing Executive Boardroom (x = +3.4, z in [-6.95, 5.35])
    this._add(createBox("glass-corridor-east", 3.28, 3.52, 0.16, 2.35, -6.95, 5.35, { isPartitionWall: true }));

    // West Perimeter Private Offices & Glass Meeting Rooms (W1..W4, x in [-13.6, -8.4], doorways 2m wide)
    this._add(createBox("west-room-div-w1w2", -13.6, -8.4, 0.16, 2.35, 4.9, 5.1, { isPartitionWall: true }));
    this._add(createBox("west-room-div-w2w3", -13.6, -8.4, 0.16, 2.35, -0.9, -0.7, { isPartitionWall: true }));
    this._add(createBox("west-room-div-w3w4", -13.6, -8.4, 0.16, 2.35, -5.3, -5.1, { isPartitionWall: true }));
    this._add(createBox("west-room-div-w4rear", -13.6, -8.4, 0.16, 2.35, -9.7, -9.5, { isPartitionWall: true }));

    [
      [8.2, 9.45], // W1 north front leg
      [5.0, 6.2], // W1 south front leg (door [6.2..8.2])
      [2.9, 4.65], // W2 north front leg
      [-0.85, 0.9], // W2 south front leg (door [0.9..2.9])
      [-2.3, -1.15], // W3 north front leg
      [-5.25, -4.1], // W3 south front leg (door [-4.1..-2.3])
      [-6.7, -5.55], // W4 north front leg
      [-9.65, -8.5], // W4 south front leg (door [-8.5..-6.7])
    ].forEach(([z0, z1], idx) => {
      this._add(createBox(`west-room-front-${idx}`, -8.52, -8.28, 0.16, 2.35, z0, z1, { isPartitionWall: true }));
    });

    // Rear wing dividers with 3.65m doorways into Pantry (W) & Soft Reading Lounge (E)
    this._add(createBox("glass-rear-west-a", -13.7, -10.9, 0.16, 2.35, -9.95, -9.65, { isPartitionWall: true }));
    this._add(createBox("glass-rear-west-b", -7.25, -3.35, 0.16, 2.35, -9.95, -9.65, { isPartitionWall: true }));
    this._add(createBox("glass-rear-east-a", 3.35, 7.25, 0.16, 2.35, -9.95, -9.65, { isPartitionWall: true }));
    this._add(createBox("glass-rear-east-b", 10.9, 13.7, 0.16, 2.35, -9.95, -9.65, { isPartitionWall: true }));
    this._add(createBox("glass-ceo-front-left", -7.28, -2.05, 0.16, 2.45, -10.35, -10.05, { isPartitionWall: true }));
    this._add(createBox("glass-ceo-front-right", 2.05, 7.28, 0.16, 2.45, -10.35, -10.05, { isPartitionWall: true }));
    this._add(
      createBox("ceo-doorway-lintel", -2.18, 2.18, 2.02, 2.5, -10.35, -10.05, {
        blocksWalk: false,
        blocksCamera: true,
        isPartitionWall: false,
      }),
    );
    this._add(createBox("glass-ceo-side-left", -7.35, -7.05, 0.16, 2.45, -15.8, -10.1, { isPartitionWall: true }));
    this._add(createBox("glass-ceo-side-right", 7.05, 7.35, 0.16, 2.45, -15.8, -10.1, { isPartitionWall: true }));

    // 3. Front waiting lounge (Cream sofa + Olive armchairs, open center promenade clear)
    this._add(createBox("front-lounge", 5.5, 10.9, 0.16, 1.15, 6.45, 8.95, { blocksCamera: false }));

    // 4. About Me showcase, Collaboration Oak Table, Two Central Workstation Islands & West Rooms Furniture
    this._add(createBox("about-board", -7.55, -5.75, 0.16, 2.35, 5.45, 6.55));
    this._add(createBox("collab-table", -4.1, -1.9, 0.16, 1.25, 5.35, 7.05, { blocksCamera: false }));
    this._add(createBox("ws-island-1", -4.95, -2.25, 0.16, 1.45, -0.45, 3.25, { blocksCamera: false }));
    this._add(createBox("ws-island-2", -4.95, -2.25, 0.16, 1.45, -6.45, -2.75, { blocksCamera: false }));
    this._add(createBox("skills-board", -7.85, -6.75, 0.16, 2.35, -2.75, -0.45));

    // Furniture inside West Perimeter Glass Rooms (W1..W4)
    this._add(createBox("room-w1-desk", -12.0, -10.6, 0.16, 1.35, 6.2, 8.2, { blocksCamera: false }));
    this._add(createBox("room-w1-cred", -13.55, -12.9, 0.16, 1.15, 6.0, 8.4, { blocksCamera: false }));
    this._add(createBox("room-w2-table", -11.65, -10.35, 0.16, 1.25, 0.5, 3.3, { blocksCamera: false }));
    this._add(createBox("room-w3-table", -11.8, -10.2, 0.16, 1.25, -4.0, -2.4, { blocksCamera: false }));
    this._add(createBox("room-w3-cred", -13.55, -12.9, 0.16, 1.15, -4.15, -2.25, { blocksCamera: false }));
    this._add(createBox("room-w4-desk", -12.0, -10.6, 0.16, 1.35, -8.6, -6.6, { blocksCamera: false }));
    this._add(createBox("room-w4-cred", -13.55, -12.9, 0.16, 1.15, -8.75, -6.45, { blocksCamera: false }));

    // 5. East Executive Project Presentation Boardroom
    this._add(
      createBox("boardroom-table", 6.42, 10.28, 0.16, 1.25, -4.85, 2.15, {
        blocksCamera: false,
      }),
    );
    this._add(
      createBox("boardroom-credenza", 12.82, 13.7, 0.16, 0.95, -3.55, 0.85, {
        blocksCamera: true,
      }),
    );

    // 6. Services & Experience lounge & board
    this._add(createBox("services-lounge", 7.35, 11.75, 0.16, 1.25, -9.25, -6.55, { blocksCamera: false }));
    this._add(createBox("services-board", 11.75, 12.6, 0.16, 2.35, -9.2, -6.4));

    // 7. Executive / CEO suite + Rear Pantry (W) & Rear Soft Lounge (E)
    this._add(createBox("ceo-desk", -3.65, 0.45, 0.16, 1.35, -14.85, -12.75));
    this._add(
      createBox("ceo-visitor-chairs", -2.8, -0.42, 0.16, 1.05, -12.75, -11.95, {
        blocksCamera: false,
      }),
    );
    this._add(
      createBox("ceo-bookshelf-left", -6.45, -3.55, 0.16, 2.45, -15.7, -14.95, {
        blocksCamera: true,
      }),
    );
    this._add(createBox("ceo-lounge", 2.25, 6.05, 0.16, 1.15, -14.65, -11.95, { blocksCamera: false }));
    this._add(createBox("rear-pantry-counter", -13.65, -12.45, 0.16, 1.25, -15.0, -11.0, { blocksCamera: false }));
    this._add(createBox("rear-pantry-table", -10.95, -8.95, 0.16, 1.25, -13.8, -11.8, { blocksCamera: false }));
    this._add(createBox("rear-soft-lounge", 8.35, 12.45, 0.16, 1.15, -14.95, -12.1, { blocksCamera: false }));

    // 8. Stationary NPCs (walk-only small circular approximations)
    this._add(createBox("npc-waiting-lobby", 2.9, 3.5, 0.16, 1.85, 10.35, 10.95, { blocksCamera: false }));
    this._add(createBox("npc-collab-west", -6.45, -5.85, 0.16, 1.85, -4.4, -3.8, { blocksCamera: false }));
  }

  setGateOpen(isOpen) {
    const gate = this.colliderMap.get("front-gate-door");
    if (gate) gate.enabled = !isOpen;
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

