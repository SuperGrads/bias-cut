// Stand-ins for a human in VS CPU (Node 22+): the player takes SLIVER against the game's own CPU
// in BOLT's seat. Spamming habits should lose more than they win, and a better player should win
// more, so the CPU is neither a wall nor a pushover. BOLT-side habits are checked the same way.
//
//   node tools/proxies.mjs [matches] [first-seed]
import { runBench } from './balance.mjs';
import { createCpu, CPU_SKILL } from '../game/src/ai/cpu-opponent.js';
import { createRandom } from '../game/src/random.js';
import { liveReach } from '../game/src/moves/frames.js';

export const SHARP = { reaction: 11, guard: 0.82, punish: 0.9, read: 0.35, think: 7 };
export const SLOPPY = { reaction: 22, guard: 0.4, punish: 0.45, read: 0.12, think: 13 };

const IDLE = { dir: 0, block: false, attack: null };

/** A one-note player: act(me, foe, gap, tick, random) returns the parts of an intent. */
function habit(act) {
  return (seat, random) => {
    let tick = 0;
    return {
      intent(world) {
        tick += 1;
        const me = world.fighters[seat];
        const foe = world.fighters[1 - seat];
        const toward = foe.x >= me.x ? 1 : -1;
        return { ...IDLE, ...act(me, foe, Math.abs(foe.x - me.x), toward, tick, random) };
      },
    };
  };
}

const spam = (id) => habit((me, foe, dist, toward, tick) => {
  const reach = liveReach(me, me.kit.moves[id]);
  if (dist > reach) return { dir: toward };
  return tick % 6 === 0 ? { attack: id } : {};
});

export const HABITS = {
  'spam light': spam('light'),
  'spam heavy': spam('heavy'),
  'spam special': habit((me, foe, dist, toward, tick) => {
    if (me.spool < me.kit.moves.special.cost) return dist > liveReach(me, me.kit.moves.light) ? { dir: toward } : tick % 6 === 0 ? { attack: 'light' } : {};
    return tick % 6 === 0 ? { attack: 'special' } : {};
  }),
  'spam throw': habit((me, foe, dist, toward, tick) => {
    const near = dist - foe.kit.halfWidth <= me.kit.moves.throw.reach - 6;
    if (!near) return { dir: toward };
    return tick % 6 === 0 ? { attack: 'throw' } : {};
  }),
  'spam jump-in': habit((me, foe, dist, toward, tick) => {
    if (me.state === 'jump') return me.airTick === Math.round(me.kit.jump.air * 0.45) ? { attack: 'light' } : {};
    if (dist > 260) return { dir: toward };
    return tick % 8 === 0 ? { attack: 'jump', dir: toward } : { dir: toward };
  }),
  'guard, jab and throw': habit((me, foe, dist, toward, tick, random) => {
    if (me.state === 'blockstun') return me.stun <= 4 ? { attack: 'light' } : { block: true };
    // A person's eyes: a cut is guarded only once it has been out for a while.
    if (foe.state === 'attack' && foe.moveFrame >= 12) return { block: true };
    if (dist - foe.kit.halfWidth <= me.kit.moves.throw.reach - 6) return tick % 10 === 0 ? { attack: random() < 0.5 ? 'throw' : 'light' } : {};
    return { dir: toward };
  }),
  'turtle, then jab': habit((me, foe, dist, toward, tick) => {
    if (me.state === 'blockstun') return me.stun <= 4 ? { attack: 'light' } : { block: true };
    return foe.state === 'attack' || tick % 50 < 35 ? { block: true } : { dir: toward };
  }),
  'back off and poke': habit((me, foe, dist, toward, tick) => {
    const reach = liveReach(me, me.kit.moves.heavy);
    if (dist < reach * 0.75) return { dir: -toward };
    if (dist > reach + 20) return { dir: toward };
    return tick % 20 === 0 ? { attack: 'heavy' } : {};
  }),
  'random buttons': habit((me, foe, dist, toward, tick, random) => {
    if (tick % 8 !== 0) return random() < 0.5 ? { dir: toward } : {};
    const roll = random();
    return { attack: roll < 0.4 ? 'light' : roll < 0.7 ? 'heavy' : roll < 0.85 ? 'special' : null, block: roll >= 0.85 };
  }),
};

/** Win share (percent) of `player` sitting in `seat` against the game's CPU in the other. */
export function playerShare(matches, firstSeed, seat, player) {
  const pair = (seed) => {
    const seats = [];
    seats[seat] = player(seat, createRandom(seed));
    seats[1 - seat] = createCpu(1 - seat, createRandom(seed + 100003), CPU_SKILL);
    return seats;
  };
  const r = runBench(matches, firstSeed, pair);
  return (100 * r.wins[seat]) / Math.max(1, r.wins[0] + r.wins[1]);
}

if (process.argv[1]?.endsWith('proxies.mjs')) {
  const matches = Number(process.argv[2] ?? 400);
  const firstSeed = Number(process.argv[3] ?? 1);
  const players = {
    ...HABITS,
    'sloppy CPU as player': (seat, random) => createCpu(seat, random, SLOPPY),
    'equal CPU as player': (seat, random) => createCpu(seat, random, CPU_SKILL),
    'sharp CPU as player': (seat, random) => createCpu(seat, random, SHARP),
  };
  console.log(`player win share against the game's CPU, ${matches} matches each from seed ${firstSeed}`);
  console.log('player                  as SLIVER   as BOLT');
  for (const [name, player] of Object.entries(players)) {
    const row = [0, 1].map((seat) => `${playerShare(matches, firstSeed, seat, player).toFixed(1)}%`.padStart(9));
    console.log(`${name.padEnd(22)} ${row.join(' ')}`);
  }
}
