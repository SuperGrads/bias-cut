// The labelled CPU for seat 2 when one person plays: it re-thinks every few frames (a human-ish
// reaction delay), keeps to the range its kit likes, blocks what it sees coming, and punishes
// whiffs it is close enough to reach. Seeded, so a seed always plays the same way.
import { currentMove, currentPhase } from './fighters/fighter.js';
import { liveReach, PHASE_RECOVERY } from './moves/frames.js';

const THINK_EVERY = 7;

export function createCpu(seat, random) {
  let plan = { dir: 0, block: false, attack: null };
  let wait = 0;

  function think(world) {
    const me = world.fighters[seat];
    const foe = world.fighters[1 - seat];
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 1 : -1;
    const moves = me.kit.moves;
    const light = liveReach(me, moves.light);
    const heavy = liveReach(me, moves.heavy);
    const foeMove = currentMove(foe);
    const foePhase = currentPhase(foe);
    const roll = random();
    const next = { dir: 0, block: false, attack: null };

    if (foeMove !== null && foePhase !== PHASE_RECOVERY && dist < liveReach(foe, foeMove) + 50 && roll < 0.62) {
      next.block = true;
      return next;
    }
    if (foeMove !== null && foePhase === PHASE_RECOVERY) {
      if (dist < light) next.attack = 'light';
      else if (dist < heavy) next.attack = 'heavy';
      else if (me.spool >= (moves.special.cost ?? 999) && dist < liveReach(me, moves.special) + (moves.special.dash ?? 0) * moves.special.active) next.attack = 'special';
      else next.dir = toward;
      return next;
    }
    if (foe.state === 'hitstun' && dist < light) {
      next.attack = 'light';
      return next;
    }
    const ideal = me.kit.id === 'sliver' ? heavy * 0.92 : light * 0.8;
    if (dist > ideal + 30) next.dir = toward;
    else if (dist < ideal - 40 && roll < 0.7) next.dir = -toward;
    if (dist < heavy && roll > 0.8) next.attack = 'heavy';
    else if (dist < light && roll > 0.55) next.attack = 'light';
    else if (me.spool >= 50 && roll > 0.93) next.attack = 'special';
    else if (dist < heavy + 40 && roll < 0.12) next.block = true;
    return next;
  }

  return {
    intent(world) {
      wait -= 1;
      if (wait <= 0) {
        plan = think(world);
        wait = THINK_EVERY + Math.floor(random() * 6);
        const once = plan;
        plan = { ...plan, attack: null };
        return once;
      }
      return plan;
    },
  };
}
