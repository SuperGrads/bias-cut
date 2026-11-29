// Places a fighter on the table (mirroring for facing, tipping over on a KO) with a floor shadow,
// then draws the live cut strip and the frame bar over the head that shows startup, active and
// recovery of the move under way: the reach and the punish window, readable in a still.
import { GROUND } from '../tuning.js';
import { currentMove } from '../fighters/fighter.js';
import { cutSpan, moveTotal, PHASE_ACTIVE, PHASE_RECOVERY } from '../moves/frames.js';
import { computePose } from './pose.js';
import { flashPalette, INK } from './shapes.js';
import { drawSliver } from './sliver-art.js';
import { drawBolt } from './bolt-art.js';
import { label } from './type.js';

const ART = { sliver: drawSliver, bolt: drawBolt };

export function drawFighter(ctx, f, scale = 1) {
  const pose = computePose(f);
  const pal = flashPalette(f);
  ctx.save();
  ctx.translate(f.x, GROUND);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 2, f.kit.halfWidth + 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(f.facing * scale, scale);
  if (pose.fall > 0) {
    ctx.translate(-pose.fall * 30, 0);
    ctx.rotate(-pose.fall * 1.45);
  }
  ART[f.kit.id](ctx, f, pose, pal);
  ctx.restore();
}

/** The glowing strip a live cut covers, at the height it strikes. */
export function drawCutStrip(ctx, f) {
  const move = currentMove(f);
  if (f.state !== 'attack' || move === null) return;
  const frame = f.moveFrame;
  const inActive = frame >= move.startup && frame < move.startup + move.active;
  if (!inActive) return;
  const [lo, hi] = cutSpan(f, move);
  const y = GROUND - move.height;
  ctx.save();
  ctx.globalAlpha = f.hitDone ? 0.3 : 0.55;
  const g = ctx.createLinearGradient(lo, 0, hi, 0);
  const c = f.kit.colors.main;
  g.addColorStop(f.facing > 0 ? 0 : 1, 'rgba(255,255,255,0)');
  g.addColorStop(f.facing > 0 ? 1 : 0, c);
  ctx.fillStyle = g;
  ctx.fillRect(lo, y - 16, hi - lo, 32);
  ctx.restore();
}

const BAR_W = 168;
const BAR_H = 16;

/** Over the head while a move runs: its name and a startup / active / recovery strip with a cursor. */
export function drawFrameBar(ctx, f) {
  const move = currentMove(f);
  if (f.state !== 'attack' || move === null) return;
  const total = moveTotal(move);
  const x0 = f.x - BAR_W / 2;
  const y0 = GROUND - f.kit.crown - 34;
  const unit = BAR_W / total;
  ctx.fillStyle = INK;
  ctx.fillRect(x0 - 3, y0 - 3, BAR_W + 6, BAR_H + 6);
  ctx.fillStyle = '#4bd66a';
  ctx.fillRect(x0, y0, move.startup * unit, BAR_H);
  ctx.fillStyle = '#ff4f4f';
  ctx.fillRect(x0 + move.startup * unit, y0, move.active * unit, BAR_H);
  ctx.fillStyle = '#4f86ff';
  ctx.fillRect(x0 + (move.startup + move.active) * unit, y0, move.recovery * unit, BAR_H);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x0 + Math.min(total, f.moveFrame) * unit - 2, y0 - 7, 4, BAR_H + 14);
  const phaseNow = f.moveFrame < move.startup ? null : f.moveFrame < move.startup + move.active ? PHASE_ACTIVE : PHASE_RECOVERY;
  label(ctx, move.name, f.x, y0 - 12, 30, f.kit.colors.main);
  if (phaseNow === PHASE_RECOVERY) label(ctx, 'RECOVERY', f.x, y0 + BAR_H + 34, 28, '#8fb3ff');
}
