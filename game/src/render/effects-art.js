// Paints the effects the hit code spawns: thread streaks, white impact flashes, rings, the block's
// hexagon shield, a scissor snip for a hem, damage numbers and stamps. During hit-stop it also
// draws speed lines around the impact so the freeze reads in a still frame.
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

function snip(ctx, x, y, k, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  const open = 0.6 * (1 - k);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * open);
    ctx.beginPath();
    ctx.moveTo(-50, 0);
    ctx.lineTo(60, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawEffects(ctx, effects) {
  for (const p of effects.items) {
    const k = p.age / p.life;
    const fade = 1 - k;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.4));
    if (p.kind === 'thread') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 3, p.y - p.vy * 3);
      ctx.quadraticCurveTo(p.x - p.vx * 1.5 + p.vy, p.y - p.vy * 1.5 - p.vx, p.x, p.y);
      ctx.stroke();
    } else if (p.kind === 'flash') {
      const r = p.size * (0.5 + k * 0.8);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,250,210,0.9)');
      g.addColorStop(1, 'rgba(255,250,210,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      // A star of cut lines.
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4 + 0.2;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a) * r * 0.3, p.y + Math.sin(a) * r * 0.3);
        ctx.lineTo(p.x + Math.cos(a) * r * (i % 2 ? 0.8 : 1.15), p.y + Math.sin(a) * r * (i % 2 ? 0.8 : 1.15));
        ctx.stroke();
      }
    } else if (p.kind === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 8 * fade + 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + k), 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'shield') {
      const r = 62 + k * 18;
      ctx.fillStyle = 'rgba(160,220,255,0.16)';
      hexagon(ctx, p.x - p.dir * 26, p.y, r);
      ctx.fill();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      hexagon(ctx, p.x - p.dir * 26, p.y, r * 0.7);
      ctx.stroke();
    } else if (p.kind === 'snip') {
      snip(ctx, p.x, p.y, Math.min(1, k * 3), p.color);
    } else if (p.kind === 'pop') {
      label(ctx, p.text, p.x, p.y, p.size, p.color);
    } else if (p.kind === 'stamp') {
      const s = k < 0.12 ? 1.35 - k * 3 : 1;
      label(ctx, p.text, p.x, p.y, p.size * s, p.color, { outline: p.size * 0.16 });
      if (p.sub) label(ctx, p.sub, p.x, p.y + p.size * 0.55, p.size * 0.42, '#ffffff');
    }
    ctx.restore();
  }
}

/** Radial speed lines around the last contact while the fight is frozen in hit-stop. */
export function drawHitstop(ctx, world) {
  if (world.hitstop <= 0 || world.lastContact === null) return;
  const c = world.lastContact;
  const k = world.hitstop / Math.max(1, world.stopFrom);
  ctx.save();
  ctx.globalAlpha = 0.5 * k + 0.2;
  ctx.strokeStyle = c.type === 'block' ? '#bfe9ff' : '#fff6c8';
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2 + 0.13;
    const r0 = 110 + (i % 3) * 16;
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0);
    ctx.lineTo(c.x + Math.cos(a) * (r0 + 70), c.y + Math.sin(a) * (r0 + 70));
    ctx.stroke();
  }
  ctx.restore();
}
