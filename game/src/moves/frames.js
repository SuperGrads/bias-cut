// Frame-data arithmetic for a move: which phase a frame is in, how long the move lasts, and the
// strip of floor it cuts (shortened by every hem the fighter has taken).
import { HEM } from '../tuning.js';

export const PHASE_STARTUP = 'startup';
export const PHASE_ACTIVE = 'active';
export const PHASE_RECOVERY = 'recovery';

export function moveTotal(move) {
  return move.startup + move.active + move.recovery;
}

export function movePhase(move, frame) {
  if (frame < move.startup) return PHASE_STARTUP;
  if (frame < move.startup + move.active) return PHASE_ACTIVE;
  return PHASE_RECOVERY;
}

/** 1 for an unhemmed fighter, less for each sleeve a read has hemmed. */
export function reachScale(fighter) {
  return 1 - HEM.perHem * fighter.hems;
}

/**
 * The reach a move has for this fighter now, in pixels in front of their centre. A hem shortens
 * every cut; a grab is not a cut, so it keeps its length.
 */
export function liveReach(fighter, move) {
  return move.grab ? move.reach : Math.round(move.reach * reachScale(fighter));
}

/** [left, right] world x the move cuts from a fighter standing at x facing `facing`. */
export function cutSpan(fighter, move) {
  const a = fighter.x + fighter.facing * move.near;
  const b = fighter.x + fighter.facing * liveReach(fighter, move);
  return a < b ? [a, b] : [b, a];
}

/**
 * Whether a cut thrown at `move.height` above the attacker's feet crosses the defender's body, so
 * a jump clears a low cut and an air cut can pass over a head.
 */
export function heightsMeet(attacker, defender, move) {
  const strip = attacker.y + move.height;
  return strip >= defender.y - 6 && strip <= defender.y + defender.kit.height + 6;
}

/**
 * Ticks the attacker moves before (+) or after (-) a defender who blocks the move on its first
 * active tick.
 */
export function onBlock(move) {
  return move.blockstun - (move.active - 1 + move.recovery);
}
