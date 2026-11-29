// The painted screens around the fight: the BIAS CUT title with both tailors posed, the round
// banners (ROUND n, CUT!, SEAM SPLIT!), the pause card, and the verdict screen where the winner's
// colours go on the dressmaker's dummy, with the score and a huge REMATCH.
import { GROUND, VIEW } from '../tuning.js';
import { PHASE_FIGHT, PHASE_INTRO, PHASE_ROUND_END } from '../round/match.js';
import { buttonsFor } from '../ui/buttons.js';
import { drawBackdrop, drawTable } from './stage.js';
import { drawFighter } from './fighter-art.js';
import { INK, oval, poly } from './shapes.js';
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

function slicedTitle(ctx, text, x, y, size) {
  const halves = [
    { clip: [0, 0, VIEW.w, y - size * 0.36], dx: -10, color: '#ffffff' },
    { clip: [0, y - size * 0.36, VIEW.w, VIEW.h], dx: 10, color: '#2fd6c3' },
  ];
  for (const h of halves) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(...h.clip);
    ctx.clip();
    label(ctx, text, x + h.dx, y, size, h.color, { outline: size * 0.1 });
    ctx.restore();
  }
  // The cut itself: a bright line through the letters, ending in a pair of shear tips.
  ctx.strokeStyle = '#ff7a3d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 360, y - size * 0.36);
  ctx.lineTo(x + 360, y - size * 0.36);
  ctx.stroke();
}

function poser(fighter, x, facing, state) {
  return { ...fighter, x, facing, state, move: null, flash: 0, hems: 0, stateFrame: 40, walkPhase: 0 };
}

export function drawTitle(ctx, world) {
  drawBackdrop(ctx);
  drawTable(ctx);
  const [s, b] = world.fighters;
  drawFighter(ctx, poser(s, 250, 1, 'idle'), 1.3);
  drawFighter(ctx, poser(b, 1010, -1, 'win'), 1.4);
  slicedTitle(ctx, 'BIAS CUT', 640, 196, 176);
  label(ctx, 'SHADOW-TAILORS DUEL', 640, 268, 46, '#ffe066');
  label(ctx, 'LAND A READ · HEM THEIR REACH', 640, 322, 40, '#ffffff');
  label(ctx, '2 PLAYERS · ONE KEYBOARD · OR VS CPU', 640, 410, 30, '#c9bfe6');
  drawButtons(ctx, 'title');
  label(ctx, 'SLIVER', 260, 642, 64, s.kit.colors.main);
  label(ctx, 'THE LONG CUTTER', 260, 680, 26, '#e9dcae');
  label(ctx, 'BOLT', 1010, 642, 64, b.kit.colors.main);
  label(ctx, 'THE HEAVY PRESSER', 1010, 680, 26, '#e9dcae');
  // A dark card keeps the control hints clear of the tape's numbers.
  ctx.fillStyle = INK;
  ctx.fillRect(432, 582, 416, 108);
  label(ctx, 'P1  A D · S BLOCK · F G H', 640, 624, 32, '#ffffff');
  label(ctx, 'P2  ← → · ↓ BLOCK · 1 2 3', 640, 668, 32, '#ffffff');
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
    label(ctx, sub, 640, 404, 52, w < 0 ? '#ffffff' : world.fighters[w].kit.colors.main);
  }
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(11,10,18,0.7)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  label(ctx, 'PAUSED', 640, 330, 130, '#ffffff');
  drawButtons(ctx, 'paused');
}

/** The dressmaker's dummy wearing a coat cut in the winner's colours. */
function verdictDummy(ctx, x, y, kit) {
  const c = kit.colors;
  ctx.fillStyle = '#2a2236';
  ctx.fillRect(x - 5, y - 40, 10, 150);
  poly(ctx, [[x - 56, y + 110], [x + 56, y + 110], [x + 46, y + 100], [x - 46, y + 100]], '#3a3048');
  poly(ctx, [[x - 50, y - 160], [x + 50, y - 160], [x + 38, y - 40], [x + 54, y + 10], [x - 54, y + 10], [x - 38, y - 40]], c.main);
  poly(ctx, [[x - 6, y - 160], [x + 6, y - 160], [x + 20, y - 40], [x, y - 10], [x - 20, y - 40]], c.dark, 2);
  oval(ctx, x, y - 178, 16, 20, '#c9bfa8');
  ctx.fillStyle = c.metal;
  for (let i = 0; i < 3; i += 1) ctx.fillRect(x - 3, y - 128 + i * 26, 7, 7);
  // A rosette pinned to the lapel.
  oval(ctx, x + 30, y - 120, 18, 18, '#ffe066');
  poly(ctx, [[x + 22, y - 106], [x + 30, y - 72], [x + 36, y - 104]], '#ff4f6d', 2);
}

export function drawMatchEnd(ctx, world) {
  const w = world.match.matchWinner;
  const winner = world.fighters[w];
  const loser = world.fighters[1 - w];
  drawBackdrop(ctx);
  drawTable(ctx);
  const left = w === 0 ? winner : loser;
  const right = w === 0 ? loser : winner;
  drawFighter(ctx, poser(left, left === winner ? 250 : 420, 1, left === winner ? 'win' : 'ko'), 1.15);
  drawFighter(ctx, poser(right, right === winner ? 1030 : 860, -1, right === winner ? 'win' : 'ko'), 1.15);
  verdictDummy(ctx, 640, GROUND - 130, winner.kit);
  ctx.fillStyle = 'rgba(11,10,18,0.55)';
  ctx.fillRect(0, 0, VIEW.w, 196);
  label(ctx, `${winner.kit.name} WINS`, 640, 128, 128, winner.kit.colors.main, { outline: 14 });
  const wins = world.match.wins;
  const pct = Math.ceil((winner.hp / winner.kit.garment) * 100);
  label(ctx, `ROUNDS ${wins[w]}–${wins[1 - w]}  ·  GARMENT LEFT ${pct}%`, 640, 180, 38, '#ffe066');
  label(ctx, `VERDICT: ${winner.kit.epithet}`, 640, 236, 34, '#ffffff');
  drawButtons(ctx, 'matchEnd');
}
