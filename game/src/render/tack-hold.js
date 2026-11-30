// Hit-stop, called the tack in this game. While the fight is frozen on a contact, a ribbon under
// the clock reads HIT-STOP with one stitch per frozen tick (filled as they pass), a big tailor's
// tack stands in the point of contact, and short ink dashes fly out from it, so the freeze is
// plain to see even in a single frame.
import { INK, oval, poly } from './shapes.js';
import { label } from './type.js';

const RIBBON = { x: 486, y: 152, w: 308, h: 46 };

function ribbon(ctx, held, total) {
  const { x, y, w, h } = RIBBON;
  poly(ctx, [[x, y], [x + w, y], [x + w - 20, y + h / 2], [x + w, y + h], [x, y + h], [x + 20, y + h / 2]], '#ffe066', 4);
  label(ctx, 'HIT-STOP', x + 102, y + 38, 40, INK, { outline: 0 });
  // One stitch for every tick of the freeze.
  const room = 94;
  const step = room / total;
  for (let i = 0; i < total; i += 1) {
    const sx = x + 184 + i * step;
    ctx.fillStyle = INK;
    ctx.fillRect(sx, y + 9, Math.max(3, step - 2), 28);
    if (i >= held) {
      ctx.fillStyle = '#fff8d0';
      ctx.fillRect(sx + 1.5, y + 12, Math.max(1, step - 5), 22);
    }
  }
}

function dashes(ctx, c, k) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.globalAlpha = 0.35 + 0.35 * k;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    const r0 = 112 + (i % 3) * 10;
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0);
    ctx.lineTo(c.x + Math.cos(a) * (r0 + 28), c.y + Math.sin(a) * (r0 + 28));
    ctx.stroke();
  }
  ctx.restore();
}

/** The tack driven into the contact from the attacker's side, its head clear of both faces. */
function tack(ctx, c, dir, color) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(-0.95 * dir);
  ctx.scale(0.75, 0.75);
  poly(ctx, [[-5, -66], [5, -66], [1, 4], [-1, 4]], '#eef2f6', 3);
  poly(ctx, [[-22, -78], [22, -78], [14, -66], [-14, -66]], color, 3);
  oval(ctx, 0, -92, 20, 17, color, 4);
  oval(ctx, -6, -97, 6, 5, '#ffffff', 0);
  ctx.restore();
}

/** Dashes behind the fighters, in the camera's world. */
export function drawTackDashes(ctx, world) {
  if (world.hitstop <= 0 || world.lastContact === null) return;
  dashes(ctx, world.lastContact, world.hitstop / Math.max(1, world.stopFrom));
}

/** The tack itself, in the camera's world. */
export function drawTack(ctx, world) {
  if (world.hitstop <= 0 || world.lastContact === null) return;
  const c = world.lastContact;
  tack(ctx, c, world.fighters[c.attacker].facing, c.type === 'block' ? '#1b86d8' : '#e0183f');
}

export function drawTackRibbon(ctx, world) {
  if (world.hitstop <= 0 || world.stopFrom <= 0) return;
  ribbon(ctx, world.stopFrom - world.hitstop, world.stopFrom);
}
