// What a contact leaves in the air: a hard-edged spark burst on the point of impact, thread sparks
// that fly from it, the block's shield flash, damage pops and big stamps (BLOCK, HEMMED!, STEAM
// ARMOUR). Pure data that ages one frame per step, so a replay of the same inputs paints the same
// frame.
import { GROUND, HEM, POP_FRAMES } from '../tuning.js';
import { toTape } from '../moves/tape-measure.js';

/** Where the big stamps hang on screen: centred, between the heads, under the hit-stop ribbon. */
const HEM_STAMP_Y = 280;

export function createEffects() {
  return { items: [], seq: 0 };
}

function add(effects, item) {
  effects.seq += 1;
  effects.items.push({ age: 0, ...item, id: effects.seq });
}

/** A cheap deterministic hash so every burst scatters differently but repeatably. */
function jitter(seed, k) {
  const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function threadBurst(effects, x, y, dir, colors, count, power) {
  const seed = effects.seq + x * 0.37 + y * 0.11;
  for (let i = 0; i < count; i += 1) {
    const spread = (jitter(seed, i) - 0.5) * 2.2;
    const speed = power * (0.55 + jitter(seed, i + 40) * 0.8);
    add(effects, {
      kind: 'thread',
      x, y,
      vx: Math.cos(spread) * speed * dir,
      vy: Math.sin(spread) * speed - 2,
      curl: (jitter(seed, i + 80) - 0.5) * 0.5,
      color: colors[i % colors.length],
      life: 22 + Math.floor(jitter(seed, i + 120) * 12),
    });
  }
}

/** "REACH 27 → 24": the cut that was caught, before and after this hem. */
function hemLine(e, defender) {
  const moves = Object.values(defender.kit.moves);
  const caught = moves.find((m) => m.name === e.victimMove) ?? defender.kit.moves.heavy;
  const reachAt = (hems) => toTape(Math.round(caught.reach * (1 - HEM.perHem * hems)));
  return `REACH ${reachAt(e.hems - 1)} → ${reachAt(e.hems)}`;
}

/** React to the contact events of one step. */
export function spawnForEvents(effects, events, fighters) {
  // A landed cut answers the whiff before it: take the old WHIFF stamps off the stage.
  if (events.length > 0) effects.items = effects.items.filter((p) => p.text !== 'WHIFF');
  for (const e of events) {
    const attacker = fighters[e.attacker];
    const defender = fighters[e.defender];
    const dir = attacker.facing;
    // Damage figures float on the attacker's side of the impact, clear of the sparks and the face.
    let pop = { x: e.x - dir * 124, y: e.y - 62 };
    if (e.type === 'block') {
      add(effects, { kind: 'shield', x: e.x, y: e.y, color: '#1b86d8', life: 20, dir });
      threadBurst(effects, e.x, e.y, -dir, ['#1b86d8', '#6fd0ff', attacker.kit.colors.metal], 9, 7);
      // A guard against an air cut stamps low, under the jumper, so both faces stay clear.
      const high = attacker.airTick >= 0;
      const stamp = high ? { x: 640 - dir * 170, y: 560 } : { x: 640, y: HEM_STAMP_Y + 6 };
      add(effects, { kind: 'stamp', screen: true, ...stamp, text: 'BLOCK', color: '#6fd0ff', life: 34, size: 80 });
      pop = high ? { x: e.x - dir * 170, y: e.y + 6 } : { x: e.x - dir * 104, y: e.y + 100 };
    } else if (e.grabbed && e.type === 'throw') {
      add(effects, { kind: 'burst', x: e.x, y: e.y, color: '#ffb347', life: 18, size: 80 });
      threadBurst(effects, e.x, e.y, dir, [attacker.kit.colors.main, '#ffd21f', defender.kit.colors.main], 12, 12);
      // Both faces are close together in a throw, so the stamp goes behind the thrower.
      add(effects, { kind: 'stamp', screen: true, x: 640 - dir * 310, y: HEM_STAMP_Y + 40, text: 'THROWN!', sub: e.guarded ? 'A THROW BEATS A BLOCK' : '', color: '#ffb347', life: 56, size: 76 });
      pop = { x: pop.x, y: e.y + 96 };
    } else if (e.type === 'armor') {
      // The figure drops below the impact, out of the long stamp's way.
      pop = { x: pop.x, y: Math.min(e.y + 92, GROUND - 20) };
      add(effects, { kind: 'burst', x: e.x, y: e.y, color: '#ffb347', life: 16, size: 76 });
      threadBurst(effects, e.x, e.y, -dir, ['#ffd27a', '#ff8a1f'], 10, 8);
      add(effects, { kind: 'stamp', x: e.x, y: e.y - 96, text: 'STEAM ARMOUR', color: '#ffd27a', life: 40, size: 48 });
    } else {
      const strong = e.type !== 'hit';
      // The star sits a little to the attacker's side, so the struck face stays readable.
      add(effects, { kind: 'burst', x: e.x - dir * 24, y: e.y + 10, color: '#ffd21f', life: strong ? 18 : 14, size: strong ? 94 : 72 });
      threadBurst(effects, e.x, e.y, dir, [attacker.kit.colors.main, '#ffd21f', defender.kit.colors.main], strong ? 12 : 9, strong ? 13 : 9);
      if (e.type === 'hem') {
        // On a high contact the figure would sit under HEMMED!, so it drops below instead.
        if (e.y < 480) pop = { x: pop.x, y: e.y + 92 };
        add(effects, { kind: 'stamp', screen: true, x: 640, y: HEM_STAMP_Y, text: 'HEMMED!', sub: hemLine(e, defender), color: '#ff3d63', life: 70, size: 76 });
      } else if (e.antiAir && e.type === 'hit') {
        add(effects, { kind: 'stamp', x: e.x, y: e.y - 108, text: 'OUT OF THE AIR!', color: '#ffcf4a', life: 40, size: 48 });
      } else if (e.type === 'counter') {
        add(effects, { kind: 'stamp', x: e.x, y: e.y - 108, text: 'READ!', color: '#ffcf4a', life: 40, size: 60 });
      } else if (e.type === 'ko') {
        add(effects, { kind: 'burst', x: e.x, y: e.y, color: '#ffffff', life: 24, size: 170 });
      }
    }
    add(effects, { kind: 'pop', x: pop.x, y: pop.y, text: `-${e.damage}`, color: e.type === 'block' ? '#bfe9ff' : '#fff27a', life: POP_FRAMES, size: e.type === 'block' ? 46 : 58 });
  }
}

/**
 * A whiff gets a "WHIFF" stamp in the open space behind the fighter who missed, so the punish
 * window reads.
 */
export function spawnWhiff(effects, fighter) {
  const x = Math.min(1200, Math.max(80, fighter.x - fighter.facing * 130));
  add(effects, { kind: 'stamp', x, y: GROUND - 150, text: 'WHIFF', color: '#ffffff', life: 26, size: 54 });
}

export function stepEffects(effects) {
  const items = effects.items;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const p = items[i];
    p.age += 1;
    if (p.kind === 'thread') {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.vx *= 0.93;
      const c = Math.cos(p.curl), s = Math.sin(p.curl);
      const vx = p.vx * c - p.vy * s;
      p.vy = p.vx * s + p.vy * c;
      p.vx = vx;
    } else if (p.kind === 'pop') p.y -= 1.1;
    if (p.age >= p.life) items.splice(i, 1);
  }
}
