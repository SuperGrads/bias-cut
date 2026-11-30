// The painted screens around the fight: the BIAS CUT title with both tailors posed beside their
// move tables, the round banners (ROUND n, CUT!, SEAM SPLIT!), the pause screen with the tables at
// live reach, and the verdict screen with the final scoreboard, the winner and the fallen tailor.
import { VIEW } from '../tuning.js';
import { PHASE_FIGHT, PHASE_INTRO, PHASE_ROUND_END } from '../round/match.js';
import { fullTapeReach, tapeReach } from '../moves/tape-measure.js';
import { buttonsFor } from '../ui/buttons.js';
import { drawBackdrop, drawTable } from './stage.js';
import { drawFighter } from './fighter-art.js';
import { CARD, drawCutCard } from './cut-card.js';
import { flatCamera } from './camera.js';
import { drawScoreboard } from './hud.js';
import { INK } from './shapes.js';
import { label } from './type.js';

export function drawButtons(ctx, screen) {
  for (const b of buttonsFor(screen)) {
    ctx.fillStyle = INK;
    ctx.fillRect(b.x - 5, b.y - 5, b.w + 10, b.h + 10);
    ctx.fillStyle = b.id === 'versus' || b.id === 'rematch' || b.id === 'resume' ? '#ffe066' : '#e9dcae';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(b.x, b.y + b.h - 10, b.w, 10);
    const size = Math.round(b.h * 0.55);
    label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + size * 0.36, size, INK, { outline: 0 });
    label(ctx, b.key, b.x + b.w - 10, b.y + 22, 18, 'rgba(11,10,18,0.6)', { outline: 0, align: 'right' });
  }
}

/** The name, sliced on the bias: the top half and bottom half slide apart along the cut. */
function slicedTitle(ctx, text, x, y, size) {
  const seam = y - size * 0.36;
  const halves = [
    { clip: [0, 0, VIEW.w, seam], dx: -7, color: '#ffffff' },
    { clip: [0, seam, VIEW.w, VIEW.h], dx: 7, color: '#ffe066' },
  ];
  for (const h of halves) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(...h.clip);
    ctx.clip();
    label(ctx, text, x + h.dx, y, size, h.color, { outline: size * 0.13 });
    ctx.restore();
  }
}

function poser(fighter, x, facing, state) {
  return { ...fighter, x, facing, state, move: null, flash: 0, hems: 0, stateFrame: 40, walkPhase: 0, y: 0, airTick: -1, throwGuard: 0 };
}

export function drawTitle(ctx, world) {
  const camera = flatCamera(604);
  drawBackdrop(ctx, camera);
  drawTable(ctx, camera);
  const [s, b] = world.fighters;
  slicedTitle(ctx, 'BIAS CUT', 640, 122, 132);
  drawFighter(ctx, poser(s, 118, 1, 'idle'), 1.08, 604);
  drawFighter(ctx, poser(b, 1148, -1, 'win'), 1.34, 604);
  label(ctx, 'SLIVER', 140, 688, 58, s.kit.colors.bright, { outline: 12 });
  label(ctx, 'BOLT', 1140, 688, 58, b.kit.colors.bright, { outline: 12 });
  // The triangle that every exchange turns on.
  ctx.fillStyle = INK;
  ctx.fillRect(184, 138, 912, 44);
  label(ctx, 'GUARD STOPS CUTS · THROW BEATS GUARD · CUT BEATS THROW · JUMP CLEARS LOW', 640, 170, 28, '#ffe066', { outline: 0 });
  // The match-up on one card: each move's reach, startup and recovery.
  drawCutCard(ctx, world.fighters, 190);
  drawButtons(ctx, 'title');
  label(ctx, 'HIT A WINDUP OR RECOVERY = HEM: THEIR REACH −12% · BEST OF 3', 640, 714, 21, '#ffffff', { outline: 6 });
}

export function drawRoundBanner(ctx, world) {
  const m = world.match;
  if (m.phase === PHASE_INTRO) {
    const first = m.phaseFrame < 56;
    ctx.fillStyle = 'rgba(11,10,18,0.35)';
    ctx.fillRect(0, 250, VIEW.w, 150);
    if (first) label(ctx, `ROUND ${m.round}`, 640, 365, 120, '#ffffff');
    else label(ctx, 'CUT!', 640, 375, 150, '#ffe066');
  } else if (m.phase === PHASE_FIGHT && m.phaseFrame < 24) {
    label(ctx, 'CUT!', 640, 375, 150, '#ffe066', { alpha: 1 - m.phaseFrame / 24 });
  } else if (m.phase === PHASE_ROUND_END && m.phaseFrame > 20) {
    ctx.fillStyle = 'rgba(11,10,18,0.45)';
    ctx.fillRect(0, 240, VIEW.w, 190);
    const w = m.roundWinner;
    const headline = m.reason === 'SEAM SPLIT' ? 'SEAM SPLIT!' : 'TIME!';
    label(ctx, headline, 640, 340, 110, '#ff4f6d');
    const sub = w < 0 ? 'DRAWN ROUND' : `${world.fighters[w].kit.name} TAKES ROUND ${m.round}`;
    label(ctx, sub, 640, 404, 52, w < 0 ? '#ffffff' : world.fighters[w].kit.colors.bright);
  }
}

export function drawPaused(ctx, world) {
  ctx.fillStyle = 'rgba(11,10,18,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  label(ctx, 'PAUSED', 640, 98, 90, '#ffffff');
  label(ctx, 'MOVE LIST · REACH AS IT STANDS THIS ROUND', 640, 150, 32, '#ffe066');
  drawCutCard(ctx, world.fighters, 168);
  drawButtons(ctx, 'paused');
}

/** The verdict: the final scoreboard, the winner standing over the tailor whose seam split. */
export function drawMatchEnd(ctx, world, opts) {
  const w = world.match.matchWinner;
  const winner = world.fighters[w];
  const loser = world.fighters[1 - w];
  const camera = flatCamera(614);
  drawBackdrop(ctx, camera);
  drawTable(ctx, camera);
  // The fallen tailor lies on their own side; the winner stands large on the other.
  const winX = w === 0 ? 300 : 980;
  const loseX = w === 0 ? 790 : 510;
  drawFighter(ctx, poser(loser, loseX, w === 0 ? -1 : 1, 'ko'), 1.3, 610);
  // SLIVER is tall: drawn smaller, her face stays clear of the winner's band.
  drawFighter(ctx, poser(winner, winX, w === 0 ? 1 : -1, 'win'), w === 0 ? 0.96 : 1.6, 612);
  drawScoreboard(ctx, world, opts.cpu);
  ctx.fillStyle = 'rgba(11,10,18,0.86)';
  ctx.fillRect(0, 152, VIEW.w, 148);
  ctx.fillStyle = winner.kit.colors.main;
  ctx.fillRect(0, 152, VIEW.w, 6);
  ctx.fillRect(0, 296, VIEW.w, 6);
  label(ctx, `${winner.kit.name} WINS`, 640, 254, 116, winner.kit.colors.bright, { outline: 14 });
  const wins = world.match.wins;
  const pct = Math.ceil((winner.hp / winner.kit.garment) * 100);
  label(ctx, `MATCH OVER · ROUNDS ${wins[w]}–${wins[1 - w]} · ${pct}% LEFT`, 640, 290, 32, '#ffffff');
  label(ctx, 'SEAM SPLIT!', loseX - 80, 440, 70, '#ff5c78', { outline: 13 });
  if (loser.hems > 0) hemTally(ctx, loser, loseX - 80);
  drawButtons(ctx, 'matchEnd');
}

/** Under the stamp: how far the fallen tailor's long cut had been hemmed when the seam split. */
function hemTally(ctx, loser, x) {
  const heavy = loser.kit.moves.heavy;
  const line = `HEMMED ×${loser.hems} · REACH ${fullTapeReach(heavy)} → ${tapeReach(loser, heavy)}`;
  label(ctx, line, x, 488, 34, '#ffffff', { outline: 8 });
}
