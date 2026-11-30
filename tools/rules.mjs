// Rule checks (Node 22+): stages exact situations on the real world and asserts what must happen,
// then plays thousands of random-button matches looking for a broken state. Exits 1 on a failure.
//
//   node tools/rules.mjs [fuzz-matches]
import { createWorld, restartWorld, stepWorld } from '../game/src/world.js';
import { createRandom } from '../game/src/random.js';
import { STAGE } from '../game/src/tuning.js';

const IDLE = { dir: 0, block: false, attack: null };
const GUARD = { ...IDLE, block: true };
const press = (attack, dir = 0) => ({ ...IDLE, attack, dir });
let failures = 0;
let checks = 0;

function expect(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${ok || detail === '' ? '' : `  (${detail})`}`);
}

/** A round already under way with the fighters at xa and xb. */
function scene(xa, xb) {
  const world = createWorld();
  restartWorld(world);
  world.match.phase = 'fight';
  world.fighters[0].x = xa;
  world.fighters[1].x = xb;
  return world;
}

/** Play `frames` ticks of two scripts; returns every contact. */
function play(world, a, b, frames = 90) {
  const contacts = [];
  for (let i = 0; i < frames; i += 1) contacts.push(...stepWorld(world, [a(i, world), b(i, world)]).contacts);
  return contacts;
}

const at = (frame, intent, otherwise = IDLE) => (i) => (i === frame ? intent : otherwise);
const always = (intent) => () => intent;

for (const seat of [0, 1]) {
  const name = ['SLIVER', 'BOLT'][seat];
  /** Two scripts given from this seat's point of view, in seat order. */
  const run = (world, mine, theirs, frames) => (seat === 0 ? play(world, mine, theirs, frames) : play(world, theirs, mine, frames));
  const close = () => scene(560, 660);
  const me = (w) => w.fighters[seat];
  const foe = (w) => w.fighters[1 - seat];
  const toward = seat === 0 ? 1 : -1;

  let w = close();
  let c = run(w, at(2, press('throw')), always(GUARD), 40);
  expect(`${name} throw beats a guard`, c.length === 1 && c[0].type === 'throw' && c[0].guarded, JSON.stringify(c.map((e) => e.type)));

  w = close();
  c = run(w, at(2, press('light')), always(GUARD), 40);
  expect(`${name} guard stops a cut`, c.length === 1 && c[0].type === 'block', JSON.stringify(c.map((e) => e.type)));

  w = close();
  c = run(w, at(4, press('throw')), at(5, press('light')), 40);
  expect(`${name} throw loses to a cut`, c.length >= 1 && c[0].attacker === 1 - seat && !c.some((e) => e.grabbed), JSON.stringify(c.map((e) => [e.attacker, e.type])));

  w = close();
  c = run(w, at(8, press('throw')), at(2, press('jump')), 30);
  expect(`${name} jump clears a throw`, !c.some((e) => e.grabbed), JSON.stringify(c.map((e) => e.type)));

  w = scene(400, 880);
  c = run(w, at(2, press('throw')), always(IDLE), 60);
  expect(`${name} throw whiffs from range`, c.length === 0 && me(w).state === 'idle');

  w = close();
  c = run(w, (i) => (i % 3 === 0 ? press('throw') : IDLE), always(IDLE), 400);
  const gaps = c.filter((e) => e.grabbed).length;
  expect(`${name} throw cannot be chained without a pause`, gaps <= 6, `${gaps} grabs in 400 ticks`);

  w = scene(460, 760);
  let peak = 0;
  let x0 = me(w).x;
  run(w, (i, world) => { peak = Math.max(peak, me(world).y); return i === 1 ? press('jump', toward) : IDLE; }, always(IDLE), 80);
  expect(`${name} jump rises, travels and lands`, peak === me(w).kit.jump.height && me(w).y === 0 && me(w).airTick < 0 && me(w).state === 'idle' && (me(w).x - x0) * toward > 100, `peak ${peak} y ${me(w).y} state ${me(w).state}`);

  w = scene(560, 680);
  run(w, (i) => (i === 1 ? press('jump', toward) : IDLE), always(IDLE), 80);
  expect(`${name} can jump over and then faces back`, (me(w).x - foe(w).x) * toward > 0 && me(w).facing === -toward && foe(w).facing === toward, `x ${me(w).x} vs ${foe(w).x}`);

  w = scene(500, 800);
  c = run(w, (i) => (i === 2 ? press('jump', toward) : i === 16 ? press('light') : IDLE), always(IDLE), 90);
  expect(`${name} air cut lands on a standing tailor`, c.length === 1 && c[0].attacker === seat && c[0].move === me(w).kit.moves.air.name, JSON.stringify(c.map((e) => e.move)));

  w = scene(500, 800);
  c = run(w, (i) => (i === 2 ? press('jump', toward) : i === 16 ? press('light') : IDLE), always(GUARD), 90);
  expect(`${name} air cut can be guarded`, c.length === 1 && c[0].type === 'block', JSON.stringify(c.map((e) => e.type)));

  w = scene(200, 1100);
  c = run(w, (i) => (i === 2 ? press('jump') : i === 20 || i === 30 ? press('light') : IDLE), always(IDLE), 90);
  expect(`${name} one air cut per jump, then recovery on the floor`, c.length === 0 && me(w).state === 'idle' && me(w).y === 0);

  w = scene(200, 1100);
  c = run(w, (i) => (i === 2 ? press('jump') : i === 12 ? press('throw') : IDLE), always(IDLE), 24);
  expect(`${name} no throw in the air`, me(w).state === 'jump' && me(w).move === null);
}

// A jump clears the low rolling charge, and a hem never shortens a grab.
{
  const w = scene(500, 700);
  w.fighters[1].spool = 100;
  const c = play(w, at(6, press('jump')), at(2, press('special')), 70);
  expect('a jump clears BOLT ROLL', !c.some((e) => e.attacker === 1), JSON.stringify(c.map((e) => e.move)));
  const h = scene(560, 660);
  h.fighters[0].hems = 3;
  const t = play(h, at(2, press('throw')), always(GUARD), 40);
  expect('a hemmed tailor still throws at full reach', t.some((e) => e.grabbed));
  const r = scene(560, 660);
  const g = play(r, at(30, press('throw')), at(2, press('heavy')), 80);
  expect('throwing a recovery is a read and hems', g.some((e) => e.grabbed && e.type === 'hem') || g.some((e) => e.attacker === 1), JSON.stringify(g.map((e) => [e.attacker, e.type])));
}

// Random buttons from both seats: nothing may leave the stage, go NaN, float, or never end.
const matches = Number(process.argv[2] ?? 600);
const ACTIONS = ['light', 'heavy', 'special', 'throw', 'jump', null, null, null];
let broken = '';
let unfinished = 0;
const seen = { throw: 0, antiAir: 0, air: 0, block: 0, hem: 0 };
for (let seed = 1; seed <= matches && broken === ''; seed += 1) {
  const random = createRandom(seed);
  const world = createWorld();
  const held = [IDLE, IDLE];
  const stuck = [0, 0];
  let done = false;
  for (let tick = 0; tick < 60 * 600 && !done; tick += 1) {
    const intents = held.map((h, i) => {
      if (random() < 0.08) held[i] = { dir: Math.floor(random() * 3) - 1, block: random() < 0.25, attack: null };
      return { ...held[i], attack: random() < 0.09 ? ACTIONS[Math.floor(random() * ACTIONS.length)] : null };
    });
    const out = stepWorld(world, intents);
    for (const e of out.contacts) {
      if (e.grabbed) seen.throw += 1;
      if (e.antiAir) seen.antiAir += 1;
      if (e.type === 'block') seen.block += 1;
      if (e.type === 'hem') seen.hem += 1;
      if (/DROP/.test(e.move)) seen.air += 1;
    }
    world.fighters.forEach((f, i) => {
      const bad = !Number.isFinite(f.x) || !Number.isFinite(f.y) || !Number.isFinite(f.hp) || f.x < STAGE.left || f.x > STAGE.right
        || f.y < 0 || f.y > f.kit.jump.height || f.hp < 0 || (f.airTick < 0 && f.y !== 0) || (f.state === 'attack' && f.move === null);
      // Airborne states must end: no flight outlasts its arc.
      stuck[i] = f.airTick >= 0 ? stuck[i] + 1 : 0;
      const grounded = f.airTick < 0 && f.state === 'jump';
      if ((bad || grounded || stuck[i] > 200) && broken === '') broken = `seed ${seed} tick ${tick} seat ${i}: ${f.state} x ${f.x} y ${f.y} air ${f.airTick}`;
    });
    if (out.flow?.type === 'matchEnd') done = true;
  }
  if (!done) unfinished += 1;
}
expect(`${matches} random-button matches stay sound`, broken === '', broken);
expect('every random-button match ends', unfinished === 0, `${unfinished} unfinished`);
expect('throws, air cuts, anti-air hits, blocks and hems all happen', Object.values(seen).every((n) => n > 0), JSON.stringify(seen));
console.log(`${checks - failures} of ${checks} checks passed`, JSON.stringify(seen));
process.exit(failures === 0 ? 0 : 1);
