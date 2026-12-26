/**
 * Lightweight 2D XZ circle-vs-AABB collision solver supporting shared exterior/cabin
 * bounds, active floor layers ("floor1", "floor5Landing", "upperFloor"), and interlocked doors.
 */
export class HQCollisionSystem {
  constructor(bounds) {
    this.bounds = bounds;
    this.staticBoxes = [];
    this.doorBoxes = [];
    this.elevatorDoorBoxes = [];
    this.doorsPassable = false;
    this.elevatorDoorsPassable = false;
    this.activeFloor = 1;
  }

  addBox(minX, maxX, minZ, maxZ, tag = "wall", layer = "shared") {
    this.staticBoxes.push({ minX, maxX, minZ, maxZ, tag, layer });
  }

  clearLayer(layerName) {
    this.staticBoxes = this.staticBoxes.filter((box) => box.layer !== layerName);
  }

  addDoorBox(minX, maxX, minZ, maxZ) {
    this.doorBoxes.push({ minX, maxX, minZ, maxZ });
  }

  addElevatorDoorBox(minX, maxX, minZ, maxZ) {
    this.elevatorDoorBoxes.push({ minX, maxX, minZ, maxZ });
  }

  setDoorsPassable(passable) {
    this.doorsPassable = Boolean(passable);
  }

  setElevatorDoorsPassable(passable) {
    this.elevatorDoorsPassable = Boolean(passable);
  }

  setActiveFloor(floorNumber) {
    this.activeFloor = floorNumber;
  }

  resolve(targetX, targetZ, radius = this.bounds.radius) {
    let x = Math.max(
      this.bounds.minX + radius,
      Math.min(this.bounds.maxX - radius, targetX),
    );
    let z = Math.max(
      this.bounds.minZ + radius,
      Math.min(this.bounds.maxZ - radius, targetZ),
    );

    const activeBoxes = [];
    for (let i = 0; i < this.staticBoxes.length; i++) {
      const box = this.staticBoxes[i];
      if (
        box.layer === "shared" ||
        (box.layer === "floor1" && this.activeFloor === 1) ||
        (box.layer === "upperLanding" && this.activeFloor === 5) ||
        (box.layer === "upperFloor" && this.activeFloor > 1 && this.activeFloor !== 5)
      ) {
        activeBoxes.push(box);
      }
    }

    if (!this.doorsPassable) {
      activeBoxes.push(...this.doorBoxes);
    }
    if (!this.elevatorDoorsPassable) {
      activeBoxes.push(...this.elevatorDoorBoxes);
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

        if (distSq < radius * radius) {
          if (distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            x += (dx / dist) * push;
            z += (dz / dist) * push;
          } else {
            // Center fell inside box: push out along nearest edge
            const leftPen = x - box.minX;
            const rightPen = box.maxX - x;
            const topPen = z - box.minZ;
            const botPen = box.maxZ - z;
            const minPen = Math.min(leftPen, rightPen, topPen, botPen);
            if (minPen === leftPen) x = box.minX - radius;
            else if (minPen === rightPen) x = box.maxX + radius;
            else if (minPen === topPen) z = box.minZ - radius;
            else z = box.maxZ + radius;
          }
        }
      }
    }

    return { x, z };
  }
}
