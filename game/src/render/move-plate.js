// The move plate under each name: the cut that is out and its recovery in ticks, over a startup /
// cut / recovery stitch strip. A blocker's plate says how many ticks they are free first; a
// fighter caught by a read has the caught cut in red with the phase it was hemmed in. When nothing
// is out it shows the heavy cut held ready.
import { VIEW } from '../tuning.js';
import { currentMove } from '../fighters/fighter.js';
import { moveTotal, PHASE_STARTUP } from '../moves/frames.js';
import { ticksFreeFirst } from '../moves/tape-measure.js';
import { HEM_RED } from './reach-ruler.js';
import { INK } from './shapes.js';
import { label } from './type.js';

const PLATE = { w: 340, h: 84, y: 126, inset: 24 };

/** What the plate is headed and which cut its strip and line describe. */
function readPlate(f, other, contact) {
  const move = currentMove(f);
  const heavy = f.kit.moves.heavy;
  if (f.state === 'attack' && move !== null) {
    const foot = move.grab ? `BEATS A GUARD · RECOVERY ${move.recovery}` : move.air ? `AIR CUT · LANDING ${move.recovery}` : `RECOVERY ${move.recovery}`;
    return { head: move.name, foot, strip: move };
  }
  if (f.state === 'prejump' || f.state === 'jump') return { head: 'JUMPING', foot: 'CLEARS THROWS AND LOW CUTS' };
  const struck = f.state === 'hitstun' && contact !== null && contact.defender === f.slot ? contact : null;
  if (struck !== null && struck.type === 'throw') {
    return { head: 'THROWN', foot: struck.guarded ? 'A GUARD CANNOT STOP IT' : 'CAUGHT BY THE THROW', hot: true, red: true };
  }
  if (f.state === 'blockstun') {
    const first = ticksFreeFirst(other, f);
    return { head: 'BLOCKED IT', foot: first > 0 ? `FREE ${first} TICKS FIRST` : 'GUARD HELD', hot: true };
  }
  if (f.state === 'block') return { head: 'BLOCKING', foot: 'GUARD UP' };
  if (f.state === 'hitstun' && contact !== null && contact.type === 'hem' && contact.defender === f.slot) {
    const caught = contact.phase === PHASE_STARTUP ? 'WINDUP' : 'RECOVERY';
    return { head: contact.victimMove ?? heavy.name, foot: `CAUGHT IN ${caught}`, hot: true, red: true };
  }
  return { head: heavy.name, foot: `RECOVERY ${heavy.recovery}`, strip: heavy };
}

/** Startup (green), cut (red) and recovery (blue) stitches, with a pin at the current tick. */
function stitchStrip(ctx, x, y, w, move, frame) {
  const unit = w / moveTotal(move);
  let at = x;
  for (const [ticks, color] of [[move.startup, '#7ee37a'], [move.active, '#ff4f4f'], [move.recovery, '#5b93ff']]) {
    ctx.fillStyle = color;
    ctx.fillRect(at, y, ticks * unit - 1, 9);
    at += ticks * unit;
  }
  if (frame === null) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + Math.min(moveTotal(move), frame) * unit - 3, y - 4, 6, 17);
}

function plate(ctx, f, other, contact) {
  const info = readPlate(f, other, contact);
  const { w, h, y, inset } = PLATE;
  const x = f.slot === 0 ? inset : VIEW.w - inset - w;
  ctx.fillStyle = 'rgba(11,10,18,0.82)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = info.red ? HEM_RED : f.kit.colors.main;
  ctx.fillRect(f.slot === 0 ? x : x + w - 8, y, 8, h);
  const align = f.slot === 0 ? 'left' : 'right';
  const tx = f.slot === 0 ? x + 20 : x + w - 20;
  label(ctx, info.head, tx, y + 34, 36, info.red ? '#ff7a93' : f.kit.colors.bright, { align, outline: 0 });
  label(ctx, info.foot, tx, y + 63, 26, info.hot ? '#ffe066' : '#d9ceff', { align, outline: 0 });
  if (info.strip) stitchStrip(ctx, x + 20, y + 70, w - 40, info.strip, f.state === 'attack' ? f.moveFrame : null);
}

export function drawMovePlates(ctx, world) {
  const [a, b] = world.fighters;
  const contact = world.hitstop > 0 ? world.lastContact : null;
  plate(ctx, a, b, contact);
  plate(ctx, b, a, contact);
}
