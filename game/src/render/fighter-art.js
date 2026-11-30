// Places a fighter on the table (mirroring for facing, tipping over on a KO) with a floor shadow,
// and draws the glowing strip a live cut covers at the height it strikes.
import { GROUND } from '../tuning.js';
import { currentMove } from '../fighters/fighter.js';
import { cutSpan } from '../moves/frames.js';
import { computePose } from './pose.js';
import { flashPalette } from './shapes.js';
import { drawSliver } from './sliver-art.js';
import { drawBolt } from './bolt-art.js';

const ART = { sliver: drawSliver, bolt: drawBolt };

/** `floor` is the screen height the fighter's feet stand on: the table, unless a screen poses them. */
export function drawFighter(ctx, f, scale = 1, floor = GROUND) {
  const pose = computePose(f);
  const pal = flashPalette(f);
  const height = f.y ?? 0;
  ctx.save();
  ctx.translate(f.x, floor);
  // The shadow stays on the table and shrinks as its owner climbs.
  ctx.fillStyle = 'rgba(15,8,25,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 2, (f.kit.halfWidth + 26) * (1 - height / 400), 10 * (1 - height / 400), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -height * scale);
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
  const y = GROUND - (f.y ?? 0) - move.height;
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
