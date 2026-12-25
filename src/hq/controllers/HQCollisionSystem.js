/**
 * Lightweight 2D XZ circle-vs-AABB collision solver for ground-level exterior
 * and entrance vestibule navigation with smooth wall sliding.
 */
export class HQCollisionSystem {
  constructor(bounds) {
    this.bounds = bounds;
    this.staticBoxes = [];
    this.doorBoxes = [];
    this.doorsPassable = false;
  }

  addBox(minX, maxX, minZ, maxZ, tag = "wall") {
    this.staticBoxes.push({ minX, maxX, minZ, maxZ, tag });
  }

  addDoorBox(minX, maxX, minZ, maxZ) {
    this.doorBoxes.push({ minX, maxX, minZ, maxZ });
  }

  setDoorsPassable(passable) {
    this.doorsPassable = Boolean(passable);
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

    const activeBoxes = this.doorsPassable
      ? this.staticBoxes
      : [...this.staticBoxes, ...this.doorBoxes];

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
