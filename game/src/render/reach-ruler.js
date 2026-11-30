// Reach, measured on the table. Each fighter owns a lane under the tape: a ribbon from their feet
// to where their cut ends (the cut that is out, or else their heavy), with the length printed on a
// tag at the tip. A hemmed sleeve leaves the lost length hatched in red and the old number struck
// through. While a cut is out, the same length is also pinned along the tape itself.
import { GROUND, VIEW } from '../tuning.js';
import { currentMove } from '../fighters/fighter.js';
import { liveReach } from '../moves/frames.js';
import { fullTapeReach, tapeReach } from '../moves/tape-measure.js';
import { INK, oval } from './shapes.js';
import { font, label } from './type.js';

export const TAPE_TOP = GROUND + 6;
export const TAPE_H = 34;
const LANE_Y = [GROUND + 55, GROUND + 99];
const RIBBON_H = 24;
export const HEM_RED = '#e0183f';

function hatch(ctx, x0, x1, y, h) {
  const lo = Math.min(x0, x1);
  const w = Math.abs(x1 - x0);
  ctx.save();
  ctx.fillStyle = '#ffd7dd';
  ctx.fillRect(lo, y, w, h);
  ctx.beginPath();
  ctx.rect(lo, y, w, h);
  ctx.clip();
  ctx.strokeStyle = HEM_RED;
  ctx.lineWidth = 4;
  for (let x = lo - h; x < lo + w + h; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + h, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(lo, y, w, h);
}

/** The dark tag at the end of a lane: live reach in big figures, the pre-hem figure struck out. */
function reachTag(ctx, f, move, x, y) {
  const now = tapeReach(f, move);
  const was = fullTapeReach(move);
  const hemmed = now < was;
  const w = hemmed ? 108 : 62;
  const left = Math.min(VIEW.w - w - 6, Math.max(6, f.facing > 0 ? x : x - w));
  ctx.fillStyle = INK;
  ctx.fillRect(left, y - 7, w, 38);
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(f.facing > 0 ? left : left + w - 6, y - 7, 6, 38);
  label(ctx, String(now), left + 31, y + 26, 40, '#ffffff', { outline: 0 });
  if (!hemmed) return;
  label(ctx, String(was), left + 80, y + 23, 30, '#ff8fa3', { outline: 0 });
  ctx.fillStyle = '#ff8fa3';
  ctx.fillRect(left + 62, y + 10, 36, 4);
}

function lane(ctx, f) {
  const move = currentMove(f) ?? f.kit.moves.heavy;
  const y = LANE_Y[f.slot];
  const dir = f.facing;
  const tip = f.x + dir * liveReach(f, move);
  const full = f.x + dir * move.reach;
  ctx.fillStyle = INK;
  ctx.fillRect(Math.min(f.x, tip) - 3, y - 3, Math.abs(tip - f.x) + 6, RIBBON_H + 6);
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(Math.min(f.x, tip), y, Math.abs(tip - f.x), RIBBON_H);
  if (f.hems > 0) hatch(ctx, tip, full, y, RIBBON_H);
  // A pin stands where the fighter's feet are: the lane is measured from there.
  ctx.fillStyle = INK;
  ctx.fillRect(f.x - 4, y - 8, 8, RIBBON_H + 16);
  const past = f.hems > 0 ? full : tip;
  reachTag(ctx, f, move, past + dir * 8, y - 3);
  laneName(ctx, f, move.name, y + 21);
}

/** The cut's name behind the fighter's pin, or inside the ribbon when a wall leaves no room. */
function laneName(ctx, f, name, y) {
  const dir = f.facing;
  const behind = f.x - dir * 16;
  ctx.font = font(28);
  // The speaker icon takes the far right corner.
  const room = dir > 0 ? behind - 6 : VIEW.w - 80 - behind;
  const fits = ctx.measureText(name).width <= room;
  const x = fits ? behind : f.x + dir * 16;
  const align = (dir > 0) === fits ? 'right' : 'left';
  label(ctx, name, x, y, 28, INK, { align, outline: 5, stroke: '#fff7e0' });
}

/** The length of the cut that is out, pinned along the measuring tape. */
function tapeMark(ctx, f) {
  const move = currentMove(f);
  if (f.state !== 'attack' || move === null) return;
  const tip = f.x + f.facing * liveReach(f, move);
  const y = TAPE_TOP + (f.slot === 0 ? 3 : 19);
  ctx.fillStyle = INK;
  ctx.fillRect(Math.min(f.x, tip) - 2, y - 2, Math.abs(tip - f.x) + 4, 16);
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(Math.min(f.x, tip), y, Math.abs(tip - f.x), 12);
  // The pin through the tape at the cut's tip.
  ctx.fillStyle = INK;
  ctx.fillRect(tip - 3, GROUND - 22, 6, 34);
  oval(ctx, tip, GROUND - 26, 11, 11, f.kit.colors.main, 4);
}

export function drawReachRuler(ctx, fighters) {
  for (const f of fighters) lane(ctx, f);
  for (const f of fighters) tapeMark(ctx, f);
}
