import * as THREE from "three";

const DEFAULT_WALK_RADIUS = 0.34;
const CAMPUS_MIN_X = -13.55;
const CAMPUS_MAX_X = 13.55;
const CAMPUS_MIN_Z = -15.55;
const CAMPUS_MAX_Z = 21.5;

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
    // 1. Exterior perimeter glass & rear wall (tall camera bounds keep orbit inside campus)
    this._add(createBox("ext-west", -14.25, -13.75, 0, 3.6, -16.2, 14.2, { isPartitionWall: true }));
    this._add(createBox("ext-east", 13.75, 14.25, 0, 3.6, -16.2, 14.2, { isPartitionWall: true }));
    this._add(createBox("ext-rear", -14.3, 14.3, 0, 3.8, -16.3, -15.75, { isPartitionWall: true }));

    // Front perimeter fence & dynamic entrance gate (z = 14)
    this._add(createBox("fence-left", -14.25, -3.1, 0, 2.2, 13.8, 14.25, { isPartitionWall: true }));
    this._add(createBox("fence-right", 3.1, 14.25, 0, 2.2, 13.8, 14.25, { isPartitionWall: true }));
    this._add(
      createBox("front-gate-door", -3.05, 3.05, 0, 1.85, 13.85, 14.15, {
        blocksWalk: true,
        blocksCamera: false,
        isPartitionWall: false,
        enabled: true,
      }),
    );

    // Guard booth at plaza [-6.1, 12.1]
    this._add(createBox("guard-booth", -7.75, -4.45, 0, 2.6, 10.75, 13.45));

    // 2. Interior glass partitions
    // Courtyard front divider (z = 9.6, doorway open x in [-3.85, 3.85])
    this._add(createBox("glass-front-left", -13.15, -3.85, 0.16, 2.4, 9.45, 9.75, { isPartitionWall: true }));
    this._add(createBox("glass-front-right", 3.85, 13.15, 0.16, 2.4, 9.45, 9.75, { isPartitionWall: true }));

    // Central corridor wing dividers (x = ±3.4, z in [-6.9, 5.3])
    this._add(createBox("glass-corridor-west", -3.52, -3.28, 0.16, 2.35, -6.95, 5.35, { isPartitionWall: true }));
    this._add(createBox("glass-corridor-east", 3.28, 3.52, 0.16, 2.35, -6.95, 5.35, { isPartitionWall: true }));

    // Rear wing dividers (z = -9.8) & CEO cabin glass (z = -10.2, x = ±7.2)
    this._add(createBox("glass-rear-west", -13.7, -3.35, 0.16, 2.35, -9.95, -9.65, { isPartitionWall: true }));
    this._add(createBox("glass-rear-east", 3.35, 13.7, 0.16, 2.35, -9.95, -9.65, { isPartitionWall: true }));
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

    // 3. Reception desk, chair & front waiting lounge
    this._add(createBox("reception-desk", -2.2, 2.2, 0.16, 1.35, 4.65, 6.12));
    this._add(createBox("reception-chair", -0.05, 0.75, 0.16, 1.35, 3.7, 4.45, { blocksCamera: false }));
    this._add(createBox("front-lounge", 6.05, 10.35, 0.16, 1.15, 6.15, 8.95, { blocksCamera: false }));

    // 4. About Me freestanding board & West Skills wing desks/board
    this._add(createBox("about-board", -8.35, -6.45, 0.16, 2.35, 5.9, 6.95));

    const workstationCoords = [
      [-9.8, 2.2],
      [-6.2, 2.2],
      [-9.8, -2.5],
      [-6.2, -2.5],
      [-9.8, -6.5],
      [-6.2, -6.5],
    ];
    workstationCoords.forEach(([wx, wz], idx) => {
      this._add(
        createBox(`workstation-${idx}`, wx - 1.24, wx + 1.24, 0.16, 1.45, wz - 0.98, wz + 0.98, {
          blocksCamera: false,
        }),
      );
    });
    this._add(createBox("skills-board", -12.6, -11.6, 0.16, 2.35, -3.85, -1.15));

    // 5. East Projects wing kiosks
    const kioskCoords = [
      [6.3, 2.2],
      [10.2, 2.2],
      [6.3, -1.5],
      [10.2, -1.5],
      [6.3, -5.2],
      [10.2, -5.2],
    ];
    kioskCoords.forEach(([kx, kz], idx) => {
      this._add(
        createBox(`kiosk-${idx}`, kx - 1.12, kx + 1.12, 0.16, 2.05, kz - 0.52, kz + 0.52, {
          blocksCamera: idx === 0 || idx === 2 || idx === 4,
        }),
      );
    });

    // 6. Services & Experience lounge & board
    this._add(createBox("services-lounge", 7.35, 11.75, 0.16, 1.25, -9.25, -6.55, { blocksCamera: false }));
    this._add(createBox("services-board", 11.75, 12.6, 0.16, 2.35, -9.2, -6.4));

    // 7. Executive / CEO suite desk, visitor chairs, bookshelves & lounge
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

    // 8. Stationary NPCs & large floor planters (walk-only small circular approximations)
    this._add(createBox("npc-waiting-lobby", -3.15, -2.55, 0.16, 1.85, 7.35, 7.95, { blocksCamera: false }));
    this._add(createBox("npc-collab-west", -8.25, -7.65, 0.16, 1.85, -5.85, -5.25, { blocksCamera: false }));

    const plants = [
      [-3.1, 8.6],
      [3.1, 8.6],
      [-2.7, 5.2],
      [2.9, 3.8],
      [-12.6, 4.5],
      [-12.6, -8.5],
      [12.6, 4.5],
      [12.6, -8.5],
      [-6.2, -14.8],
      [6.2, -14.8],
    ];
    plants.forEach(([px, pz], idx) => {
      this._add(
        createBox(`plant-${idx}`, px - 0.34, px + 0.34, 0.16, 1.5, pz - 0.34, pz + 0.34, {
          blocksCamera: false,
        }),
      );
    });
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

