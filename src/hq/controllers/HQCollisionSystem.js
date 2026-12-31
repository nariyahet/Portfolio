import {
  OFFICE_AUTO_DOOR_SPECS,
  computeSlidingDoorLeafColliders,
} from "../../office/config/officeLayoutColliders";

const OFFICE_OFFSET_Z = 9.78;

/**
 * Lightweight 2D XZ circle-vs-AABB collision solver and 3D ray-vs-AABB camera
 * obstruction solver supporting shared exterior/cabin bounds, active floor layers
 * ("floor1", "upperLanding", "upperFloor"), and interlocked doors.
 */
export class HQCollisionSystem {
  constructor(bounds) {
    this.bounds = bounds;
    this.floor5Bounds = {
      minX: -11.8,
      maxX: 11.9,
      minZ: -6.6,
      maxZ: 27.18,
      radius: 0.25,
    };
    this.staticBoxes = [];
    this.doorBoxes = [];
    this.floor5DoorBoxes = [];
    this.floor5AutoDoorBoxes = [];
    this.elevatorDoorBoxes = [];
    this.cameraBoxes = [];
    this.doorCameraBoxes = [];
    this.floor5DoorCameraBoxes = [];
    this.elevatorDoorCameraBoxes = [];
    this.doorsPassable = false;
    this.floor5DoorsPassable = false;
    this.elevatorDoorsPassable = false;
    this.activeFloor = 1;
  }

  addBox(minX, maxX, minZ, maxZ, tag = "wall", layer = "shared", seatId = null) {
    this.staticBoxes.push({
      minX,
      maxX,
      minZ,
      maxZ,
      tag,
      layer,
      seatId,
      enabled: true,
    });
  }

  setActiveSeatCollider(activeSeatId = null) {
    for (let i = 0; i < this.staticBoxes.length; i += 1) {
      const box = this.staticBoxes[i];
      if (!box.seatId) continue;
      box.enabled = !activeSeatId || box.seatId !== activeSeatId;
    }
  }

  resolveNpcWalk(nextX, nextZ, _curX, _curZ, radius = 0.34) {
    return this.resolve(nextX, nextZ, radius);
  }

  addCameraBox(minX, maxX, minY, maxY, minZ, maxZ, tag = "wall", layer = "shared") {
    this.cameraBoxes.push({ minX, maxX, minY, maxY, minZ, maxZ, tag, layer });
  }

  clearLayer(layerName) {
    this.staticBoxes = this.staticBoxes.filter((box) => box.layer !== layerName);
    this.cameraBoxes = this.cameraBoxes.filter((box) => box.layer !== layerName);
    if (layerName === "floor5Office") {
      this.floor5AutoDoorBoxes = [];
    }
  }

  addDoorBox(minX, maxX, minZ, maxZ) {
    this.doorBoxes.push({ minX, maxX, minZ, maxZ });
  }

  addDoorCameraBox(minX, maxX, minY, maxY, minZ, maxZ) {
    this.doorCameraBoxes.push({ minX, maxX, minY, maxY, minZ, maxZ });
  }

  addFloor5DoorBox(minX, maxX, minZ, maxZ) {
    this.floor5DoorBoxes.push({ minX, maxX, minZ, maxZ });
  }

  addFloor5AutoDoorBox(id, minX, maxX, minZ, maxZ, parentId = null) {
    this.floor5AutoDoorBoxes.push({
      id,
      parentId: parentId || id,
      minX,
      maxX,
      minZ,
      maxZ,
      enabled: true,
    });
  }

  setFloor5AutoDoorsState(doorStates = []) {
    for (let i = 0; i < doorStates.length; i += 1) {
      const door = doorStates[i];
      const spec = OFFICE_AUTO_DOOR_SPECS.find((s) => s.id === door.id) || door;
      const openAmt =
        typeof door.openAmount === "number"
          ? door.openAmount
          : door.passable
            ? 1
            : 0;
      const leaves = computeSlidingDoorLeafColliders(spec, openAmt);
      for (let l = 0; l < leaves.length; l += 1) {
        const lf = leaves[l];
        const box = this.floor5AutoDoorBoxes.find((b) => b.id === lf.id);
        if (!box) continue;
        const x1 = -lf.minX;
        const x2 = -lf.maxX;
        const z1 = OFFICE_OFFSET_Z - lf.minZ;
        const z2 = OFFICE_OFFSET_Z - lf.maxZ;
        box.minX = Math.min(x1, x2);
        box.maxX = Math.max(x1, x2);
        box.minZ = Math.min(z1, z2);
        box.maxZ = Math.max(z1, z2);
        box.enabled = lf.enabled;
      }
    }
  }

  addFloor5DoorCameraBox(minX, maxX, minY, maxY, minZ, maxZ) {
    this.floor5DoorCameraBoxes.push({ minX, maxX, minY, maxY, minZ, maxZ });
  }

  addElevatorDoorBox(minX, maxX, minZ, maxZ, layer = "shared") {
    this.elevatorDoorBoxes.push({ minX, maxX, minZ, maxZ, layer });
  }

  addElevatorDoorCameraBox(minX, maxX, minY, maxY, minZ, maxZ, layer = "shared") {
    this.elevatorDoorCameraBoxes.push({ minX, maxX, minY, maxY, minZ, maxZ, layer });
  }

  setDoorsPassable(passable) {
    this.doorsPassable = Boolean(passable);
  }

  setFloor5DoorsPassable(passable) {
    this.floor5DoorsPassable = Boolean(passable);
  }

  setElevatorDoorsPassable(passable) {
    this.elevatorDoorsPassable = Boolean(passable);
  }

  setActiveFloor(floorNumber) {
    this.activeFloor = floorNumber;
  }

  isLayerActive(layer) {
    return (
      layer === "shared" ||
      (layer === "floor1" && this.activeFloor === 1) ||
      (layer === "elevatorUpper" && this.activeFloor > 1) ||
      (layer === "upperLanding" && this.activeFloor === 5) ||
      (layer === "floor5Office" && this.activeFloor === 5) ||
      (layer === "upperFloor" && this.activeFloor > 1 && this.activeFloor !== 5)
    );
  }

  resolve(targetX, targetZ, radius = this.bounds.radius) {
    const activeBounds = this.activeFloor === 5 ? this.floor5Bounds : this.bounds;
    const effectiveRadius =
      this.activeFloor === 5 && radius === this.bounds.radius
        ? this.floor5Bounds.radius
        : radius;
    let x = Math.max(
      activeBounds.minX + effectiveRadius,
      Math.min(activeBounds.maxX - effectiveRadius, targetX),
    );
    let z = Math.max(
      activeBounds.minZ + effectiveRadius,
      Math.min(activeBounds.maxZ - effectiveRadius, targetZ),
    );

    const activeBoxes = [];
    for (let i = 0; i < this.staticBoxes.length; i++) {
      const box = this.staticBoxes[i];
      if (box.enabled !== false && this.isLayerActive(box.layer)) {
        activeBoxes.push(box);
      }
    }

    if (!this.doorsPassable && this.activeFloor === 1) {
      activeBoxes.push(...this.doorBoxes);
    }
    if (!this.floor5DoorsPassable && this.activeFloor === 5) {
      activeBoxes.push(...this.floor5DoorBoxes);
    }
    if (this.activeFloor === 5 && this.floor5AutoDoorBoxes.length > 0) {
      for (let i = 0; i < this.floor5AutoDoorBoxes.length; i += 1) {
        const doorBox = this.floor5AutoDoorBoxes[i];
        if (doorBox.enabled) activeBoxes.push(doorBox);
      }
    }
    if (!this.elevatorDoorsPassable) {
      for (let i = 0; i < this.elevatorDoorBoxes.length; i++) {
        const box = this.elevatorDoorBoxes[i];
        if (this.isLayerActive(box.layer)) {
          activeBoxes.push(box);
        }
      }
    }

    // Two solver passes prevent corner jitter when sliding between adjacent colliders
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < activeBoxes.length; i++) {
        const box = activeBoxes[i];
        const closestX = Math.max(box.minX, Math.min(x, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < effectiveRadius * effectiveRadius) {
          if (distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const push = effectiveRadius - dist;
            x += (dx / dist) * push;
            z += (dz / dist) * push;
          } else {
            // Center fell inside box: push out along nearest edge
            const leftPen = x - box.minX;
            const rightPen = box.maxX - x;
            const topPen = z - box.minZ;
            const botPen = box.maxZ - z;
            const minPen = Math.min(leftPen, rightPen, topPen, botPen);
            if (minPen === leftPen) x = box.minX - effectiveRadius;
            else if (minPen === rightPen) x = box.maxX + effectiveRadius;
            else if (minPen === topPen) z = box.minZ - effectiveRadius;
            else z = box.maxZ + effectiveRadius;
          }
        }
      }
    }

    return { x, z };
  }

  /**
   * Intersects a ray segment from target -> desiredCam against an AABB expanded by pad.
   * Returns normalized t in [0, 1] or > 1 if no hit. Zero allocations.
   */
  intersectSegmentAABB(ox, oy, oz, dx, dy, dz, box, pad, rayLen) {
    const invX = Math.abs(dx) > 1e-6 ? 1 / dx : null;
    const invY = Math.abs(dy) > 1e-6 ? 1 / dy : null;
    const invZ = Math.abs(dz) > 1e-6 ? 1 / dz : null;

    let tMin = 0;
    let tMax = 1;

    const minX = box.minX - pad;
    const maxX = box.maxX + pad;
    if (invX === null) {
      if (ox < minX || ox > maxX) return 2;
    } else {
      let t1 = (minX - ox) * invX;
      let t2 = (maxX - ox) * invX;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return 2;
    }

    const minY = box.minY - pad;
    const maxY = box.maxY + pad;
    if (invY === null) {
      if (oy < minY || oy > maxY) return 2;
    } else {
      let t1 = (minY - oy) * invY;
      let t2 = (maxY - oy) * invY;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return 2;
    }

    const minZ = box.minZ - pad;
    const maxZ = box.maxZ + pad;
    if (invZ === null) {
      if (oz < minZ || oz > maxZ) return 2;
    } else {
      let t1 = (minZ - oz) * invZ;
      let t2 = (maxZ - oz) * invZ;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return 2;
    }

    if (tMin > 0.0001) {
      return tMin;
    }

    // Ray origin is within padded margin: test against unpadded core so standing near a wall still blocks penetration
    if (pad > 0.05) {
      const coreHit = this.intersectSegmentAABB(ox, oy, oz, dx, dy, dz, box, 0.03, rayLen);
      if (coreHit <= 1) {
        const padT = pad / Math.max(rayLen, 0.001);
        return Math.max(0.02, coreHit - padT);
      }
    }

    return 2;
  }

  /**
   * Resolves a sphere-swept camera ray from look target toward desired camera position
   * so the camera pulls forward smoothly without clipping through walls, ceilings, or desks.
   */
  resolveCameraRay(
    targetX,
    targetY,
    targetZ,
    camX,
    camY,
    camZ,
    outPos,
    padding = 0.34,
    minDist = 0.85,
    keepInsideLobby = false,
  ) {
    const dx = camX - targetX;
    const dy = camY - targetY;
    const dz = camZ - targetZ;
    const rayLen = Math.hypot(dx, dy, dz);

    if (rayLen < 0.001) {
      outPos.set(camX, camY, camZ);
      return 0;
    }

    let bestT = 1;

    for (let i = 0; i < this.cameraBoxes.length; i++) {
      const box = this.cameraBoxes[i];
      if (!this.isLayerActive(box.layer)) continue;
      const t = this.intersectSegmentAABB(targetX, targetY, targetZ, dx, dy, dz, box, padding, rayLen);
      if (t < bestT) bestT = t;
    }

    if ((!this.doorsPassable || keepInsideLobby) && this.activeFloor === 1) {
      for (let i = 0; i < this.doorCameraBoxes.length; i++) {
        const t = this.intersectSegmentAABB(
          targetX,
          targetY,
          targetZ,
          dx,
          dy,
          dz,
          this.doorCameraBoxes[i],
          padding,
          rayLen,
        );
        if (t < bestT) bestT = t;
      }
    }

    if (!this.floor5DoorsPassable && this.activeFloor === 5) {
      for (let i = 0; i < this.floor5DoorCameraBoxes.length; i++) {
        const t = this.intersectSegmentAABB(
          targetX,
          targetY,
          targetZ,
          dx,
          dy,
          dz,
          this.floor5DoorCameraBoxes[i],
          padding,
          rayLen,
        );
        if (t < bestT) bestT = t;
      }
    }

    if (!this.elevatorDoorsPassable) {
      for (let i = 0; i < this.elevatorDoorCameraBoxes.length; i++) {
        const box = this.elevatorDoorCameraBoxes[i];
        if (!this.isLayerActive(box.layer)) continue;
        const t = this.intersectSegmentAABB(
          targetX,
          targetY,
          targetZ,
          dx,
          dy,
          dz,
          box,
          padding,
          rayLen,
        );
        if (t < bestT) bestT = t;
      }
    }

    const clampedDist = Math.max(Math.min(minDist, rayLen), rayLen * bestT);
    const scale = clampedDist / rayLen;
    outPos.set(
      targetX + dx * scale,
      Math.max(0.65, targetY + dy * scale),
      targetZ + dz * scale,
    );
    return clampedDist;
  }
}
