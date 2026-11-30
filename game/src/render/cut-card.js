// The cut card: both tailors' three cuts side by side, drawn from their live frame data. Each row
// has the key that plays it, the reach as a measured ribbon (with the figure), the recovery in
// ticks, and the one thing to know about reading it. Shown on the title and on the pause screen,
// where hemmed reach shows as it stands in the round.
import { liveReach } from '../moves/frames.js';
import { fullTapeReach, tapeReach, tapeRun, toTape } from '../moves/tape-measure.js';
import { HEM_RED } from './reach-ruler.js';
import { INK } from './shapes.js';
import { label } from './type.js';

export const CARD = { w: 612, rowH: 104, gap: 6, inset: 20 };
const KEYS = [['F', 'G', 'H'], ['1', '2', '3']];
const ORDER = ['light', 'heavy', 'special'];
/** Pixels of card ribbon per tape unit; the longest cut (42) nearly fills its row. */
const SCALE = 6.4;

function keycap(ctx, text, x, y) {
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(x, y, 40, 40);
  label(ctx, text, x + 20, y + 32, 32, INK, { outline: 0 });
}

function row(ctx, f, id, x, y) {
  const move = f.kit.moves[id];
  const color = f.kit.colors.main;
  const now = tapeReach(f, move);
  const was = fullTapeReach(move);
  const run = tapeRun(move);
  ctx.fillStyle = '#17131f';
  ctx.fillRect(x, y, CARD.w, CARD.rowH);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 8, CARD.rowH);
  keycap(ctx, KEYS[f.slot][ORDER.indexOf(id)], x + 18, y + 9);
  label(ctx, move.name, x + 70, y + 45, 42, f.kit.colors.bright, { align: 'left', outline: 0 });
  label(ctx, move.note, x + CARD.w - 14, y + 42, 34, move.armor ? '#ffd27a' : '#fff4d8', { align: 'right', outline: 0 });
  // The measured reach: solid to the cut's tip, dashes for the ground a dash covers.
  const bar = x + 18;
  const solid = toTape(liveReach(f, move)) * SCALE;
  ctx.fillStyle = color;
  ctx.fillRect(bar, y + 65, solid, 26);
  if (now < was) {
    ctx.fillStyle = HEM_RED;
    ctx.fillRect(bar + solid, y + 65, (was - now) * SCALE, 26);
  }
  ctx.fillStyle = color;
  for (let i = 0; i < run * SCALE - 8; i += 18) ctx.fillRect(bar + solid + 5 + i, y + 73, 12, 10);
  label(ctx, 'REACH', bar + 6, y + 87, 22, '#ffffff', { align: 'left', outline: 5 });
  const end = bar + Math.max(solid + run * SCALE, was * SCALE) + 12;
  const figure = run > 0 ? `${now}+${run}` : String(now);
  label(ctx, figure, end, y + 95, 46, now < was ? '#ff8fa3' : '#ffffff', { align: 'left', outline: 0 });
  label(ctx, `RECOVERY ${move.recovery}`, x + CARD.w - 14, y + 94, 38, '#9dbcff', { align: 'right', outline: 0 });
}

/** Both columns, top row at `y`. */
export function drawCutCard(ctx, fighters, y) {
  for (const f of fighters) {
    const x = f.slot === 0 ? CARD.inset : 1280 - CARD.inset - CARD.w;
    ORDER.forEach((id, i) => row(ctx, f, id, x, y + i * (CARD.rowH + CARD.gap)));
  }
}
