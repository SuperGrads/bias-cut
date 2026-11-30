// Drawing primitives the fighter art is built from: outlined polygons, limbs as thick round-capped
// strokes with a dark rim, ellipses, and a colour mixer for hit and block flashes.

export const INK = '#0b0a12';

export function poly(ctx, pts, fill, rim = 3) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (rim > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = rim * 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  ctx.fill();
}

export function limb(ctx, x1, y1, x2, y2, width, color, rim = 3) {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  if (rim > 0) {
    ctx.lineWidth = width + rim * 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** A two-segment limb bending at a knee or elbow pushed `bend` pixels sideways. */
export function jointed(ctx, x1, y1, x2, y2, bend, width, color) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const kx = mx + (-dy / len) * bend;
  const ky = my + (dx / len) * bend;
  limb(ctx, x1, y1, kx, ky, width, color);
  limb(ctx, kx, ky, x2, y2, width * 0.9, color);
  return [kx, ky];
}

export function oval(ctx, x, y, rx, ry, fill, rim = 3, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (rim > 0) {
    ctx.lineWidth = rim * 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  ctx.fill();
}

function parse(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** `hex` moved `amount` (0..1) of the way to `target`. */
export function mix(hex, target, amount) {
  const a = parse(hex);
  const b = parse(target);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * amount));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * The fighter's palette, flushed pin-red on a hit (white would wash out against the pale stage) or
 * ice-blue on a block. Either way only the skin, shadows and trim are tinted: the main colour
 * stays, so a struck or guarding tailor still reads as themselves.
 */
export function flashPalette(fighter) {
  const colors = fighter.kit.colors;
  if (fighter.flash <= 0) return colors;
  const blocking = fighter.state === 'blockstun' || fighter.state === 'block';
  const target = blocking ? '#bfe9ff' : '#ff2f55';
  const amount = blocking ? 0.3 : 0.4;
  const out = {};
  for (const key of Object.keys(colors)) out[key] = key === 'main' ? colors[key] : mix(colors[key], target, amount);
  return out;
}
