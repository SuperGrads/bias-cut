// Balance bench (Node 22+): plays CPU-against-CPU matches with the real rules and reports who
// wins, how rounds end and what each move did, so a tuning change can be measured.
//
//   node tools/balance.mjs [matches] [first-seed]
import { createWorld, stepWorld } from '../game/src/world.js';
import { createCpu } from '../game/src/ai/cpu-opponent.js';
import { createRandom } from '../game/src/random.js';

const MATCH_LIMIT = 60 * 600;

/**
 * Play `matches` matches. `players(seed)` returns the two intent sources (each with
 * intent(world)); the default is the game's own CPU in both seats.
 */
export function runBench(matches, firstSeed, players = cpuPair()) {
  const result = { matches, wins: [0, 0], roundWins: [0, 0], draws: 0, unfinished: 0, rounds: 0, timeouts: 0, frames: 0, hemsTaken: [0, 0], moves: [{}, {}] };
  for (let seed = firstSeed; seed < firstSeed + matches; seed += 1) {
    const world = createWorld();
    const seats = players(seed);
    const lastFrame = [-1, -1];
    let done = false;
    for (let tick = 0; tick < MATCH_LIMIT && !done; tick += 1) {
      const out = stepWorld(world, [seats[0].intent(world), seats[1].intent(world)]);
      if (world.match.phase === 'fight') result.frames += 1;
      world.fighters.forEach((f, i) => {
        if (f.state === 'attack' && f.moveFrame === 0 && lastFrame[i] !== 0) tally(result, i, f.kit.moves[f.move].name).used += 1;
        lastFrame[i] = f.state === 'attack' ? f.moveFrame : -1;
      });
      for (const e of out.contacts) {
        const row = tally(result, e.attacker, e.move);
        row[e.type === 'block' ? 'blocked' : e.type === 'armor' ? 'armored' : 'landed'] += 1;
        row.damage += e.damage;
        if (e.type === 'hem') result.hemsTaken[e.defender] += 1;
      }
      const flow = out.flow;
      if (flow === null) continue;
      if (flow.type === 'roundEnd') {
        result.rounds += 1;
        if (flow.winner >= 0) result.roundWins[flow.winner] += 1;
        else result.draws += 1;
        if (flow.reason !== 'SEAM SPLIT') result.timeouts += 1;
      } else if (flow.type === 'matchEnd') {
        result.wins[flow.winner] += 1;
        done = true;
      }
    }
    if (!done) result.unfinished += 1;
  }
  return result;
}

function tally(result, seat, name) {
  result.moves[seat][name] ??= { used: 0, landed: 0, blocked: 0, armored: 0, damage: 0 };
  return result.moves[seat][name];
}

/** The game's CPU in both seats, each with its own seeded generator; skills are optional. */
export function cpuPair(skillA, skillB) {
  return (seed) => [createCpu(0, createRandom(seed), skillA), createCpu(1, createRandom(seed + 100003), skillB)];
}

const pct = (n, d) => `${((100 * n) / Math.max(1, d)).toFixed(1)}%`;

export function summary(r) {
  const decided = r.wins[0] + r.wins[1];
  return `SLIVER ${r.wins[0]} (${pct(r.wins[0], decided)})  BOLT ${r.wins[1]} (${pct(r.wins[1], decided)})  | rounds ${pct(r.roundWins[0], r.rounds)}/${pct(r.roundWins[1], r.rounds)}, ${(r.frames / Math.max(1, r.rounds) / 60).toFixed(1)} s each, ${r.timeouts} timeouts, ${r.draws} draws, ${r.unfinished} unfinished | hems taken per round ${(r.hemsTaken[0] / r.rounds).toFixed(2)}/${(r.hemsTaken[1] / r.rounds).toFixed(2)}`;
}

export function moveTable(r) {
  const lines = [];
  r.moves.forEach((moves, seat) => {
    for (const [name, m] of Object.entries(moves)) {
      lines.push(`  ${seat === 0 ? 'SLIVER' : 'BOLT  '} ${name.padEnd(12)} used/round ${(m.used / r.rounds).toFixed(1).padStart(5)}  landed ${pct(m.landed, m.used).padStart(6)}  blocked ${pct(m.blocked, m.used).padStart(6)}  armoured ${pct(m.armored, m.used).padStart(5)}  damage/round ${(m.damage / r.rounds).toFixed(0)}`);
    }
  });
  return lines.join('\n');
}

if (process.argv[1]?.endsWith('balance.mjs')) {
  const matches = Number(process.argv[2] ?? 200);
  const firstSeed = Number(process.argv[3] ?? 1);
  const r = runBench(matches, firstSeed);
  console.log(`${matches} matches from seed ${firstSeed}`);
  console.log(summary(r));
  console.log(moveTable(r));
}
