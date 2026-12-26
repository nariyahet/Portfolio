export const ELEVATOR_STATES = {
  IDLE: "IDLE",
  OPENING: "OPENING",
  BOARDING: "BOARDING",
  SELECTING: "SELECTING",
  CLOSING: "CLOSING",
  MOVING: "MOVING",
  ARRIVING: "ARRIVING",
  EXITING: "EXITING",
};

const ALLOWED_TRANSITIONS = {
  [ELEVATOR_STATES.IDLE]: [ELEVATOR_STATES.OPENING],
  [ELEVATOR_STATES.OPENING]: [
    ELEVATOR_STATES.BOARDING,
    ELEVATOR_STATES.EXITING,
    ELEVATOR_STATES.IDLE,
  ],
  [ELEVATOR_STATES.BOARDING]: [
    ELEVATOR_STATES.SELECTING,
    ELEVATOR_STATES.OPENING,
    ELEVATOR_STATES.EXITING,
    ELEVATOR_STATES.IDLE,
  ],
  [ELEVATOR_STATES.SELECTING]: [
    ELEVATOR_STATES.CLOSING,
    ELEVATOR_STATES.OPENING,
    ELEVATOR_STATES.EXITING,
    ELEVATOR_STATES.IDLE,
  ],
  [ELEVATOR_STATES.CLOSING]: [ELEVATOR_STATES.MOVING, ELEVATOR_STATES.OPENING],
  [ELEVATOR_STATES.MOVING]: [ELEVATOR_STATES.ARRIVING, ELEVATOR_STATES.OPENING],
  [ELEVATOR_STATES.ARRIVING]: [ELEVATOR_STATES.OPENING],
  [ELEVATOR_STATES.EXITING]: [ELEVATOR_STATES.IDLE, ELEVATOR_STATES.SELECTING],
};

/**
 * Finite state machine governing the 10-floor elevator sequence:
 * IDLE -> OPENING -> BOARDING -> SELECTING -> CLOSING -> MOVING -> ARRIVING -> OPENING -> EXITING -> IDLE
 */
export class ElevatorStateMachine {
  constructor() {
    this.state = ELEVATOR_STATES.IDLE;
    this.openingMode = "board"; // "board" | "exit"
    this.stateElapsed = 0;
  }

  canTransition(nextState) {
    const allowed = ALLOWED_TRANSITIONS[this.state];
    return Array.isArray(allowed) && allowed.includes(nextState);
  }

  transition(nextState, openingMode = null) {
    if (!this.canTransition(nextState)) {
      return false;
    }
    this.state = nextState;
    this.stateElapsed = 0;
    if (nextState === ELEVATOR_STATES.OPENING && openingMode) {
      this.openingMode = openingMode;
    }
    return true;
  }

  forceSafeReset() {
    this.state = ELEVATOR_STATES.IDLE;
    this.openingMode = "exit";
    this.stateElapsed = 0;
  }

  tick(dt) {
    this.stateElapsed += dt;
  }

  isBusy() {
    return (
      this.state !== ELEVATOR_STATES.IDLE &&
      this.state !== ELEVATOR_STATES.SELECTING
    );
  }

  isMovingSequence() {
    return (
      this.state === ELEVATOR_STATES.CLOSING ||
      this.state === ELEVATOR_STATES.MOVING ||
      this.state === ELEVATOR_STATES.ARRIVING
    );
  }
}
