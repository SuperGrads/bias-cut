// Leaving the table: a few ticks of crouch, then a fixed arc whose direction is chosen at take-off.
// Height is measured in pixels above the floor. A jumper cannot block; they get one cut on the
// way, and landing out of that cut leaves them in its recovery, open to a read.
import { PHASE_RECOVERY, movePhase } from '../moves/frames.js';

export function isAirborne(fighter) {
  return fighter.airTick >= 0;
}

/** Height `tick` ticks into this fighter's arc, in pixels. */
export function arcHeight(fighter, tick) {
  const { air, height } = fighter.kit.jump;
  const t = Math.min(1, Math.max(0, tick / air));
  return Math.round(4 * height * t * (1 - t));
}

/** Back on the floor with nothing carried over. */
export function ground(fighter) {
  fighter.airTick = -1;
  fighter.y = 0;
  fighter.drift = 0;
}

/** The crouch before take-off; `dir` is the screen direction held. */
export function crouch(fighter, dir) {
  fighter.drift = dir * fighter.kit.jump.speed;
}

export function takeOff(fighter) {
  fighter.airTick = 0;
  fighter.y = 0;
}

/**
 * One tick of flight. Returns true on the tick the feet touch down. A cut still out when they do
 * drops straight into its recovery.
 */
export function fly(fighter, clampX) {
  fighter.airTick += 1;
  fighter.x = clampX(fighter.x + fighter.drift);
  fighter.y = arcHeight(fighter, fighter.airTick);
  if (fighter.airTick < fighter.kit.jump.air) return false;
  ground(fighter);
  const move = fighter.move === null ? null : fighter.kit.moves[fighter.move];
  if (move !== null && move.air && movePhase(move, fighter.moveFrame) !== PHASE_RECOVERY) {
    fighter.moveFrame = move.startup + move.active;
  }
  return true;
}
