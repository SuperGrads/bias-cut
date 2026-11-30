// Paints the effects the hit code spawns: the spiked spark burst, thread streaks, the block's
// hexagon shield, damage numbers and stamps. Every shape is edged in ink so it lands clearly on
// any part of the stage.
import { INK } from './shapes.js';
import { label } from './type.js';

function hexagon(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r * 1.25;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** A spiked star with long and short points, outlined, with a white heart. */
function burst(ctx, x, y, r, color) {
  const points = 11;
  const star = (outer, inner) => {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const a = (i * Math.PI) / points + 0.25;
      const long = i % 4 === 0 ? 1 : 0.76;
      const d = i % 2 === 0 ? outer * long : inner;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      else ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
  };
  star(r, r * 0.42);
  ctx.lineJoin = 'miter';
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
  star(r * 0.55, r * 0.24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

function thread(ctx, p) {
  ctx.beginPath();
  ctx.moveTo(p.x - p.vx * 3, p.y - p.vy * 3);
  ctx.quadraticCurveTo(p.x - p.vx * 1.5 + p.vy, p.y - p.vy * 1.5 - p.vx, p.x, p.y);
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 4;
  ctx.stroke();
}

/**
 * Draw the effects whose kind passes `wanted`, so text can sit above everything else. With a
 * `place` function the items are drawn in screen space: their world point is mapped through it,
 * unless the item already holds a screen position.
 */
export function drawEffects(ctx, effects, wanted, place = null) {
  for (const item of effects.items) {
    if (!wanted(item.kind)) continue;
    const p = place === null || item.screen ? item : { ...item, ...place(item.x, item.y) };
    const k = p.age / p.life;
    const fade = 1 - k;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade * 2));
    if (p.kind === 'thread') thread(ctx, p);
    else if (p.kind === 'burst') burst(ctx, p.x, p.y, p.size * (0.85 + k * 0.45), p.color);
    else if (p.kind === 'shield') {
      const r = 46 + k * 14;
      ctx.fillStyle = 'rgba(111,208,255,0.3)';
      hexagon(ctx, p.x - p.dir * 34, p.y, r);
      ctx.fill();
      ctx.lineWidth = 14;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.strokeStyle = p.color;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      hexagon(ctx, p.x - p.dir * 34, p.y, r * 0.72);
      ctx.stroke();
    } else if (p.kind === 'pop') label(ctx, p.text, p.x, p.y, p.size, p.color, { outline: p.size * 0.22 });
    else if (p.kind === 'stamp') {
      const s = k < 0.12 ? 1.35 - k * 3 : 1;
      label(ctx, p.text, p.x, p.y, p.size * s, p.color, { outline: p.size * 0.18 });
      if (p.sub) label(ctx, p.sub, p.x, p.y + p.size * 0.65, p.size * 0.56, '#ffffff', { outline: 10 });
    }
    ctx.restore();
  }
}
