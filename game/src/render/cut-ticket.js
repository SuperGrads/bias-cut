// The cut ticket: a tailor's job slip hung under each name. It says which cut is out (or the heavy
// held ready), its live reach in tape units, and its recovery in ticks over a startup / cut /
// recovery stitch strip. A blocker's slip says how many ticks they are free first; a hemmed
// fighter's slip shows the reach before and after.
import { VIEW } from '../tuning.js';
import { currentMove } from '../fighters/fighter.js';
import { moveTotal, PHASE_STARTUP } from '../moves/frames.js';
import { fullTapeReach, tapeReach, ticksFreeFirst } from '../moves/tape-measure.js';
import { HEM_RED } from './reach-ruler.js';
import { poly } from './shapes.js';
import { label } from './type.js';

export const TICKET = { w: 372, h: 168, y: 152, inset: 22 };
const PAPER = '#fff4d8';

/** What the slip is headed and which cut its figures describe. */
function readSlip(f, other, contact) {
  const move = currentMove(f);
  const heavy = f.kit.moves.heavy;
  if (f.state === 'attack' && move !== null) {
    return { head: move.name, move, foot: `RECOVERY ${move.recovery}`, strip: true };
  }
  if (f.state === 'blockstun' || f.state === 'block') {
    const first = f.state === 'blockstun' ? ticksFreeFirst(other, f) : 0;
    return { head: 'BLOCKING', move: heavy, foot: first > 0 ? `FREE ${first} TICKS FIRST` : `RECOVERY ${heavy.recovery}`, hot: first > 0 };
  }
  if (f.state === 'hitstun' && contact !== null && contact.type === 'hem' && contact.defender === f.slot) {
    const lost = Object.values(f.kit.moves).find((m) => m.name === contact.victimMove) ?? heavy;
    const caught = contact.phase === PHASE_STARTUP ? 'WINDUP' : 'RECOVERY';
    return { head: lost.name, move: lost, foot: `HEMMED IN ${caught}`, hot: true, red: true };
  }
  return { head: heavy.name, move: heavy, foot: `RECOVERY ${heavy.recovery}`, ready: true };
}

/** Startup (pale), cut (red) and recovery (blue) stitches, with a pin at the current tick. */
function stitchStrip(ctx, x, y, w, move, frame) {
  const unit = w / moveTotal(move);
  const parts = [[move.startup, '#8fe08a'], [move.active, '#ff4f4f'], [move.recovery, '#5b93ff']];
  let at = x;
  for (const [ticks, color] of parts) {
    ctx.fillStyle = color;
    ctx.fillRect(at, y, ticks * unit - 1, 14);
    at += ticks * unit;
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + Math.min(moveTotal(move), frame) * unit - 3, y - 5, 6, 24);
}

function slip(ctx, f, other, contact) {
  const info = readSlip(f, other, contact);
  const { w, h, y, inset } = TICKET;
  const x = f.slot === 0 ? inset : VIEW.w - inset - w;
  const now = tapeReach(f, info.move);
  const was = fullTapeReach(info.move);
  const tip = f.slot === 0 ? x + w - 26 : x + 26;
  const far = f.slot === 0 ? x : x + w;
  poly(ctx, [[far, y], [tip, y], [f.slot === 0 ? x + w : x, y + 26], [f.slot === 0 ? x + w : x, y + h], [far, y + h]], '#17131f', 4);
  ctx.fillStyle = info.red ? HEM_RED : f.kit.colors.main;
  ctx.fillRect(f.slot === 0 ? x : x + w - 10, y, 10, h);
  const left = x + 24;
  label(ctx, info.head, left, y + 45, 44, info.red ? '#ff6d86' : f.kit.colors.bright, { align: 'left', outline: 0 });
  label(ctx, 'REACH', left, y + 101, 32, PAPER, { align: 'left', outline: 0 });
  if (now < was) {
    label(ctx, String(was), left + 130, y + 106, 48, '#8d8799', { align: 'center', outline: 0 });
    ctx.fillStyle = HEM_RED;
    ctx.fillRect(left + 100, y + 84, 60, 7);
    label(ctx, '→', left + 192, y + 104, 40, PAPER, { outline: 0 });
    label(ctx, String(now), left + 262, y + 111, 66, '#ff6d86', { outline: 0 });
  } else {
    label(ctx, String(now), left + 150, y + 111, 66, '#ffffff', { outline: 0 });
  }
  label(ctx, info.foot, left, y + (info.strip ? 143 : 153), info.strip ? 32 : 34, info.hot ? '#ffe066' : '#9dbcff', { align: 'left', outline: 0 });
  if (info.strip) stitchStrip(ctx, left, y + 150, w - 48, info.move, f.moveFrame);
}

export function drawCutTickets(ctx, world) {
  const [a, b] = world.fighters;
  const contact = world.hitstop > 0 ? world.lastContact : null;
  slip(ctx, a, b, contact);
  slip(ctx, b, a, contact);
}
