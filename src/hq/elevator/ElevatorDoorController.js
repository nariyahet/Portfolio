/**
 * Controls smooth dual sliding brushed-Titanium elevator door panels
 * and interlocks collision passability strictly while doors are open.
 */
export class ElevatorDoorController {
  constructor({ leftDoor, rightDoor, collisionSystem }) {
    this.leftDoor = leftDoor;
    this.rightDoor = rightDoor;
    this.collisionSystem = collisionSystem;

    this.baseLeftX = leftDoor.position.x;
    this.baseRightX = rightDoor.position.x;
    this.openAmount = 0;
    this.targetOpen = 0;
    this.slideDistance = 1.18;
  }

  setTargetOpen(open) {
    this.targetOpen = open ? 1 : 0;
  }

  snapClosed() {
    this.openAmount = 0;
    this.targetOpen = 0;
    this.leftDoor.position.x = this.baseLeftX;
    this.rightDoor.position.x = this.baseRightX;
    this.collisionSystem?.setElevatorDoorsPassable(false);
  }

  update(dt, reducedMotion) {
    const step = reducedMotion ? 1 : Math.min(1, dt * 4.4);
    this.openAmount += (this.targetOpen - this.openAmount) * step;

    if (Math.abs(this.targetOpen - this.openAmount) < 0.005) {
      this.openAmount = this.targetOpen;
    }

    this.leftDoor.position.x = this.baseLeftX - this.openAmount * this.slideDistance;
    this.rightDoor.position.x = this.baseRightX + this.openAmount * this.slideDistance;

    // Doors are strictly solid whenever openAmount <= 0.85
    this.collisionSystem?.setElevatorDoorsPassable(this.openAmount > 0.85);
    return this.openAmount;
  }

  isNearlyOpen() {
    return this.openAmount >= 0.88;
  }

  isFullyOpen() {
    return this.openAmount >= 0.96;
  }

  isFullyClosed() {
    return this.openAmount <= 0.03;
  }
}
