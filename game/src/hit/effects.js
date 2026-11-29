// What a contact leaves in the air: thread sparks that fly from the impact, the block's shield
// flash, impact rings, damage pops and big stamps (BLOCK, HEMMED!, ARMOUR). Pure data that ages one
// frame per step, so a replay of the same inputs paints the same frame.
import { GROUND, POP_FRAMES } from '../tuning.js';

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

/** React to the contact events of one step. */
export function spawnForEvents(effects, events, fighters) {
  for (const e of events) {
    const attacker = fighters[e.attacker];
    const defender = fighters[e.defender];
    const dir = attacker.facing;
    if (e.type === 'block') {
      add(effects, { kind: 'shield', x: e.x, y: e.y, color: '#bfe9ff', life: 20, dir });
      threadBurst(effects, e.x, e.y, -dir, ['#e8f7ff', '#8fd3ff', attacker.kit.colors.metal], 9, 7);
      add(effects, { kind: 'stamp', x: e.x, y: e.y - 92, text: 'BLOCK', color: '#9fe0ff', life: 34, size: 54 });
    } else if (e.type === 'armor') {
      add(effects, { kind: 'ring', x: e.x, y: e.y, color: '#ffd27a', life: 18, size: 70 });
      threadBurst(effects, e.x, e.y, -dir, ['#fff1c4', '#ffb347'], 10, 8);
      add(effects, { kind: 'stamp', x: e.x, y: e.y - 92, text: 'STEAM ARMOUR', color: '#ffd27a', life: 40, size: 44 });
    } else {
      const strong = e.type !== 'hit';
      add(effects, { kind: 'flash', x: e.x, y: e.y, color: '#ffffff', life: strong ? 12 : 8, size: strong ? 120 : 80 });
      add(effects, { kind: 'ring', x: e.x, y: e.y, color: attacker.kit.colors.main, life: 18, size: strong ? 110 : 76 });
      threadBurst(effects, e.x, e.y, dir, [attacker.kit.colors.main, attacker.kit.colors.accent, defender.kit.colors.main, '#ffffff'], strong ? 22 : 14, strong ? 12 : 9);
      if (e.type === 'hem') {
        add(effects, { kind: 'stamp', x: (attacker.x + defender.x) / 2, y: 212, text: 'HEMMED!', sub: `${defender.kit.name} REACH −${e.hems * 12}%`, color: '#ff4f6d', life: 70, size: 92 });
        add(effects, { kind: 'snip', x: e.x, y: e.y, color: '#ff4f6d', life: 30 });
      } else if (e.type === 'counter') {
        add(effects, { kind: 'stamp', x: e.x, y: e.y - 100, text: 'READ!', color: '#ffcf4a', life: 40, size: 56 });
      } else if (e.type === 'ko') {
        add(effects, { kind: 'flash', x: e.x, y: e.y, color: '#ffffff', life: 24, size: 260 });
      }
    }
    add(effects, { kind: 'pop', x: e.x + dir * 20, y: e.y - 30, text: `-${e.damage}`, color: e.type === 'block' ? '#bfe9ff' : '#fff27a', life: POP_FRAMES, size: e.type === 'block' ? 34 : 46 });
  }
}

/**
 * A whiff gets a "WHIFF" stamp in the open space behind the fighter who missed, clear of both
 * frame bars and the impact sparks, so the punish window reads.
 */
export function spawnWhiff(effects, fighter) {
  const x = Math.min(1200, Math.max(80, fighter.x - fighter.facing * 130));
  add(effects, { kind: 'stamp', x, y: GROUND - 150, text: 'WHIFF', color: fighter.kit.colors.accent, life: 34, size: 48 });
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
