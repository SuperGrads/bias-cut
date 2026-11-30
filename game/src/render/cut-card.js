// The move list: both tailors' cuts as two tables, drawn from their live frame data. Each row has
// the key that plays it, the cut's name, its reach as a bar in tape units, and its recovery as a
// bar in ticks, each column on one shared scale. Shown on the title and on the pause screen, where
// hemmed reach shows as it stands in the round.
import { liveReach } from '../moves/frames.js';
import { fullTapeReach, tapeReach, tapeRun, toTape } from '../moves/tape-measure.js';
import { HEM_RED } from './reach-ruler.js';
import { INK } from './shapes.js';
import { label } from './type.js';

export const CARD = { x: 316, w: 648, headH: 40, rowH: 48, gap: 12 };
const KEYS = [['F', 'G', 'H'], ['1', '2', '3']];
const ORDER = ['light', 'heavy', 'special'];
/** The reach column: where it starts and its pixels per tape unit (the longest cut is 42). */
const REACH_X = 238;
const REACH_SCALE = 4.1;
/** The recovery column: where it starts and its pixels per tick (the longest is 31). */
const REC_X = 468;
const REC_SCALE = 3.5;

function keycap(ctx, text, x, y) {
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(x, y, 34, 34);
  label(ctx, text, x + 17, y + 27, 27, INK, { outline: 0 });
}

function row(ctx, f, id, x, y) {
  const move = f.kit.moves[id];
  const now = tapeReach(f, move);
  const was = fullTapeReach(move);
  const run = tapeRun(move);
  keycap(ctx, KEYS[f.slot][ORDER.indexOf(id)], x + 16, y + 7);
  label(ctx, move.name, x + 60, y + 35, 31, '#ffffff', { align: 'left', outline: 0 });
  // The measured reach: solid to the cut's tip, dashes for the ground a lunge covers.
  const bar = x + REACH_X;
  const solid = toTape(liveReach(f, move)) * REACH_SCALE;
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(bar, y + 10, solid, 28);
  if (now < was) {
    ctx.fillStyle = HEM_RED;
    ctx.fillRect(bar + solid, y + 10, (was - now) * REACH_SCALE, 28);
  }
  ctx.fillStyle = f.kit.colors.main;
  for (let i = 0; i < run * REACH_SCALE - 8; i += 14) ctx.fillRect(bar + solid + 4 + i, y + 19, 9, 10);
  const end = bar + Math.max(solid + run * REACH_SCALE, was * REACH_SCALE) + 8;
  label(ctx, String(now), end, y + 36, 34, now < was ? '#ff7a93' : f.kit.colors.bright, { align: 'left', outline: 0 });
  // Recovery, in ticks: how long a miss leaves them open.
  const rec = move.recovery * REC_SCALE;
  ctx.fillStyle = '#5b93ff';
  ctx.fillRect(x + REC_X, y + 10, rec, 28);
  label(ctx, String(move.recovery), x + REC_X + rec + 8, y + 36, 34, '#a9c6ff', { align: 'left', outline: 0 });
}

function table(ctx, f, x, y) {
  const h = CARD.headH + CARD.rowH * ORDER.length;
  ctx.fillStyle = 'rgba(14,11,24,0.94)';
  ctx.fillRect(x, y, CARD.w, h);
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(x, y, CARD.w, CARD.headH);
  const head = { align: 'left', outline: 0 };
  label(ctx, `${f.kit.name} MOVES`, x + 16, y + 31, 31, INK, head);
  label(ctx, 'REACH', x + REACH_X, y + 31, 29, INK, head);
  label(ctx, 'RECOVERY', x + REC_X, y + 31, 29, INK, head);
  ORDER.forEach((id, i) => row(ctx, f, id, x, y + CARD.headH + i * CARD.rowH));
}

/** Both tables, stacked, the first with its top at `y`. */
export function drawCutCard(ctx, fighters, y) {
  const step = CARD.headH + CARD.rowH * ORDER.length + CARD.gap;
  fighters.forEach((f, i) => table(ctx, f, CARD.x, y + i * step));
}
