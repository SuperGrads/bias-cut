// What the screen reads off a cut: its reach in tape units (the numbers on the table's measuring
// tape), the extra ground a lunging cut covers, and how many ticks one fighter is free before the
// other. Pure arithmetic on the same frame data the fight is resolved with.
import { liveReach, moveTotal } from './frames.js';

/** Pixels per number printed on the tape. */
export const TAPE_UNIT = 10;

export function toTape(pixels) {
  return Math.round(pixels / TAPE_UNIT);
}

/** The reach this fighter's cut has now, in tape units, after every hem. */
export function tapeReach(fighter, move) {
  return toTape(liveReach(fighter, move));
}

/** The reach the cut had at the start of the round, in tape units. */
export function fullTapeReach(move) {
  return toTape(move.reach);
}

/** Tape units a dashing cut travels on top of its reach; 0 for a planted one. */
export function tapeRun(move) {
  return toTape((move.dash ?? 0) * move.active);
}

/**
 * Ticks the defender is free before the attacker, counted while both are still tied up (a block or
 * a stagger). Positive means the blocker can answer; zero or less means the attacker moves first.
 */
export function ticksFreeFirst(attacker, defender) {
  const move = attacker.move === null ? null : attacker.kit.moves[attacker.move];
  if (move === null) return 0;
  return moveTotal(move) - attacker.moveFrame - defender.stun;
}
