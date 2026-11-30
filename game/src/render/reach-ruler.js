// Reach, measured on the table. Each fighter owns a lane under the tape: a ribbon from their feet
// to where their cut ends (the cut that is out, or else their heavy), named along the ribbon, with
// the length on a REACH tag at the tip. A hemmed sleeve leaves the lost length hatched in red and
// the old number struck through.
import { VIEW } from '../tuning.js';
import { currentMove } from '../fighters/fighter.js';
import { liveReach } from '../moves/frames.js';
import { fullTapeReach, tapeReach } from '../moves/tape-measure.js';
import { screenX } from './camera.js';
import { INK } from './shapes.js';
import { font, label } from './type.js';

/** Screen offsets of the two lanes below the floor line, and their height. */
const LANE_DROP = [37, 64];
const LANE_H = 25;
export const HEM_RED = '#ff2a52';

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
  ctx.lineWidth = 5;
  for (let x = lo - h; x < lo + w + h; x += 11) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + h, y);
    ctx.stroke();
  }
  ctx.restore();
}

/** The tag at the end of a lane: REACH and the live figure, the pre-hem figure struck out. */
function reachTag(ctx, f, move, x, y) {
  const now = tapeReach(f, move);
  const was = fullTapeReach(move);
  const hemmed = now < was;
  const w = hemmed ? 178 : 126;
  const left = Math.min(VIEW.w - w - 4, Math.max(4, f.facing > 0 ? x : x - w));
  ctx.fillStyle = INK;
  ctx.fillRect(left, y - 2, w, LANE_H + 4);
  label(ctx, 'REACH', left + 8, y + 21, 22, '#fff4d8', { align: 'left', outline: 0 });
  label(ctx, String(now), left + 94, y + 24, 31, hemmed ? '#ff7a93' : '#ffffff', { outline: 0 });
  if (!hemmed) return;
  label(ctx, String(was), left + 146, y + 22, 25, '#a49db6', { outline: 0 });
  ctx.fillStyle = HEM_RED;
  ctx.fillRect(left + 128, y + 10, 38, 5);
}

function lane(ctx, f, camera) {
  const move = currentMove(f) ?? f.kit.moves.heavy;
  const y = camera.floor + LANE_DROP[f.slot];
  const dir = f.facing;
  const feet = screenX(camera, f.x);
  const tip = screenX(camera, f.x + dir * liveReach(f, move));
  const full = screenX(camera, f.x + dir * move.reach);
  ctx.fillStyle = INK;
  ctx.fillRect(Math.min(feet, full) - 3, y - 3, Math.abs(full - feet) + 6, LANE_H + 6);
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(Math.min(feet, tip), y, Math.abs(tip - feet), LANE_H);
  if (f.hems > 0) hatch(ctx, tip, full, y, LANE_H);
  // A post at the fighter's feet: the lane is measured from there.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(feet - 3, y - 6, 6, LANE_H + 12);
  // The cut's name runs along the ribbon, or behind the feet when the ribbon is too short.
  ctx.font = font(23);
  const fits = ctx.measureText(move.name).width + 24 <= Math.abs(tip - feet);
  const x = fits ? feet + dir * 12 : feet - dir * 12;
  const align = (dir > 0) === fits ? 'left' : 'right';
  label(ctx, move.name, x, y + 21, 23, '#ffffff', { align, outline: 6 });
  reachTag(ctx, f, move, (f.hems > 0 ? full : tip) + dir * 6, y);
}

export function drawReachRuler(ctx, fighters, camera) {
  for (const f of fighters) lane(ctx, f, camera);
}
