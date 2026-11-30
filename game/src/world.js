// The whole duel as one deterministic state: two fighters, the round flow, the effects and the
// hit-stop counter. stepWorld advances it one 1/60 s tick from two intents and reports what
// happened, so the live loop, the CPU and the screenshot scenes all play the same rules.
import { SLIVER } from './fighters/sliver.js';
import { BOLT } from './fighters/bolt.js';
import { applyPush, clampX, createFighter, stepFighter } from './fighters/fighter.js';
import { resolveHits } from './hit/hitbox.js';
import { createEffects, spawnForEvents, spawnWhiff, stepEffects } from './hit/effects.js';
import { createMatch, fightersLive, resetMatch, stepMatch } from './round/match.js';

const IDLE_INTENT = { dir: 0, block: false, attack: null };

/** Height difference, in pixels, at which one tailor passes over the other. */
const JUMP_OVER = 90;

export function createWorld() {
  // Seat 0 plays SLIVER, seat 1 plays BOLT.
  const fighters = [SLIVER, BOLT].map((kit, slot) => createFighter(kit, slot));
  const world = { fighters, match: createMatch(), effects: createEffects(), hitstop: 0, stopFrom: 0, frame: 0, lastContact: null };
  resetMatch(world.match, fighters);
  return world;
}

export function restartWorld(world) {
  resetMatch(world.match, world.fighters);
  world.effects = createEffects();
  world.hitstop = 0;
  world.lastContact = null;
}

/** Keep bodies from passing through each other, unless one is high enough to jump over. */
function separate(a, b) {
  if (Math.abs(a.y - b.y) > JUMP_OVER) return;
  const gap = a.kit.halfWidth + b.kit.halfWidth;
  const d = b.x - a.x;
  if (Math.abs(d) >= gap) return;
  const side = d === 0 ? (a.facing > 0 ? 1 : -1) : Math.sign(d);
  const need = (gap - Math.abs(d)) / 2;
  a.x = clampX(a.x - side * need);
  b.x = clampX(b.x + side * need);
  if (Math.abs(b.x - a.x) < gap) {
    if (a.x <= clampX(-Infinity) + 1 || a.x >= clampX(Infinity) - 1) b.x = clampX(a.x + side * gap);
    else a.x = clampX(b.x - side * gap);
  }
}

/** One tick. Returns { contacts, flow, whiffs }. */
export function stepWorld(world, intents) {
  world.frame += 1;
  const [a, b] = world.fighters;
  const live = fightersLive(world.match);
  const frozen = world.hitstop > 0;
  const out = { contacts: [], flow: null, whiffs: [] };
  stepEffects(world.effects);

  if (frozen) {
    world.hitstop -= 1;
    // Presses during the freeze still land in the buffer, so a cut timed on the impact comes out.
    for (let i = 0; i < 2; i += 1) {
      const intent = live ? intents[i] : IDLE_INTENT;
      const f = world.fighters[i];
      if (intent.attack) f.buffer = { action: intent.attack, ttl: 8 };
    }
  } else {
    const ia = live ? intents[0] : IDLE_INTENT;
    const ib = live ? intents[1] : IDLE_INTENT;
    const ra = stepFighter(a, ia, b);
    const rb = stepFighter(b, ib, a);
    for (const [f, r] of [[a, ra], [b, rb]]) {
      if (r === 'whiff') {
        out.whiffs.push(f.slot);
        spawnWhiff(world.effects, f);
      }
    }
    for (const f of world.fighters) if (f.trail > f.hp) f.trail = Math.max(f.hp, f.trail - 6);
    applyPush(a, b);
    applyPush(b, a);
    separate(a, b);
    out.contacts = resolveHits(world.fighters);
    if (out.contacts.length > 0) {
      world.hitstop = Math.max(...out.contacts.map((e) => e.stop));
      world.stopFrom = world.hitstop;
      world.lastContact = out.contacts[out.contacts.length - 1];
      spawnForEvents(world.effects, out.contacts, world.fighters);
    }
  }
  out.flow = stepMatch(world.match, world.fighters, world.hitstop > 0);
  return out;
}
