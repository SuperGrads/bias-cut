// The atelier at dusk: one huge pale window, round as a button, right behind the fight, in a quiet
// violet wall with shelves and dress forms in shadow at both ends, over a walnut cutting table
// edged with a giant measuring tape. The window is the lightest thing on screen and has no detail
// at body height, so both tailors stand off it in outline and colour.
import { VIEW } from '../tuning.js';
import { flatCamera, screenX } from './camera.js';
import { font, DISPLAY } from './type.js';

/** The tape's band, measured down from the floor line. */
export const TAPE_DROP = 6;
export const TAPE_H = 26;

const WINDOW = { y: 372, r: 346 };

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
  ctx.fillRect(x - 3 * s, y, 6 * s, 90 * s);
  ctx.fillRect(x - 28 * s, y + 88 * s, 56 * s, 7 * s);
}

/** The button window: a pale disc with four thread holes' worth of glazing bars, high and faint. */
function buttonWindow(ctx, x) {
  const { y, r } = WINDOW;
  const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  glow.addColorStop(0, '#fbf6ff');
  glow.addColorStop(0.75, '#e3d7fa');
  glow.addColorStop(1, '#c3b0ea');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 26;
  ctx.strokeStyle = '#7a64a8';
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#d0c1ee';
  ctx.beginPath();
  ctx.arc(x, y, r - 40, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawBackdrop(ctx, camera = flatCamera()) {
  const floor = camera.floor;
  const wall = ctx.createLinearGradient(0, 0, 0, floor);
  wall.addColorStop(0, '#1e1733');
  wall.addColorStop(1, '#4a3a70');
  ctx.fillStyle = wall;
  ctx.fillRect(-20, 0, VIEW.w + 40, floor);

  // The wall drifts a little against the camera, for depth.
  const drift = (VIEW.w / 2 - camera.x) * 0.2;
  buttonWindow(ctx, VIEW.w / 2 + drift);

  const bolts = ['#4d3d6b', '#5a4160', '#3d4a6e', '#5e4a55'];
  for (const side of [0, 1]) {
    const x0 = (side === 0 ? -10 : VIEW.w - 170) + drift;
    for (let line = 0; line < 3; line += 1) {
      ctx.fillStyle = '#17112a';
      ctx.fillRect(x0, 300 + line * 92, 180, 9);
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = bolts[(i + line + side) % bolts.length];
        ctx.fillRect(x0 + 14 + i * 41, 250 + line * 92, 32, 50);
      }
    }
  }
  ctx.fillStyle = '#251c42';
  dressForm(ctx, 214 + drift, floor - 100, 1.05);
  dressForm(ctx, VIEW.w - 214 + drift, floor - 100, 1.05);

  // The rail along the foot of the wall: the horizon.
  ctx.fillStyle = '#221a38';
  ctx.fillRect(-20, floor - 18, VIEW.w + 40, 18);
  ctx.fillStyle = '#8d75bd';
  ctx.fillRect(-20, floor - 18, VIEW.w + 40, 4);
}

/** The walnut table and the measuring tape along its edge, numbered in the camera's world. */
export function drawTable(ctx, camera = flatCamera()) {
  const floor = camera.floor;
  const wood = ctx.createLinearGradient(0, floor, 0, VIEW.h);
  wood.addColorStop(0, '#6a4331');
  wood.addColorStop(1, '#2c1a14');
  ctx.fillStyle = wood;
  ctx.fillRect(-20, floor, VIEW.w + 40, VIEW.h - floor);
  ctx.fillStyle = '#0f0a0c';
  ctx.fillRect(-20, floor, VIEW.w + 40, TAPE_DROP);

  const top = floor + TAPE_DROP;
  ctx.fillStyle = '#f6e7b4';
  ctx.fillRect(-20, top, VIEW.w + 40, TAPE_H);
  ctx.fillStyle = '#0f0a0c';
  ctx.fillRect(-20, top + TAPE_H, VIEW.w + 40, 3);
  ctx.font = font(17, DISPLAY);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#6a5320';
  for (let wx = 0; wx <= VIEW.w; wx += 10) {
    const x = screenX(camera, wx);
    if (x < -20 || x > VIEW.w + 20) continue;
    const long = wx % 100 === 0;
    ctx.fillRect(x, top, long ? 3 : 1.5, long ? 14 : wx % 50 === 0 ? 10 : 5);
    if (long) ctx.fillText(String(wx / 10), x + 5, top + TAPE_H - 4);
  }
}
