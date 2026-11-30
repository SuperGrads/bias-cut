// The atelier in the morning: a pale plaster wall, one wide arched window of sky behind the fight,
// quiet shelves and dress forms at the sides, a dark rail that marks the horizon, and a pale maple
// cutting table whose edge is a giant measuring tape. Everything behind the tailors stays light and
// low in contrast, so their dark outlines and strong colours stand off it.
import { GROUND, VIEW } from '../tuning.js';
import { TAPE_H, TAPE_TOP } from './reach-ruler.js';
import { font, DISPLAY } from './type.js';

const WINDOW = { x: 300, w: 680, top: 96, sill: 500 };

function dressForm(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - 26 * s, y);
  ctx.quadraticCurveTo(x - 38 * s, y - 60 * s, x - 22 * s, y - 100 * s);
  ctx.quadraticCurveTo(x - 30 * s, y - 130 * s, x - 14 * s, y - 150 * s);
  ctx.lineTo(x + 14 * s, y - 150 * s);
  ctx.quadraticCurveTo(x + 30 * s, y - 130 * s, x + 22 * s, y - 100 * s);
  ctx.quadraticCurveTo(x + 38 * s, y - 60 * s, x + 26 * s, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 3 * s, y, 6 * s, 70 * s);
  ctx.fillRect(x - 26 * s, y + 68 * s, 52 * s, 6 * s);
}

function archPath(ctx, x, w, top, bottom) {
  ctx.beginPath();
  ctx.moveTo(x, bottom);
  ctx.lineTo(x, top + 120);
  ctx.quadraticCurveTo(x, top, x + w / 2, top);
  ctx.quadraticCurveTo(x + w, top, x + w, top + 120);
  ctx.lineTo(x + w, bottom);
  ctx.closePath();
}

/** The big window: bright sky, distant roofs, thin pale glazing bars and a deep sill. */
function arch(ctx) {
  const { x, w, top, sill } = WINDOW;
  archPath(ctx, x, w, top, sill);
  const sky = ctx.createLinearGradient(0, top, 0, sill);
  sky.addColorStop(0, '#cfeaf7');
  sky.addColorStop(1, '#fffaf0');
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Roofs across the way, hardly darker than the sky.
  ctx.fillStyle = '#d8e2ea';
  const roofs = [60, 96, 44, 78, 52, 104, 66, 40, 88];
  roofs.forEach((h, i) => ctx.fillRect(x + i * 78 - 6, sill - h, 70, h));
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, sill - 8, w, 8);
  ctx.fillStyle = '#b7c6d0';
  for (let i = 1; i < 4; i += 1) ctx.fillRect(x + (w * i) / 4 - 3, top, 6, sill - top);
  ctx.fillRect(x, top + 150, w, 6);
  ctx.restore();
  archPath(ctx, x, w, top, sill);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#a99c8a';
  ctx.stroke();
  ctx.fillStyle = '#a99c8a';
  ctx.fillRect(x - 26, sill - 2, w + 52, 18);
}

export function drawBackdrop(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND);
  wall.addColorStop(0, '#d9cfc0');
  wall.addColorStop(1, '#e9e0d0');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, GROUND);

  // Shelves of cloth bolts at both ends, in washed-out colours.
  const bolts = ['#c3b7cc', '#cdbdb2', '#b4c1ca', '#c9c4ad'];
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : VIEW.w - 170;
    ctx.fillStyle = '#a99c8a';
    ctx.fillRect(x0, 392, 170, 10);
    ctx.fillRect(x0, 482, 170, 10);
    for (let line = 0; line < 2; line += 1) {
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = bolts[(i + line + side) % bolts.length];
        ctx.fillRect(x0 + 12 + i * 39, 346 + line * 90, 32, 46);
      }
    }
  }
  arch(ctx);
  ctx.fillStyle = '#c4b6a4';
  dressForm(ctx, 228, 440, 0.95);
  dressForm(ctx, 1052, 440, 0.95);

  // Morning light slanting from the window across the wall.
  ctx.fillStyle = 'rgba(255,247,220,0.28)';
  for (const [x, w] of [[330, 110], [560, 150], [830, 100]]) {
    ctx.beginPath();
    ctx.moveTo(x, WINDOW.sill + 16);
    ctx.lineTo(x + w, WINDOW.sill + 16);
    ctx.lineTo(x + w - 90, GROUND);
    ctx.lineTo(x - 90, GROUND);
    ctx.closePath();
    ctx.fill();
  }
  // The rail along the foot of the wall: the horizon.
  ctx.fillStyle = '#7d6a58';
  ctx.fillRect(0, GROUND - 22, VIEW.w, 22);
  ctx.fillStyle = '#a8937c';
  ctx.fillRect(0, GROUND - 22, VIEW.w, 5);
}

/** The pale maple table and the measuring tape along its edge. */
export function drawTable(ctx) {
  const wood = ctx.createLinearGradient(0, GROUND, 0, VIEW.h);
  wood.addColorStop(0, '#f1d9ae');
  wood.addColorStop(1, '#d9b47e');
  ctx.fillStyle = wood;
  ctx.fillRect(0, GROUND, VIEW.w, VIEW.h - GROUND);
  ctx.fillStyle = '#140f12';
  ctx.fillRect(0, GROUND, VIEW.w, 6);

  ctx.fillStyle = '#fffdf2';
  ctx.fillRect(0, TAPE_TOP, VIEW.w, TAPE_H);
  ctx.fillStyle = '#140f12';
  ctx.fillRect(0, TAPE_TOP + TAPE_H, VIEW.w, 4);
  ctx.fillStyle = '#6a5a38';
  for (let x = 0; x <= VIEW.w; x += 10) {
    const long = x % 100 === 0;
    const mid = x % 50 === 0;
    ctx.fillRect(x, TAPE_TOP, long ? 3 : 1.5, long ? 18 : mid ? 12 : 6);
  }
  ctx.font = font(15, DISPLAY);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (let x = 100; x < VIEW.w; x += 100) ctx.fillText(String(x / 10), x + 5, TAPE_TOP + TAPE_H - 4);
}
