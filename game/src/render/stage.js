// The atelier after hours: a quiet, low-contrast back wall (dress forms, cloth shelves, one lamp),
// and a cutting table whose edge is a giant measuring tape. Each fighter's reach is marked in its
// own lane under the tape, with any hemmed length shown cut away in red.
import { GROUND, VIEW } from '../tuning.js';
import { liveReach } from '../moves/frames.js';
import { font, DISPLAY } from './type.js';

const TAPE_TOP = GROUND + 6;
const TAPE_H = 34;
const LANE_Y = [GROUND + 52, GROUND + 80];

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

export function drawBackdrop(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND);
  wall.addColorStop(0, '#1b1828');
  wall.addColorStop(1, '#2c2740');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, GROUND);

  // Wallpaper stripes, barely there.
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let x = 0; x < VIEW.w; x += 64) ctx.fillRect(x, 0, 22, GROUND);

  // Shelves of cloth bolts at both ends, muted so they never compete with the fighters.
  const bolts = ['#3d3552', '#463a4f', '#343a52', '#4a3f45'];
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : VIEW.w - 150;
    ctx.fillStyle = '#16131f';
    ctx.fillRect(x0, 170, 150, 12);
    ctx.fillRect(x0, 300, 150, 12);
    for (let row = 0; row < 2; row += 1) {
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = bolts[(i + row + side) % bolts.length];
        ctx.fillRect(x0 + 10 + i * 34, 120 + row * 130, 28, 50);
      }
    }
  }
  // Dress forms standing in the dark.
  ctx.fillStyle = '#231f33';
  dressForm(ctx, 250, 420, 1.1);
  dressForm(ctx, 1030, 420, 1.1);

  // One hanging lamp and its pool of light on the table.
  ctx.strokeStyle = '#14121c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 70);
  ctx.stroke();
  ctx.fillStyle = '#14121c';
  ctx.beginPath();
  ctx.moveTo(600, 100);
  ctx.lineTo(680, 100);
  ctx.lineTo(656, 70);
  ctx.lineTo(624, 70);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(640, GROUND, 40, 640, GROUND, 560);
  glow.addColorStop(0, 'rgba(255,226,170,0.16)');
  glow.addColorStop(1, 'rgba(255,226,170,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 100, VIEW.w, GROUND - 100);
}

/** The table and the measuring tape along its edge. */
export function drawTable(ctx) {
  const wood = ctx.createLinearGradient(0, GROUND, 0, VIEW.h);
  wood.addColorStop(0, '#3b2a22');
  wood.addColorStop(1, '#1d1411');
  ctx.fillStyle = wood;
  ctx.fillRect(0, GROUND, VIEW.w, VIEW.h - GROUND);
  ctx.fillStyle = '#0d0a0e';
  ctx.fillRect(0, GROUND, VIEW.w, 6);

  ctx.fillStyle = '#e9dcae';
  ctx.fillRect(0, TAPE_TOP, VIEW.w, TAPE_H);
  ctx.fillStyle = '#5a4a2a';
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

function hatch(ctx, x0, x1, y, h, color) {
  const lo = Math.min(x0, x1);
  const w = Math.abs(x1 - x0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(lo, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let x = lo - h; x < lo + w + h; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + h, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(lo, y, w, h);
}

/**
 * Each fighter's lane: a solid bar to the heavy's live reach, a white notch at the light's, a dotted
 * run to the special's (bright when the spool can pay for it), and hemmed length hatched in red.
 */
export function drawReachLanes(ctx, fighters) {
  ctx.font = font(22, DISPLAY);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(233,220,174,0.75)';
  ctx.fillText('REACH', 14, LANE_Y[1] + 4);
  for (const f of fighters) {
    const y = LANE_Y[f.slot];
    const c = f.kit.colors;
    const m = f.kit.moves;
    const dir = f.facing;
    const heavy = liveReach(f, m.heavy);
    const full = m.heavy.reach;
    const light = liveReach(f, m.light);
    const special = liveReach(f, m.special) + (m.special.dash ?? 0) * m.special.active;
    const ready = f.spool >= (m.special.cost ?? 0);

    ctx.globalAlpha = ready ? 0.95 : 0.45;
    ctx.strokeStyle = c.main;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(f.x + dir * heavy, y + 9);
    ctx.lineTo(f.x + dir * special, y + 9);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.fillStyle = c.main;
    const a = f.x;
    const b = f.x + dir * heavy;
    ctx.fillRect(Math.min(a, b), y, Math.abs(b - a), 18);
    ctx.strokeStyle = '#0b0a12';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.min(a, b), y, Math.abs(b - a), 18);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(f.x + dir * light - 3, y - 6, 6, 30);
    ctx.fillRect(f.x + dir * special - 2, y - 2, 4, 22);
    ctx.fillStyle = c.deep;
    ctx.fillRect(b - 3, y - 6, 6, 30);
    if (f.hems > 0) hatch(ctx, b, f.x + dir * full, y, 18, '#ff4f6d');
  }
}
