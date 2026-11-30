// The move list: both tailors' five moves as two tables, drawn from their live frame data. Each row
// has the keys that play it, its name, reach as a bar in tape units, startup ticks, recovery as a
// bar in ticks, and what a guard does to it (ticks for or against; a throw beats it; an air cut's
// figure depends on how low it lands). Shown on the title and on the pause screen, where hemmed
// reach shows as it stands in the round.
import { liveReach, onBlock } from '../moves/frames.js';
import { fullTapeReach, tapeReach, tapeRun, toTape } from '../moves/tape-measure.js';
import { HEM_RED } from './reach-ruler.js';
import { INK } from './shapes.js';
import { label } from './type.js';

export const CARD = { x: 290, w: 700, headH: 36, rowH: 36, gap: 8 };
const KEYS = [['F', 'G', 'H', 'W F', 'R'], ['1', '2', '3', '↑ 1', '4']];
const ORDER = ['light', 'heavy', 'special', 'air', 'throw'];
/** The reach column: where it starts and its pixels per tape unit (the longest cut is 42). */
const REACH_X = 258;
const REACH_SCALE = 2.6;
const START_X = 432;
/** The recovery column: where it starts and its pixels per tick (the longest is 31). */
const REC_X = 496;
const REC_SCALE = 2.3;
const BLOCK_X = 640;

function keycap(ctx, text, x, y) {
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(x, y, 44, 30);
  label(ctx, text, x + 22, y + 24, text.length > 1 ? 21 : 25, INK, { outline: 0 });
}

/** What happens if the other tailor guards it: ticks for or against, or that a guard is no use. */
function guardFigure(move) {
  if (move.grab) return { text: 'BEATS', color: '#ffe066' };
  if (move.air) return { text: 'DROPS', color: '#d9ceff' };
  const ticks = onBlock(move);
  return { text: ticks > 0 ? `+${ticks}` : String(ticks), color: ticks < -8 ? '#ff7a93' : '#d9ceff' };
}

function row(ctx, f, id, x, y) {
  const move = f.kit.moves[id];
  const now = tapeReach(f, move);
  const was = fullTapeReach(move);
  const run = tapeRun(move);
  const base = y + 28;
  keycap(ctx, KEYS[f.slot][ORDER.indexOf(id)], x + 10, y + 3);
  label(ctx, move.name, x + 62, base, 26, '#ffffff', { align: 'left', outline: 0 });
  // The measured reach: solid to the cut's tip, dashes for the ground a lunge covers.
  const bar = x + REACH_X;
  const solid = toTape(liveReach(f, move)) * REACH_SCALE;
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(bar, y + 7, solid, 22);
  if (now < was) {
    ctx.fillStyle = HEM_RED;
    ctx.fillRect(bar + solid, y + 7, (was - now) * REACH_SCALE, 22);
  }
  ctx.fillStyle = f.kit.colors.main;
  for (let i = 0; i < run * REACH_SCALE - 6; i += 11) ctx.fillRect(bar + solid + 3 + i, y + 14, 7, 8);
  const end = bar + Math.max(solid + run * REACH_SCALE, was * REACH_SCALE) + 6;
  label(ctx, String(now), end, base + 1, 28, now < was ? '#ff7a93' : f.kit.colors.bright, { align: 'left', outline: 0 });
  label(ctx, String(move.startup + (move.air ? f.kit.jump.crouch : 0)), x + START_X + 22, base + 1, 28, '#8fe08a', { outline: 0 });
  // Recovery, in ticks: how long a miss leaves them open.
  const rec = move.recovery * REC_SCALE;
  ctx.fillStyle = '#5b93ff';
  ctx.fillRect(x + REC_X, y + 7, rec, 22);
  label(ctx, String(move.recovery), x + REC_X + rec + 6, base + 1, 28, '#a9c6ff', { align: 'left', outline: 0 });
  const guard = guardFigure(move);
  label(ctx, guard.text, x + BLOCK_X + 28, base + 1, 25, guard.color, { outline: 0 });
}

function table(ctx, f, x, y) {
  const h = CARD.headH + CARD.rowH * ORDER.length;
  ctx.fillStyle = 'rgba(14,11,24,0.94)';
  ctx.fillRect(x, y, CARD.w, h);
  ctx.fillStyle = f.kit.colors.main;
  ctx.fillRect(x, y, CARD.w, CARD.headH);
  const head = { align: 'left', outline: 0 };
  label(ctx, `${f.kit.name} MOVES`, x + 12, y + 28, 28, INK, head);
  label(ctx, 'REACH', x + REACH_X, y + 28, 25, INK, head);
  label(ctx, 'START', x + START_X, y + 28, 25, INK, head);
  label(ctx, 'RECOVERY', x + REC_X, y + 28, 25, INK, head);
  label(ctx, 'ON GUARD', x + CARD.w - 6, y + 27, 21, INK, { align: 'right', outline: 0 });
  ORDER.forEach((id, i) => row(ctx, f, id, x, y + CARD.headH + i * CARD.rowH));
}

/** Both tables, stacked, the first with its top at `y`. */
export function drawCutCard(ctx, fighters, y) {
  const step = CARD.headH + CARD.rowH * ORDER.length + CARD.gap;
  fighters.forEach((f, i) => table(ctx, f, CARD.x, y + i * step));
}
