// The round flow: a "ROUND n — CUT!" intro, the fight with its clock, a pause on a KO or time-out,
// then the next round or the verdict once someone has two rounds.
import { INTRO_FRAMES, ROUND_END_FRAMES, ROUND_SECONDS, ROUNDS_TO_WIN, START_X } from '../tuning.js';
import { resetFighter, setState } from '../fighters/fighter.js';

export const PHASE_INTRO = 'intro';
export const PHASE_FIGHT = 'fight';
export const PHASE_ROUND_END = 'roundEnd';
export const PHASE_MATCH_END = 'matchEnd';

export function createMatch() {
  return { round: 1, wins: [0, 0], phase: PHASE_INTRO, phaseFrame: 0, clock: ROUND_SECONDS * 60, roundWinner: -1, matchWinner: -1, reason: '' };
}

export function startRound(match, fighters) {
  match.phase = PHASE_INTRO;
  match.phaseFrame = 0;
  match.clock = ROUND_SECONDS * 60;
  match.roundWinner = -1;
  fighters.forEach((f, i) => resetFighter(f, START_X[i]));
}

export function resetMatch(match, fighters) {
  match.round = 1;
  match.wins = [0, 0];
  match.matchWinner = -1;
  startRound(match, fighters);
}

/** Fighters may act only while the round is on. */
export function fightersLive(match) {
  return match.phase === PHASE_FIGHT;
}

function share(f) {
  return f.hp / f.kit.garment;
}

function endRound(match, fighters, reason) {
  const [a, b] = fighters;
  const winner = share(a) === share(b) ? -1 : share(a) > share(b) ? 0 : 1;
  match.roundWinner = winner;
  match.reason = reason;
  if (winner >= 0) {
    match.wins[winner] += 1;
    setState(fighters[winner], 'win');
    if (fighters[1 - winner].state !== 'ko') setState(fighters[1 - winner], 'ko');
  }
  match.phase = PHASE_ROUND_END;
  match.phaseFrame = 0;
  return { type: 'roundEnd', winner, reason };
}

/** One step of the round clock; returns a flow event or null. Clock does not run during hit-stop. */
export function stepMatch(match, fighters, frozen) {
  match.phaseFrame += 1;
  if (match.phase === PHASE_INTRO) {
    if (match.phaseFrame >= INTRO_FRAMES) {
      match.phase = PHASE_FIGHT;
      match.phaseFrame = 0;
      return { type: 'fight' };
    }
    return null;
  }
  if (match.phase === PHASE_FIGHT) {
    if (fighters.some((f) => f.state === 'ko')) {
      if (frozen) return null;
      return endRound(match, fighters, 'SEAM SPLIT');
    }
    if (!frozen) match.clock -= 1;
    if (match.clock <= 0) return endRound(match, fighters, 'TIME — BEST GARMENT');
    return null;
  }
  if (match.phase === PHASE_ROUND_END && match.phaseFrame >= ROUND_END_FRAMES) {
    const champ = match.wins.findIndex((w) => w >= ROUNDS_TO_WIN);
    if (champ >= 0) {
      match.matchWinner = champ;
      match.phase = PHASE_MATCH_END;
      match.phaseFrame = 0;
      return { type: 'matchEnd', winner: champ };
    }
    match.round += 1;
    startRound(match, fighters);
    return { type: 'round', round: match.round };
  }
  return null;
}
