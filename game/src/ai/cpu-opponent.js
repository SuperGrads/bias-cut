// The labelled CPU for seat 2 when one person plays. It reasons from each fighter's own frame
// data, so it can wear either coat: it keeps the distance its reach wants, guards when it sees a
// cut coming, punishes whiffs and blocked heavies, follows up on a stagger, throws a tailor who
// sits on their guard, jumps low cuts and meets jumpers in the air. What the other tailor is doing
// reaches it a few frames late, as it would a person. Seeded, so repeatable.
import { currentMove, hurtSpan, isFree } from '../fighters/fighter.js';
import { arcHeight, isAirborne } from '../fighters/jump.js';
import { liveReach, moveTotal } from '../moves/frames.js';
import { STAGE } from '../tuning.js';

/**
 * reaction: frames before a new cut is noticed. guard: chance to block a cut it saw coming.
 * punish: chance to take an opening. read: chance to cut into a slow startup instead of blocking.
 * think: frames between changes of plan.
 */
export const CPU_SKILL = { reaction: 15, guard: 0.62, punish: 0.7, read: 0.25, think: 9 };

const NORMALS = ['light', 'heavy'];
const ALL_MOVES = ['light', 'heavy', 'special'];
const HABITS = ['light', 'heavy', 'special', 'throw', 'air'];

/** How far in front of a fighter a move can touch, counting the ground its dash covers. */
function travelReach(fighter, move) {
  return liveReach(fighter, move) + (move.dash ?? 0) * move.active;
}

/** Pixels from `from` to the nearest edge of what can be cut on `to`, an outstretched arm included. */
function gapTo(from, to) {
  const [lo, hi] = hurtSpan(to);
  return to.x >= from.x ? lo - from.x : from.x - hi;
}

/** Pixels to the other tailor's body itself: what a grab has to cover. */
function bodyGap(from, to) {
  return Math.abs(to.x - from.x) - to.kit.halfWidth;
}

/** Whether `me` can meet a jumper with `move`: where their arc will be when the cut comes out. */
function meetsJumper(me, foe, move, tick) {
  const at = tick + move.startup + 1;
  if (at >= foe.kit.jump.air) return false;
  const height = arcHeight(foe, at);
  if (move.height < height - 6 || move.height > height + foe.kit.height + 6) return false;
  const x = foe.x + foe.drift * (move.startup + 1);
  return Math.abs(x - me.x) - foe.kit.halfWidth <= liveReach(me, move) - 6;
}

function affordable(fighter, move) {
  return move.cost === undefined || fighter.spool >= move.cost;
}

/** Pick one of [weight, value] pairs by weight. */
function weighted(random, options) {
  const total = options.reduce((sum, o) => sum + o[0], 0);
  let roll = random() * total;
  for (const [weight, value] of options) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return options[options.length - 1][1];
}

export function createCpu(seat, random, skill = CPU_SKILL) {
  const memory = [];
  let clock = 0;
  let wait = 0;
  let stance = { dir: 0, block: false };
  let seenCut = -100;
  let answer = null;
  let wasBlocking = false;
  let wasStaggered = false;
  let followUp = null;
  // How guarded the other tailor has been lately: it grows when cuts are blocked, and the CPU
  // then holds back the slow ones, so turtling and countering stops paying.
  let wary = 0;
  let foeGuarding = 0;
  let foeWas = 'idle';
  let brace = 0;
  let quiet = 0;
  // The other tailor's last few cuts: lean on one and the CPU starts guarding ahead of it.
  const recent = [];
  let foeCutFrame = Infinity;
  // The other tailor's flight, seen as late as everything else, and whether this jump is answered.
  const flight = [];
  let jumpAnswered = false;

  /** The move the other tailor keeps repeating, or null while they mix it up. */
  function habitOf(foe) {
    if (recent.length < 4) return null;
    for (const id of HABITS) if (recent.filter((r) => r === id).length >= recent.length - 1) return foe.kit.moves[id];
    return null;
  }

  function learn(foe) {
    const cutting = foe.state === 'attack';
    if (cutting && (foeWas !== 'attack' || foe.moveFrame < foeCutFrame)) {
      recent.push(foe.move);
      if (recent.length > 5) recent.shift();
    }
    foeCutFrame = cutting ? foe.moveFrame : Infinity;
    if (foe.state !== foeWas) {
      if (foe.state === 'blockstun') {
        wary = Math.min(4, wary + 1);
        // A blocked cut invites a counter: keep the guard up as the arm comes home.
        if (random() < skill.guard + wary * 0.1) brace = skill.reaction + 16;
      } else if (foe.state === 'hitstun') wary = Math.max(0, wary - 0.6);
    }
    foeWas = foe.state;
    foeGuarding = foe.state === 'block' ? foeGuarding + 1 : 0;
    // A guard that never cuts back is no threat: after a quiet spell, go back to pressing it.
    quiet = cutting ? 0 : quiet + 1;
    wary *= quiet > 360 ? 0.99 : 0.999;
  }

  function forget() {
    memory.length = 0;
    wait = 0;
    seenCut = -100;
    answer = null;
    followUp = null;
    foeGuarding = 0;
    foeWas = 'idle';
    brace = 0;
    quiet = 0;
    foeCutFrame = Infinity;
    flight.length = 0;
    jumpAnswered = false;
    // What it has learned of the other tailor's habits carries into the next round.
  }

  /** The cut the other tailor was starting `reaction` frames ago, projected to now. */
  function perceive(foe, frozen) {
    if (!frozen) {
      clock += 1;
      memory.push(foe.state === 'attack' ? { id: foe.move, frame: foe.moveFrame } : null);
      if (memory.length > skill.reaction + 1) memory.shift();
    }
    if (memory.length <= skill.reaction || memory[0] === null) return null;
    const { id, frame } = memory[0];
    const move = foe.kit.moves[id];
    const now = frame + skill.reaction;
    if (now >= moveTotal(move)) return null;
    return { move, frame: now, started: clock - now };
  }

  /** Which tick of their jump the other tailor was on `reaction` frames ago, projected to now. */
  function watchFlight(foe, frozen) {
    if (!frozen) {
      flight.push(foe.airTick);
      if (flight.length > skill.reaction + 1) flight.shift();
    }
    if (!isAirborne(foe)) jumpAnswered = false;
    if (flight.length <= skill.reaction || flight[0] < 0) return -1;
    const now = flight[0] + skill.reaction;
    return now < foe.kit.jump.air ? now : -1;
  }

  /** The hardest hit among my moves that reaches and comes out within `frames`. */
  function bestPunish(me, foe, gap, frames, ids = ALL_MOVES) {
    let best = null;
    for (const id of ids) {
      const move = me.kit.moves[id];
      const far = move.grab ? bodyGap(me, foe) : gap;
      if (!affordable(me, move) || move.startup >= frames || far > travelReach(me, move) - 8) continue;
      if (best === null || move.damage > me.kit.moves[best].damage) best = id;
    }
    return best;
  }

  /** A new plan for the neutral game: walk in, back off, guard, wait or cut. */
  function plan(me, foe) {
    const toward = foe.x >= me.x ? 1 : -1;
    const gap = gapTo(me, foe);
    const myBest = Math.max(...NORMALS.map((id) => travelReach(me, me.kit.moves[id])));
    const foeBest = Math.max(...NORMALS.map((id) => travelReach(foe, foe.kit.moves[id])));
    const threatened = gapTo(foe, me) <= foeBest + 24;
    const outranges = myBest > foeBest + 20;
    const cornered = toward > 0 ? me.x <= STAGE.left + 40 : me.x >= STAGE.right - 40;
    // Up close a slow cut invites a jab, so lean on the quick one there.
    const crowded = gapTo(foe, me) <= travelReach(foe, foe.kit.moves.light) + 30;
    const taste = crowded ? { light: 0.75, heavy: 0.16, special: 0.12 } : { light: 0.45, heavy: 0.38, special: 0.35 };
    const braced = foeGuarding > skill.reaction;
    const habit = habitOf(foe);
    const options = [];
    for (const id of ALL_MOVES) {
      const move = me.kit.moves[id];
      if (!affordable(me, move) || gap > travelReach(me, move) - 14) continue;
      const slow = id !== 'light';
      // A special thrown into a cut that keeps coming is only a gift of a read.
      const rushed = id === 'special' && habit !== null && !habit.grab ? 5 : 1;
      const caution = slow ? 1 / (1 + wary * wary * skill.punish) / (braced ? 3 : 1) / rushed : 1;
      options.push([taste[id] * caution, { attack: id }]);
    }
    const inRange = gap <= myBest - 14;
    if (!inRange) options.push([outranges ? 0.7 : 1.1, { dir: toward }]);
    else if (!outranges) options.push([0.25, { dir: toward }]);
    if (threatened) options.push([0.4, { block: true }]);
    // A guard is an invitation to throw; walk in if it is just out of arm's length.
    if (!isAirborne(foe)) {
      const arm = me.kit.moves.throw.reach - 6;
      const open = foe.state === 'block' || foe.state === 'idle';
      if (open && bodyGap(me, foe) <= arm) options.push([0.06 + (braced ? skill.punish * 2.2 : 0) + wary * 0.25, { attack: 'throw' }]);
      else if (braced && bodyGap(me, foe) <= arm + 90) options.push([skill.punish * 1.2, { dir: toward }]);
      // Now and then, over the top.
      const span = Math.abs(foe.x - me.x);
      if (span > 130 && span < 270) options.push([0.1 + wary * 0.05, { attack: 'jump', dir: toward }]);
    }
    if (habit !== null && habit.grab && bodyGap(foe, me) <= habit.reach + 30) {
      // A cut beats a throw, and a jump clears it.
      options.push([skill.guard * 3, { attack: 'light' }], [skill.guard, { attack: 'jump', dir: -toward }]);
    } else if (habit !== null && !habit.grab && gapTo(foe, me) <= travelReach(foe, habit) + 20) {
      if (habit.startup > 7 || habit.air) {
        options.push([skill.guard * 4, { block: true }]);
        // A slow cut that keeps coming can be pressed straight through under steam armour.
        if (me.kit.moves.heavy.armor && gapTo(me, foe) <= travelReach(me, me.kit.moves.heavy) - 14) {
          options.push([skill.guard * 1.5, { attack: 'heavy' }]);
        }
      }
      // A flurry of quick cuts is no reason to hide: armour eats one and answers. Not into a
      // guard, though, where the same press would only be countered.
      else if (me.kit.moves.heavy.armor && wary < 1 && foe.state !== 'block' && gap <= travelReach(me, me.kit.moves.heavy) - 14) {
        options.push([skill.read * 3, { attack: 'heavy' }]);
      }
    }
    if (outranges && threatened && !cornered) options.push([0.8, { dir: -toward }]);
    if (!outranges && threatened && !cornered) options.push([0.12, { dir: -toward }]);
    options.push([0.14 + wary * 0.12, {}]);
    // Ahead against a guarded opponent, make them come and take the lead back.
    const lead = me.hp / me.kit.garment - foe.hp / foe.kit.garment;
    if (wary > 1.5 && lead > 0.02) options.push([wary * 0.9, { block: threatened }]);
    return weighted(random, options);
  }

  function decide(world) {
    const me = world.fighters[seat];
    const foe = world.fighters[1 - seat];
    const toward = foe.x >= me.x ? 1 : -1;
    const cut = perceive(foe, world.hitstop > 0);
    const flying = watchFlight(foe, world.hitstop > 0);
    learn(foe);
    const intent = { dir: 0, block: false, attack: null };

    // Up in the air: bring the air cut down once it will meet them.
    if (me.state === 'jump') {
      const air = me.kit.moves.air;
      const lead = Math.abs(me.drift) * air.startup;
      const low = arcHeight(me, me.airTick + air.startup + 1) + air.height <= foe.y + foe.kit.height;
      if (!me.airCutUsed && me.airTick > me.kit.jump.air * 0.3 && low && gapTo(me, foe) <= liveReach(me, air) + lead - 14) intent.attack = 'light';
      return intent;
    }

    // A cut it has just blocked is felt at once: answer it if the recovery leaves room.
    const blocking = me.state === 'blockstun';
    if (blocking && !wasBlocking) {
      const felt = currentMove(foe);
      followUp = null;
      if (felt !== null && random() < skill.punish) {
        const room = moveTotal(felt) - foe.moveFrame - me.stun;
        followUp = bestPunish(me, foe, gapTo(me, foe) + Math.abs(me.push), room);
      }
    }
    wasBlocking = blocking;
    const staggered = foe.state === 'hitstun';
    if (staggered && !wasStaggered && random() < skill.punish) followUp = bestPunish(me, foe, gapTo(me, foe) + Math.abs(foe.push), foe.stun + 3);
    wasStaggered = staggered;

    if (followUp !== null) {
      if (blocking && me.stun > 5) return { ...intent, block: true };
      if (isFree(me) || blocking || me.state === 'attack') {
        intent.attack = followUp;
        followUp = null;
        return intent;
      }
    }

    // A tailor in the air: cut them out of it, or keep the guard up under them.
    if (flying >= 0 && !jumpAnswered && isFree(me)) {
      let best = null;
      for (const id of NORMALS) {
        const move = me.kit.moves[id];
        if (meetsJumper(me, foe, move, flying) && (best === null || move.damage > me.kit.moves[best].damage)) best = id;
      }
      if (best !== null) {
        jumpAnswered = true;
        if (random() < skill.punish) return { ...intent, attack: best };
        brace = skill.reaction;
      } else if (Math.abs(foe.x - me.x) < 200 && random() < skill.guard * 0.25) brace = skill.reaction;
    }

    if (cut !== null) {
      const { move, frame } = cut;
      if (frame >= move.startup + move.active) {
        // Recovery: step in or strike while the arm is still out.
        const opening = bestPunish(me, foe, gapTo(me, foe), moveTotal(move) - frame);
        if (Math.abs(cut.started - seenCut) > 2) {
          seenCut = cut.started;
          answer = random() < skill.punish ? 'punish' : null;
        }
        if (answer !== null && isFree(me)) {
          if (opening !== null) return { ...intent, attack: opening };
          return { ...intent, dir: toward };
        }
      } else if (gapTo(foe, me) <= travelReach(foe, move) + 20) {
        if (Math.abs(cut.started - seenCut) > 2) {
          seenCut = cut.started;
          const quick = bestPunish(me, foe, gapTo(me, foe), move.startup - frame);
          const hop = move.height <= me.kit.jump.height - 30 && move.startup - frame > me.kit.jump.crouch + 3;
          if (quick !== null && random() < skill.read) answer = quick;
          else if (hop && random() < skill.read) answer = 'jump';
          // No guard stops a throw: seen in time, it is jumped.
          else if (move.grab) answer = 'jump';
          else answer = random() < skill.guard ? 'guard' : null;
        }
        if (answer === 'guard') return { ...intent, block: true };
        if (answer !== null && answer !== 'punish' && isFree(me)) {
          const id = answer;
          answer = null;
          return { ...intent, attack: id, dir: id === 'jump' ? toward : 0 };
        }
      }
    }

    if (brace > 0) {
      brace -= 1;
      // Guarding within arm's length invites a throw: now and then, cut instead.
      const crowded = bodyGap(foe, me) <= foe.kit.moves.throw.reach + 8 && !isAirborne(foe);
      if (crowded && foe.state !== 'attack' && isFree(me) && random() < skill.read * 0.3) {
        brace = 0;
        return { ...intent, attack: 'light' };
      }
      if (isFree(me)) return { ...intent, block: true };
    }

    wait -= 1;
    if (wait <= 0) {
      stance = plan(me, foe);
      wait = skill.think + Math.floor(random() * skill.think);
      if (stance.attack) {
        const { attack, dir = 0 } = stance;
        stance = {};
        return { ...intent, attack, dir };
      }
    }
    return { ...intent, dir: stance.dir ?? 0, block: stance.block ?? false };
  }

  return {
    intent(world) {
      if (world.match.phase !== 'fight') {
        forget();
        return { dir: 0, block: false, attack: null };
      }
      return decide(world);
    },
  };
}
