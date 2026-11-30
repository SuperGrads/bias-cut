// Turns a fighter's state and frame into pose numbers the art reads: how far the cutting arm is out
// (windup below 0, full reach at 1), lean, recoil, the walk swing and the KO fall. Recovery holds
// the arm out for a while before it comes home, so a whiff visibly hangs in the air.
import { currentMove, currentPhase } from '../fighters/fighter.js';
import { PHASE_ACTIVE, PHASE_RECOVERY, PHASE_STARTUP } from '../moves/frames.js';

export function computePose(f) {
  const pose = { ext: 0, lean: 0, recoil: 0, swing: Math.sin(f.walkPhase * 0.09), fall: 0, move: null, phase: null, t: 0, block: false, win: false, stun: false, air: f.airTick >= 0, crouch: 0 };
  if (f.state === 'idle' || f.state === 'block') pose.swing = 0;
  const move = currentMove(f);
  if (f.state === 'attack' && move !== null) {
    const phase = currentPhase(f);
    pose.move = f.move;
    pose.phase = phase;
    if (phase === PHASE_STARTUP) {
      pose.t = f.moveFrame / move.startup;
      pose.ext = -0.35 * pose.t;
      pose.lean = -0.06 * pose.t;
    } else if (phase === PHASE_ACTIVE) {
      pose.t = (f.moveFrame - move.startup) / move.active;
      pose.ext = 1;
      pose.lean = 0.16;
    } else if (phase === PHASE_RECOVERY) {
      pose.t = (f.moveFrame - move.startup - move.active) / move.recovery;
      const hold = 0.45;
      pose.ext = pose.t < hold ? 1 : 1 - (pose.t - hold) / (1 - hold);
      pose.lean = 0.16 * pose.ext;
    }
  } else if (f.state === 'prejump') {
    pose.crouch = 22;
    pose.lean = 0.08;
  } else if (f.state === 'jump') {
    pose.lean = 0.1;
  } else if (f.state === 'block' || f.state === 'blockstun') {
    pose.block = true;
    pose.lean = -0.05;
    pose.recoil = f.state === 'blockstun' ? 6 : 0;
  } else if (f.state === 'hitstun') {
    pose.stun = true;
    pose.lean = -0.22;
    pose.recoil = 10;
    // Thrown, or struck out of the air: the whole body tips back.
    if (f.throwGuard > 0) pose.fall = 0.42;
    else if (pose.air) pose.fall = 0.28;
  } else if (f.state === 'ko') {
    pose.fall = Math.min(1, f.stateFrame / 26);
    pose.stun = true;
  } else if (f.state === 'win') {
    pose.win = true;
  }
  return pose;
}
